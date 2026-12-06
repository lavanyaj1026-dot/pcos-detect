const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { dbGet, dbQuery, dbRun } = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { predictPcosRisk } = require('../services/mlService');
const { generateHealthReportPDF } = require('../services/pdfService');

// --- AUTHENTICATION ENDPOINTS ---
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password, age, weight, height } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existing = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await dbRun(
      'INSERT INTO users (name, email, password_hash, age, weight, height) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, passwordHash, age || 24, weight || 62.5, height || 162]
    );

    const userId = result.id;
    const token = jwt.sign({ userId, email, name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Registration successful',
      token,
      user: { id: userId, name, email, age: age || 24, weight: weight || 62.5, height: height || 162 }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to register user.' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required.' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(400).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.name, email: user.email, age: user.age, weight: user.weight, height: user.height }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to log in.' });
  }
});

router.get('/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await dbGet('SELECT id, name, email, age, weight, height, created_at FROM users WHERE id = ?', [req.user.userId]);
    if (!user) {
      return res.status(44).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// --- ML RISK SCREENING ENDPOINTS ---
router.post('/risk/predict', authenticateToken, async (req, res) => {
  try {
    const intakeData = req.body;
    const userId = req.user.userId;

    // Call ML microservice
    const mlResult = await predictPcosRisk(intakeData);

    // Save assessment to database
    await dbRun(
      `INSERT INTO risk_assessments 
      (user_id, risk_level, probability, confidence_percentage, bmi, intake_data, key_factors, recommendations) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        mlResult.risk_level,
        mlResult.probability,
        mlResult.confidence_percentage,
        mlResult.bmi,
        JSON.stringify(intakeData),
        JSON.stringify(mlResult.key_contributing_factors),
        JSON.stringify(mlResult.personalized_recommendations)
      ]
    );

    // Update user's height & weight in user profile if provided
    if (intakeData.weight && intakeData.height) {
      await dbRun('UPDATE users SET weight = ?, height = ?, age = ? WHERE id = ?', [
        intakeData.weight,
        intakeData.height,
        intakeData.age || 24,
        userId
      ]);
    }

    // Insert automatic notification
    let notifTitle = `PCOD Risk Assessment: ${mlResult.risk_level} Risk`;
    let notifMsg = `Your risk score is ${mlResult.confidence_percentage}% (${mlResult.risk_level} Risk). Check recommended actions.`;
    await dbRun('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)', [
      userId, notifTitle, notifMsg, mlResult.risk_level === 'High' ? 'alert' : 'info'
    ]);

    res.json({
      success: true,
      ...mlResult
    });
  } catch (err) {
    console.error('Risk prediction route error:', err);
    res.status(500).json({ error: 'Error calculating risk prediction' });
  }
});

router.get('/risk/latest', authenticateToken, async (req, res) => {
  try {
    const latest = await dbGet(
      'SELECT * FROM risk_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1',
      [req.user.userId]
    );
    if (!latest) {
      return res.json({ assessment: null });
    }
    latest.intake_data = JSON.parse(latest.intake_data || '{}');
    latest.key_factors = JSON.parse(latest.key_factors || '[]');
    latest.recommendations = JSON.parse(latest.recommendations || '[]');
    res.json({ assessment: latest });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve latest risk assessment' });
  }
});

router.get('/risk/history', authenticateToken, async (req, res) => {
  try {
    const history = await dbQuery(
      'SELECT id, risk_level, probability, confidence_percentage, bmi, created_at FROM risk_assessments WHERE user_id = ? ORDER BY id DESC',
      [req.user.userId]
    );
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve risk history' });
  }
});

// --- CYCLE TRACKER ENDPOINTS ---
router.get('/cycle/logs', authenticateToken, async (req, res) => {
  try {
    const logs = await dbQuery(
      'SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY start_date DESC',
      [req.user.userId]
    );
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cycle logs' });
  }
});

router.post('/cycle/log', authenticateToken, async (req, res) => {
  try {
    const { start_date, end_date, cycle_length, period_duration, flow_intensity, notes } = req.body;
    const userId = req.user.userId;

    const isIrregular = (cycle_length < 21 || cycle_length > 35) ? 1 : 0;

    const result = await dbRun(
      `INSERT INTO cycle_logs (user_id, start_date, end_date, cycle_length, period_duration, is_irregular, flow_intensity, notes) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, start_date, end_date, cycle_length || 28, period_duration || 5, isIrregular, flow_intensity || 'medium', notes || '']
    );

    if (isIrregular) {
      await dbRun(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, 'Cycle Irregularity Flagged', `Logged cycle length of ${cycle_length} days is outside the standard 21-35 day window.`, 'warning']
      );
    }

    res.json({ success: true, id: result.id, is_irregular: isIrregular });
  } catch (err) {
    res.status(500).json({ error: 'Failed to log cycle' });
  }
});

router.get('/cycle/predict', authenticateToken, async (req, res) => {
  try {
    const logs = await dbQuery(
      'SELECT cycle_length, start_date FROM cycle_logs WHERE user_id = ? ORDER BY start_date DESC LIMIT 6',
      [req.user.userId]
    );

    if (logs.length === 0) {
      const today = new Date();
      const nextDate = new Date(today.setDate(today.getDate() + 14)).toISOString().split('T')[0];
      return res.json({ predicted_next_date: nextDate, average_cycle_length: 28, regularity_score: '85%' });
    }

    const avgLength = Math.round(logs.reduce((acc, l) => acc + l.cycle_length, 0) / logs.length);
    const lastStart = new Date(logs[0].start_date);
    const predicted = new Date(lastStart.setDate(lastStart.getDate() + avgLength)).toISOString().split('T')[0];

    const variances = logs.map(l => Math.abs(l.cycle_length - avgLength));
    const avgVariance = variances.reduce((a, b) => a + b, 0) / variances.length;
    const regularityScore = Math.max(20, Math.round(100 - (avgVariance * 8))) + '%';

    res.json({
      predicted_next_date: predicted,
      average_cycle_length: avgLength,
      regularity_score: regularityScore,
      logged_cycles_count: logs.length
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate cycle prediction' });
  }
});

// --- SYMPTOM TRACKER ENDPOINTS ---
router.get('/symptoms/logs', authenticateToken, async (req, res) => {
  try {
    const logs = await dbQuery(
      'SELECT * FROM symptom_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 30',
      [req.user.userId]
    );
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch symptom logs' });
  }
});

router.post('/symptoms/log', authenticateToken, async (req, res) => {
  try {
    const { log_date, acne_severity, hair_growth, hair_loss, skin_darkening, bloating, cramps, mood, weight, notes } = req.body;
    const userId = req.user.userId;

    const dateToLog = log_date || new Date().toISOString().split('T')[0];

    // Check if log exists for date
    const existing = await dbGet('SELECT id FROM symptom_logs WHERE user_id = ? AND log_date = ?', [userId, dateToLog]);
    if (existing) {
      await dbRun(
        `UPDATE symptom_logs SET 
          acne_severity=?, hair_growth=?, hair_loss=?, skin_darkening=?, bloating=?, cramps=?, mood=?, weight=?, notes=?
         WHERE id=?`,
        [acne_severity || 0, hair_growth || 0, hair_loss || 0, skin_darkening || 0, bloating || 0, cramps || 0, mood || 'Neutral', weight, notes || '', existing.id]
      );
    } else {
      await dbRun(
        `INSERT INTO symptom_logs (user_id, log_date, acne_severity, hair_growth, hair_loss, skin_darkening, bloating, cramps, mood, weight, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, dateToLog, acne_severity || 0, hair_growth || 0, hair_loss || 0, skin_darkening || 0, bloating || 0, cramps || 0, mood || 'Neutral', weight, notes || '']
      );
    }

    res.json({ success: true, log_date: dateToLog });
  } catch (err) {
    console.error('Symptom log error:', err);
    res.status(500).json({ error: 'Failed to log symptoms' });
  }
});

// --- HYDRATION TRACKER ENDPOINTS ---
router.get('/hydration/today', authenticateToken, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    let hydration = await dbGet('SELECT * FROM hydration_logs WHERE user_id = ? AND log_date = ?', [req.user.userId, todayStr]);

    if (!hydration) {
      await dbRun('INSERT INTO hydration_logs (user_id, log_date, glasses_drunk, target_glasses) VALUES (?, ?, 0, 8)', [req.user.userId, todayStr]);
      hydration = { user_id: req.user.userId, log_date: todayStr, glasses_drunk: 0, target_glasses: 8 };
    }

    res.json({ hydration });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get hydration status' });
  }
});

router.post('/hydration/log', authenticateToken, async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split('T')[0];
    const { glasses } = req.body;
    let hydration = await dbGet('SELECT * FROM hydration_logs WHERE user_id = ? AND log_date = ?', [req.user.userId, todayStr]);

    let newCount = glasses !== undefined ? glasses : (hydration ? hydration.glasses_drunk + 1 : 1);
    newCount = Math.max(0, Math.min(16, newCount));

    if (!hydration) {
      await dbRun('INSERT INTO hydration_logs (user_id, log_date, glasses_drunk, target_glasses) VALUES (?, ?, ?, 8)', [req.user.userId, todayStr, newCount]);
    } else {
      await dbRun('UPDATE hydration_logs SET glasses_drunk = ?, last_logged_at = CURRENT_TIMESTAMP WHERE id = ?', [newCount, hydration.id]);
    }

    const target = 8;
    const percent = Math.round((newCount / target) * 100);

    if (newCount >= target) {
      await dbRun(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [req.user.userId, 'Hydration Goal Achieved! 🎉', 'You completed your daily 8-glass (2.0L) hydration target!', 'success']
      );
    }

    res.json({ success: true, glasses_drunk: newCount, target_glasses: 8, percentage: percent });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update hydration' });
  }
});

// --- DOCTOR CONSULTATION & BOOKING ENDPOINTS ---
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await dbQuery('SELECT * FROM doctors ORDER BY rating DESC');
    const parsed = doctors.map(d => ({
      ...d,
      availability_slots: JSON.parse(d.availability_slots || '[]')
    }));
    res.json({ doctors: parsed });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

router.post('/doctors/book', authenticateToken, async (req, res) => {
  try {
    const { doctor_id, appointment_date, time_slot, notes } = req.body;
    const userId = req.user.userId;

    const result = await dbRun(
      'INSERT INTO appointments (user_id, doctor_id, appointment_date, time_slot, notes) VALUES (?, ?, ?, ?, ?)',
      [userId, doctor_id, appointment_date, time_slot, notes || '']
    );

    const doc = await dbGet('SELECT name FROM doctors WHERE id = ?', [doctor_id]);
    const docName = doc ? doc.name : 'Gynecologist';

    await dbRun(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [userId, 'Appointment Confirmed', `Consultation booked with ${docName} on ${appointment_date} at ${time_slot}.`, 'info']
    );

    res.json({ success: true, appointment_id: result.id, doctor_name: docName });
  } catch (err) {
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

router.get('/doctors/appointments', authenticateToken, async (req, res) => {
  try {
    const appointments = await dbQuery(
      `SELECT a.*, d.name as doctor_name, d.specialty, d.hospital, d.location 
       FROM appointments a 
       JOIN doctors d ON a.doctor_id = d.id 
       WHERE a.user_id = ? 
       ORDER BY a.id DESC`,
      [req.user.userId]
    );
    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// --- DOWNLOAD PDF HEALTH REPORT ENDPOINT ---
router.get('/report/pdf', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]) || { name: 'PCOS User', age: 24, weight: 62.5, height: 162 };
    const latestAssessment = await dbGet('SELECT * FROM risk_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
    const cycleLogs = await dbQuery('SELECT * FROM cycle_logs WHERE user_id = ? ORDER BY start_date DESC', [userId]);
    const symptomLogs = await dbQuery('SELECT * FROM symptom_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 15', [userId]);

    generateHealthReportPDF(user, latestAssessment, cycleLogs, symptomLogs, res);
  } catch (err) {
    console.error('PDF report error:', err);
    res.status(500).json({ error: 'Failed to generate PDF report' });
  }
});

// --- NOTIFICATIONS ENDPOINTS ---
router.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const notifications = await dbQuery(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20',
      [req.user.userId]
    );
    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.post('/notifications/read/:id', authenticateToken, async (req, res) => {
  try {
    await dbRun('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

module.exports = router;
