const bcrypt = require('bcryptjs');
const { db, dbGet, dbRun } = require('../config/db');

async function seedDatabase() {
  console.log('Seeding database with initial data...');

  try {
    // 1. Create or ensure Demo User
    const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', ['demo@cyclesense.health']);
    let userId = 1;

    if (!existingUser) {
      const passwordHash = await bcrypt.hash('password123', 10);
      const res = await dbRun(
        `INSERT INTO users (name, email, password_hash, age, weight, height) 
         VALUES ('Ananya Sharma', 'demo@cyclesense.health', ?, 24, 64.5, 161.0)`,
        [passwordHash]
      );
      userId = res.id;
      console.log(`Demo user created with ID ${userId}`);
    } else {
      userId = existingUser.id;
    }

    // 2. Seed Doctor Profiles
    const doctorCount = await dbGet('SELECT COUNT(*) as count FROM doctors');
    if (doctorCount.count === 0) {
      const doctorsData = [
        {
          name: 'Dr. Priya Vasudevan',
          specialty: 'Reproductive Endocrinologist & PCOS Specialist',
          experience_years: 14,
          rating: 4.9,
          hospital: 'Apollo Women\'s Health Institute',
          location: 'Bengaluru / Teleconsult Available',
          availability_slots: JSON.stringify(['09:30 AM', '11:00 AM', '02:30 PM', '05:00 PM']),
          consultation_fee: 850
        },
        {
          name: 'Dr. Sunita Kulkarni',
          specialty: 'Senior Gynecologist & Fertility Consultant',
          experience_years: 18,
          rating: 4.8,
          hospital: 'Fortis La Femme',
          location: 'Mumbai / Teleconsult Available',
          availability_slots: JSON.stringify(['10:00 AM', '12:15 PM', '04:00 PM', '06:30 PM']),
          consultation_fee: 1000
        },
        {
          name: 'Dr. Meera Nair',
          specialty: 'Holistic Gynecologist & Metabolic Wellness',
          experience_years: 11,
          rating: 4.95,
          hospital: 'Aster CMI Healthcare',
          location: 'Kochi / Teleconsult Available',
          availability_slots: JSON.stringify(['11:30 AM', '01:00 PM', '03:45 PM', '06:00 PM']),
          consultation_fee: 750
        }
      ];

      for (const d of doctorsData) {
        await dbRun(
          `INSERT INTO doctors (name, specialty, experience_years, rating, hospital, location, availability_slots, consultation_fee)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [d.name, d.specialty, d.experience_years, d.rating, d.hospital, d.location, d.availability_slots, d.consultation_fee]
        );
      }
      console.log('Seeded doctors directory.');
    }

    // 3. Seed Cycle Logs for Demo User
    const cycleCount = await dbGet('SELECT COUNT(*) as count FROM cycle_logs WHERE user_id = ?', [userId]);
    if (cycleCount.count === 0) {
      const cycles = [
        { start_date: '2026-05-10', end_date: '2026-05-15', cycle_length: 38, period_duration: 5, is_irregular: 1, flow_intensity: 'heavy' },
        { start_date: '2026-06-17', end_date: '2026-06-21', cycle_length: 42, period_duration: 4, is_irregular: 1, flow_intensity: 'medium' },
        { start_date: '2026-07-29', end_date: '2026-08-03', cycle_length: 36, period_duration: 6, is_irregular: 1, flow_intensity: 'heavy' }
      ];

      for (const c of cycles) {
        await dbRun(
          `INSERT INTO cycle_logs (user_id, start_date, end_date, cycle_length, period_duration, is_irregular, flow_intensity)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [userId, c.start_date, c.end_date, c.cycle_length, c.period_duration, c.is_irregular, c.flow_intensity]
        );
      }
      console.log('Seeded cycle logs.');
    }

    // 4. Seed Initial Risk Assessment
    const riskCount = await dbGet('SELECT COUNT(*) as count FROM risk_assessments WHERE user_id = ?', [userId]);
    if (riskCount.count === 0) {
      const intakeData = {
        age: 24,
        weight: 64.5,
        height: 161.0,
        cycle_length: 38,
        cycle_irregularity: 1,
        hair_growth: 1,
        skin_darkening: 1,
        hair_loss: 0,
        acne_severity: 2,
        weight_gain: 1,
        fast_food: 1,
        exercise_regular: 0,
        family_history: 1
      };

      const keyFactors = [
        { key: 'cycle_irregularity', title: 'Menstrual Irregularity', impact: 'High', description: 'Average cycle length of 38-42 days exceeds standard 35-day window.' },
        { key: 'hair_growth', title: 'Hirsutism Symptoms', impact: 'High', description: 'Excess facial/body hair growth associated with elevated androgen levels.' },
        { key: 'skin_darkening', title: 'Skin Darkening', impact: 'Moderate', description: 'Acanthosis nigricans indicating potential insulin resistance.' },
        { key: 'bmi_weight', title: 'BMI 24.9 / Weight Dynamics', impact: 'Moderate', description: 'Borderline elevated BMI with recent weight gain symptoms.' }
      ];

      const recommendations = [
        'Incorporate low-GI (Glycemic Index) whole foods to assist insulin regulation.',
        'Schedule an ultrasound consultation with a gynecologist for follicular monitoring.',
        'Consider consulting an endocrinologist to check free testosterone & LH/FSH hormone ratios.',
        'Target 2.5–3.0L daily hydration to support metabolic detoxification.'
      ];

      await dbRun(
        `INSERT INTO risk_assessments 
         (user_id, risk_level, probability, confidence_percentage, bmi, intake_data, key_factors, recommendations)
         VALUES (?, 'High', 0.725, 72.5, 24.9, ?, ?, ?)`,
        [userId, JSON.stringify(intakeData), JSON.stringify(keyFactors), JSON.stringify(recommendations)]
      );
      console.log('Seeded initial risk assessment.');
    }

    // 5. Seed Hydration Log for Today
    const todayStr = new Date().toISOString().split('T')[0];
    const hydrationCount = await dbGet('SELECT COUNT(*) as count FROM hydration_logs WHERE user_id = ? AND log_date = ?', [userId, todayStr]);
    if (hydrationCount.count === 0) {
      await dbRun(
        'INSERT INTO hydration_logs (user_id, log_date, glasses_drunk, target_glasses) VALUES (?, ?, 5, 8)',
        [userId, todayStr]
      );
    }

    // 6. Seed Notifications
    const notifCount = await dbGet('SELECT COUNT(*) as count FROM notifications WHERE user_id = ?', [userId]);
    if (notifCount.count === 0) {
      await dbRun(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, 'Welcome to CycleSense! 🌸', 'Your personalized PCOD/PCOS risk dashboard and wellness tracker are ready.', 'info']
      );
      await dbRun(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, 'Hydration Check Reminder 💧', 'Remember to log your water intake! Aim for 8 glasses daily.', 'warning']
      );
    }

    console.log('Database seeding complete!');
  } catch (err) {
    console.error('Database seeding error:', err);
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0));
}

module.exports = { seedDatabase };
