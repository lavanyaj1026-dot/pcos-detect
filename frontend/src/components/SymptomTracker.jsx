import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Flame, Sparkles, Smile, Scale, ShieldCheck, Check } from 'lucide-react';
import { sound } from '../utils/sound';

export const SymptomTracker = ({ onLogSymptom }) => {
  const [acne, setAcne] = useState(2); // 0=None, 1=Mild, 2=Moderate, 3=Severe
  const [hairGrowth, setHairGrowth] = useState(1);
  const [hairLoss, setHairLoss] = useState(0);
  const [skinDarkening, setSkinDarkening] = useState(1);
  const [bloating, setBloating] = useState(1);
  const [cramps, setCramps] = useState(2);
  const [mood, setMood] = useState('Neutral');
  const [weight, setWeight] = useState(64.5);
  const [saved, setSaved] = useState(false);

  const moods = ['Energized', 'Happy', 'Neutral', 'Fatigued', 'Anxious', 'Irritable'];
  const acneLabels = ['None', 'Mild', 'Moderate', 'Severe'];

  const handleSubmit = (e) => {
    e.preventDefault();
    sound.playSuccessChime();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);

    if (onLogSymptom) {
      onLogSymptom({
        log_date: new Date().toISOString().split('T')[0],
        acne_severity: acne,
        hair_growth: hairGrowth,
        hair_loss: hairLoss,
        skin_darkening: skinDarkening,
        bloating: bloating,
        cramps: cramps,
        mood: mood,
        weight: Number(weight)
      });
    }
  };

  return (
    <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92]">
            <Activity size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold font-heading text-white">
              Daily Quick-Tap Symptom Logger
            </h2>
            <p className="text-xs text-gray-400">
              One-tap sliders for clinical hirsutism, acne, weight & hormonal mood shifts
            </p>
          </div>
        </div>

        {saved && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/40"
          >
            <Check size={14} /> Symptoms Saved
          </motion.div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Acne Severity Slider */}
        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-gray-300">Hormonal Acne Severity</span>
            <span className="font-bold text-[#FF2E92]">{acneLabels[acne]}</span>
          </div>
          <input
            type="range"
            min="0"
            max="3"
            step="1"
            value={acne}
            onChange={(e) => setAcne(Number(e.target.value))}
            className="w-full accent-[#FF2E92] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-500">
            <span>Clear</span>
            <span>Mild</span>
            <span>Moderate</span>
            <span>Severe</span>
          </div>
        </div>

        {/* Quick Toggles: Hair Growth, Hair Loss, Skin Darkening */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setHairGrowth(hairGrowth === 1 ? 0 : 1)}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
              hairGrowth === 1
                ? 'bg-[#FF2E92]/20 border-[#FF2E92] text-white shadow-pink-glow'
                : 'bg-dark-900 border-metallic-border text-gray-400 hover:text-white'
            }`}
          >
            <Flame size={20} className={hairGrowth === 1 ? 'text-[#FF2E92]' : ''} />
            <span className="text-xs font-semibold">Excess Facial/Body Hair</span>
            <span className="text-[10px] text-gray-400">{hairGrowth === 1 ? 'Logged Today' : 'Tap to Log'}</span>
          </button>

          <button
            type="button"
            onClick={() => setHairLoss(hairLoss === 1 ? 0 : 1)}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
              hairLoss === 1
                ? 'bg-[#FF2E92]/20 border-[#FF2E92] text-white shadow-pink-glow'
                : 'bg-dark-900 border-metallic-border text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles size={20} className={hairLoss === 1 ? 'text-[#FF2E92]' : ''} />
            <span className="text-xs font-semibold">Scalp Thinning / Loss</span>
            <span className="text-[10px] text-gray-400">{hairLoss === 1 ? 'Logged Today' : 'Tap to Log'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSkinDarkening(skinDarkening === 1 ? 0 : 1)}
            className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all ${
              skinDarkening === 1
                ? 'bg-[#FF2E92]/20 border-[#FF2E92] text-white shadow-pink-glow'
                : 'bg-dark-900 border-metallic-border text-gray-400 hover:text-white'
            }`}
          >
            <ShieldCheck size={20} className={skinDarkening === 1 ? 'text-[#FF2E92]' : ''} />
            <span className="text-xs font-semibold">Skin Darkening (Neck/Underarm)</span>
            <span className="text-[10px] text-gray-400">{skinDarkening === 1 ? 'Logged Today' : 'Tap to Log'}</span>
          </button>
        </div>

        {/* Mood Selection Quick Tap Chips */}
        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border space-y-3">
          <span className="text-xs font-semibold text-gray-300 flex items-center gap-2">
            <Smile size={16} className="text-[#FF2E92]" /> Mood & Emotional State
          </span>
          <div className="flex flex-wrap gap-2">
            {moods.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(m)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  mood === m
                    ? 'bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white shadow-pink-glow'
                    : 'bg-dark-800 text-gray-400 border border-metallic-border hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Weight Logger */}
        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale size={20} className="text-cyan-400" />
            <div>
              <span className="text-xs font-semibold text-white">Current Weight Tracking</span>
              <p className="text-[10px] text-gray-400">Essential for BMI trend monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-20 px-3 py-1.5 rounded-xl bg-dark-800 border border-metallic-border text-white text-xs font-bold text-center focus:border-[#FF2E92] focus:outline-none"
            />
            <span className="text-xs text-gray-400">kg</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white font-bold text-sm shadow-pink-glow hover:scale-[1.01] active:scale-[0.99] transition-all"
        >
          Save Today's Symptoms & Feed ML Model
        </button>
      </form>
    </div>
  );
};
