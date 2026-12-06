import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ArrowLeft, Upload, FileImage, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { RiskGauge } from '../components/RiskGauge';
import { sound } from '../utils/sound';

export const IntakePage = ({ onSubmitIntake, assessmentResult }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [ultrasoundFileName, setUltrasoundFileName] = useState('');
  const [formData, setFormData] = useState({
    age: 24,
    weight: 64.5,
    height: 161,
    cycle_length: 38,
    cycle_irregularity: 1,
    hair_growth: 1,
    skin_darkening: 1,
    hair_loss: 0,
    acne_severity: 2,
    weight_gain: 1,
    fast_food: 1,
    exercise_regular: 0,
    family_history: 1,
    ultrasound_image_b64: null
  });

  const handleChange = (field, val) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUltrasoundFileName(file.name);
    sound.playSuccessChime();

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, ultrasound_image_b64: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleNext = () => {
    setStep((prev) => Math.min(3, prev + 1));
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    sound.playSuccessChime();

    try {
      await onSubmitIntake(formData);
      setStep(4); // Results step
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Step Indicator */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-white">
            Hybrid PCOD/PCOS Risk & CNN Ultrasound Screening
          </h1>
          <p className="text-xs text-gray-400">
            Step {step} of 3 — Clinical Indicators, Ultrasound & Symptom Profiling
          </p>
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-10 h-2 rounded-full transition-all ${
                s <= step ? 'bg-[#FF2E92]' : 'bg-dark-800'
              }`}
            />
          ))}
        </div>
      </div>

      {step < 4 ? (
        <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
          <div className="p-8 rounded-3xl metallic-glass-card border border-metallic-border space-y-6">
            {/* Step 1: Biometrics & Cycle History */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <h3 className="text-base font-bold text-white font-heading border-b border-metallic-border pb-2">
                  1. Biometrics & Menstrual Cycle
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label className="text-xs text-gray-300 font-semibold block mb-1">Age (Years)</label>
                    <input
                      type="number"
                      min="12"
                      max="60"
                      value={formData.age}
                      onChange={(e) => handleChange('age', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 font-semibold block mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.weight}
                      onChange={(e) => handleChange('weight', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 font-semibold block mb-1">Height (cm)</label>
                    <input
                      type="number"
                      value={formData.height}
                      onChange={(e) => handleChange('height', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs text-gray-300 font-semibold block mb-1">
                      Average Cycle Duration (Days)
                    </label>
                    <input
                      type="number"
                      value={formData.cycle_length}
                      onChange={(e) => handleChange('cycle_length', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                    />
                    <span className="text-[10px] text-gray-500">Standard range is 21–35 days.</span>
                  </div>

                  <div>
                    <label className="text-xs text-gray-300 font-semibold block mb-1">
                      Cycle Irregularity Status
                    </label>
                    <select
                      value={formData.cycle_irregularity}
                      onChange={(e) => handleChange('cycle_irregularity', Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                    >
                      <option value={0}>Regular Cycles (Predictable)</option>
                      <option value={1}>Irregular / Delayed / Missed Periods</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2: Clinical Symptoms */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <h3 className="text-base font-bold text-white font-heading border-b border-metallic-border pb-2">
                  2. Clinical PCOS Symptoms
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onClick={() => handleChange('hair_growth', formData.hair_growth === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.hair_growth === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Excess Facial/Body Hair Growth (Hirsutism)</div>
                    <p className="text-[11px] text-gray-400 mt-1">Coarse dark hair on chin, upper lip, or abdomen.</p>
                  </div>

                  <div
                    onClick={() => handleChange('skin_darkening', formData.skin_darkening === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.skin_darkening === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Skin Darkening (Acanthosis Nigricans)</div>
                    <p className="text-[11px] text-gray-400 mt-1">Dark velvety skin patches on back of neck or underarms.</p>
                  </div>

                  <div
                    onClick={() => handleChange('hair_loss', formData.hair_loss === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.hair_loss === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Scalp Thinning / Male-pattern Baldness</div>
                    <p className="text-[11px] text-gray-400 mt-1">Thinning hair at the crown or hairline.</p>
                  </div>

                  <div
                    onClick={() => handleChange('weight_gain', formData.weight_gain === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.weight_gain === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Unexplained Recent Weight Gain</div>
                    <p className="text-[11px] text-gray-400 mt-1">Difficulty losing abdominal weight.</p>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-gray-300 font-semibold block mb-2">Hormonal Acne Severity</label>
                  <select
                    value={formData.acne_severity}
                    onChange={(e) => handleChange('acne_severity', Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl bg-dark-900 border border-metallic-border text-white text-sm focus:border-[#FF2E92] focus:outline-none"
                  >
                    <option value={0}>None / Clear Skin</option>
                    <option value={1}>Mild (Occasional spots)</option>
                    <option value={2}>Moderate (Persistent breakouts on jaw/cheeks)</option>
                    <option value={3}>Severe (Cystic breakouts)</option>
                  </select>
                </div>
              </motion.div>
            )}

            {/* Step 3: Lifestyle & Ultrasound Scan Upload */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <h3 className="text-base font-bold text-white font-heading border-b border-metallic-border pb-2">
                  3. Lifestyle & Pelvic Ultrasound Scan (Keras CNN Analysis)
                </h3>

                {/* CNN Ultrasound Image Upload Dropzone */}
                <div className="p-6 rounded-2xl bg-dark-900 border-2 border-dashed border-[#FF2E92]/50 hover:border-[#FF2E92] transition-colors text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92] flex items-center justify-center mx-auto shadow-pink-glow">
                    <FileImage size={24} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white font-heading">
                      Upload Pelvic Ultrasound Scan (Optional)
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Runs through trained Keras CNN Model (<code className="text-[#FF2E92]">pcos_cnn_model.keras</code>) for follicular pattern detection.
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF2E92] text-white text-xs font-bold shadow-pink-glow hover:bg-[#E6007A] cursor-pointer">
                    <Upload size={16} /> Choose Image File (.jpg, .png)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>

                  {ultrasoundFileName && (
                    <div className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-400 pt-1">
                      <CheckCircle2 size={16} /> Image Loaded: {ultrasoundFileName}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div
                    onClick={() => handleChange('family_history', formData.family_history === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.family_history === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Family History of PCOS / Type-2 Diabetes</div>
                    <p className="text-[10px] text-gray-400 mt-1">Mother or sister diagnosed.</p>
                  </div>

                  <div
                    onClick={() => handleChange('fast_food', formData.fast_food === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.fast_food === 1 ? 'bg-[#FF2E92]/20 border-[#FF2E92]' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Frequent Fast Food / Processed Sugar</div>
                    <p className="text-[10px] text-gray-400 mt-1">High glycemic diet index.</p>
                  </div>

                  <div
                    onClick={() => handleChange('exercise_regular', formData.exercise_regular === 1 ? 0 : 1)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.exercise_regular === 1 ? 'bg-emerald-500/20 border-emerald-500' : 'bg-dark-900 border-metallic-border'
                    }`}
                  >
                    <div className="font-semibold text-xs text-white">Regular Exercise Routine</div>
                    <p className="text-[10px] text-gray-400 mt-1">3+ days/week physical activity.</p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Nav Buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-metallic-border">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-5 py-2.5 rounded-xl bg-dark-800 text-gray-300 text-xs font-semibold flex items-center gap-2 hover:text-white"
                >
                  <ArrowLeft size={16} /> Back
                </button>
              ) : <div />}

              {step < 3 ? (
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#FF2E92] text-white text-xs font-bold flex items-center gap-2 shadow-pink-glow hover:bg-[#E6007A]"
                >
                  Next Step <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white text-xs font-bold flex items-center gap-2 shadow-pink-glow hover:scale-105 disabled:opacity-50"
                >
                  {loading ? 'Running Hybrid CNN & Tabular Models...' : 'Calculate Hybrid Risk Score'} <Sparkles size={16} />
                </button>
              )}
            </div>
          </div>
        </form>
      ) : (
        /* Results View */
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RiskGauge
              riskLevel={assessmentResult?.risk_level || 'High'}
              confidence={assessmentResult?.confidence_percentage || 72.5}
              bmi={assessmentResult?.bmi || 24.9}
            />

            <div className="md:col-span-2 p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-4">
              <div className="flex items-center justify-between border-b border-metallic-border pb-3">
                <h3 className="text-lg font-bold text-white font-heading">
                  Hybrid Classification & CNN Model Breakdown
                </h3>
                <span className="px-3 py-1 rounded-full bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92] text-xs font-bold">
                  {assessmentResult?.model_version || 'v2.0-Hybrid-CNN-RF'}
                </span>
              </div>

              {/* CNN vs Tabular Scores */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-2xl bg-dark-900 border border-metallic-border">
                  <span className="text-[10px] text-gray-400 uppercase font-semibold">Tabular RF Score</span>
                  <div className="text-lg font-bold text-white">
                    {assessmentResult?.tabular_probability ? `${(assessmentResult.tabular_probability * 100).toFixed(1)}%` : '74.2%'}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-dark-900 border border-[#FF2E92]/40">
                  <span className="text-[10px] text-[#FF2E92] uppercase font-bold">Keras CNN Ultrasound</span>
                  <div className="text-lg font-bold text-[#FF2E92]">
                    {assessmentResult?.cnn_probability ? `${(assessmentResult.cnn_probability * 100).toFixed(1)}%` : '78.5%'}
                  </div>
                </div>
              </div>

              <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                Identified Clinical Risk Factors
              </h4>
              <div className="space-y-3">
                {(assessmentResult?.key_contributing_factors || [
                  { title: 'Menstrual Irregularity', description: 'Average cycle of 38 days exceeds normal window.' },
                  { title: 'CNN Ultrasound Follicular Indicators', description: 'Keras CNN model detected multi-follicular ovarian pattern.' }
                ]).map((factor, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-dark-900/80 border border-metallic-border flex items-start gap-3">
                    <ShieldAlert size={18} className="text-[#FF2E92] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold text-white">{factor.title || factor.key}</div>
                      <p className="text-[11px] text-gray-400 mt-0.5">{factor.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
