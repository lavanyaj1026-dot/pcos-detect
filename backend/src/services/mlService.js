const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';

async function predictPcosRisk(intakeData) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/predict-risk`, intakeData, {
      timeout: 3000
    });
    return response.data;
  } catch (error) {
    console.warn('ML FastAPI Microservice unreachable. Falling back to internal ML baseline rules engine:', error.message);
    return fallbackPredict(intakeData);
  }
}

function fallbackPredict(intake) {
  const bmi = Number((intake.weight / ((intake.height / 100) ** 2)).toFixed(1));
  let score = 0;
  const factors = [];

  if (intake.cycle_irregularity === 1 || intake.cycle_length > 35) {
    score += 35;
    factors.append ? null : factors.push({ key: 'cycle_irregularity', title: 'Menstrual Irregularity', impact: 'High', description: 'Extended or irregular menstrual cycles.' });
  }
  if (intake.hair_growth === 1) {
    score += 25;
    factors.push({ key: 'hair_growth', title: 'Hirsutism Symptoms', impact: 'High', description: 'Excess facial/body hair growth.' });
  }
  if (intake.skin_darkening === 1) {
    score += 15;
    factors.push({ key: 'skin_darkening', title: 'Skin Darkening', impact: 'Moderate', description: 'Acanthosis nigricans indicating insulin resistance.' });
  }
  if (bmi >= 25.0 || intake.weight_gain === 1) {
    score += 15;
    factors.push({ key: 'bmi_weight', title: 'Elevated BMI / Weight Gain', impact: 'Moderate', description: `Current BMI: ${bmi}` });
  }
  if (intake.acne_severity >= 2) {
    score += 10;
    factors.push({ key: 'acne_severity', title: 'Persistent Hormonal Acne', impact: 'Moderate', description: 'Jawline/cheek hormonal acne.' });
  }
  if (intake.family_history === 1) {
    score += 8;
    factors.push({ key: 'family_history', title: 'Genetic Predisposition', impact: 'Low', description: 'Family history of PCOD/PCOS.' });
  }

  const prob = Math.min(0.95, Math.max(0.08, score / 100));
  let riskLevel = 'Low';
  if (prob >= 0.65) riskLevel = 'High';
  else if (prob >= 0.35) riskLevel = 'Moderate';

  const recommendations = [
    'Incorporate low-GI (Glycemic Index) whole foods into your daily diet.',
    'Maintain 30 minutes of moderate aerobic or resistance exercise 4 days a week.',
    'Target 2.5–3.0L daily hydration to aid insulin sensitivity.',
    'Schedule a follicular ultrasound with a specialist for detailed evaluation.'
  ];

  return {
    risk_level: riskLevel,
    probability: Number(prob.toFixed(4)),
    confidence_percentage: Number((prob * 100).toFixed(1)),
    bmi: bmi,
    key_contributing_factors: factors,
    personalized_recommendations: recommendations,
    model_version: 'v1.0-Fallback'
  };
}

module.exports = {
  predictPcosRisk
};
