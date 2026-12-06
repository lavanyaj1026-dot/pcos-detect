import React from 'react';
import { motion } from 'framer-motion';

export const RiskGauge = ({ riskLevel = 'Moderate', confidence = 68.5, bmi = 24.5 }) => {
  // Normalize percentage for SVG circumference
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidence / 100) * circumference;

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return {
          gradient: ['#FF2E92', '#E6007A', '#FF2E44'],
          badge: 'bg-red-500/20 text-red-400 border-red-500/40',
          glow: 'shadow-[0_0_30px_rgba(255,46,68,0.5)]'
        };
      case 'moderate':
        return {
          gradient: ['#FF2E92', '#FF8C00', '#C0C0C0'],
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          glow: 'shadow-[0_0_30px_rgba(255,140,0,0.5)]'
        };
      default:
        return {
          gradient: ['#10B981', '#059669', '#C0C0C0'],
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          glow: 'shadow-[0_0_30px_rgba(16,185,129,0.5)]'
        };
    }
  };

  const style = getRiskColor(riskLevel);

  return (
    <div className="relative flex flex-col items-center justify-center p-6 metallic-glass-card rounded-3xl border border-metallic-border overflow-hidden">
      {/* Background Subtle Ambient Glow */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#FF2E92]/10 rounded-full blur-3xl pointer-events-none"></div>

      <h3 className="text-xs uppercase tracking-widest font-semibold text-gray-400 mb-4">
        PCOD/PCOS AI Risk Gauge
      </h3>

      {/* SVG Animated Circular Gauge */}
      <div className="relative w-52 h-52 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="metallicPinkGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={style.gradient[0]} />
              <stop offset="50%" stopColor={style.gradient[1]} />
              <stop offset="100%" stopColor={style.gradient[2]} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background Outer Ring */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-[#1F1F2A]"
            strokeWidth="14"
            fill="transparent"
          />

          {/* Animated Liquid Metallic Fill Ring */}
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            stroke="url(#metallicPinkGaugeGrad)"
            strokeWidth="14"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.6, ease: "easeOut" }}
            filter="url(#glow)"
          />
        </svg>

        {/* Center Percentage & Risk Badge */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <motion.span 
            className="text-4xl font-extrabold font-heading metallic-text"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            {confidence}%
          </motion.span>

          <div className={`mt-1 px-3 py-0.5 rounded-full text-xs font-bold border backdrop-blur-md ${style.badge}`}>
            {riskLevel.toUpperCase()} RISK
          </div>

          <span className="text-[11px] text-gray-400 mt-1">
            BMI: {bmi}
          </span>
        </div>
      </div>

      <p className="text-xs text-gray-400 text-center mt-4 max-w-[220px]">
        Calculated via multi-factor Neural/RF model on cycle regularity & hirsutism indicators.
      </p>
    </div>
  );
};
