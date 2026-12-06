import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Sparkles, ShieldCheck, Calendar, Droplets, UserCheck, FileText, ArrowRight } from 'lucide-react';

export const LandingPage = ({ onStartIntake, onViewDashboard }) => {
  return (
    <div className="relative min-h-screen overflow-hidden space-y-20 pb-20">
      {/* Background Animated Blobs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#FF2E92]/15 rounded-full blur-[140px] pointer-events-none animate-blob"></div>
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none animate-blob animation-delay-2000"></div>

      {/* Hero Section */}
      <section className="pt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dark-800/80 border border-[#FF2E92]/40 backdrop-blur-md mb-8 shadow-pink-glow"
        >
          <Sparkles size={16} className="text-[#FF2E92]" />
          <span className="text-xs font-semibold text-gray-200">
            Next-Gen AI Women's Health & PCOD Screening
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold font-heading tracking-tight text-white leading-tight max-w-5xl mx-auto"
        >
          Early PCOD Risk Screening & Continuous Wellness, <span className="metallic-text">Powered by AI</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto font-normal leading-relaxed"
        >
          CycleSense empowers women with clinical-grade PCOD/PCOS risk prediction, menstrual cycle irregularity tracking, hydration reminders, and offline PDF health reports for expert consultation.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            onClick={onStartIntake}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#FF2E92] via-[#E6007A] to-[#C0C0C0] text-white font-bold text-base shadow-pink-glow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            Start Free PCOD Risk Screening <ArrowRight size={20} />
          </button>

          <button
            onClick={onViewDashboard}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-dark-800/80 border border-metallic-border text-gray-200 font-semibold text-base hover:text-white hover:border-[#FF2E92]/50 transition-all flex items-center justify-center gap-2"
          >
            Explore Health Dashboard
          </button>
        </motion.div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-4xl font-bold font-heading text-white">
            Built for Clinical Precision & Everyday Ease
          </h2>
          <p className="text-sm text-gray-400 mt-2">
            Liquid metal design system meets real Machine Learning microservices
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-3">
            <div className="p-3 rounded-2xl bg-[#FF2E92]/10 border border-[#FF2E92]/30 text-[#FF2E92] w-fit">
              <Activity size={24} />
            </div>
            <h3 className="text-lg font-bold text-white font-heading">
              ML PCOD Risk Screening
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Trained Random Forest/Neural classification microservice providing low/moderate/high risk scores, confidence metrics, and hirsutism analysis.
            </p>
          </div>

          <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-3">
            <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 w-fit">
              <Calendar size={24} />
            </div>
            <h3 className="text-lg font-bold text-white font-heading">
              Menstrual Cycle & Irregularity Log
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Calculates cycle length averages, flags 21-35 day irregularity thresholds, and predicts ovulation & period dates.
            </p>
          </div>

          <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 w-fit">
              <FileText size={24} />
            </div>
            <h3 className="text-lg font-bold text-white font-heading">
              Offline PDF Health Report
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Generates downloadable clinical summary PDF reports for easy sharing during doctor visits in semi-urban or low-connectivity regions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
