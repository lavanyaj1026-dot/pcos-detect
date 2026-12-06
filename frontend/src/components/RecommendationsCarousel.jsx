import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Apple, Dumbbell, Moon, Sparkles, ShieldAlert } from 'lucide-react';

export const RecommendationsCarousel = ({ recommendations = [], riskLevel = 'Moderate' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const defaultRecs = [
    {
      category: 'Nutrition',
      title: 'Low Glycemic Index Diet',
      icon: Apple,
      description: 'Prioritize complex carbohydrates like oats, lentils, and quinoas to prevent sharp blood glucose spikes.',
      tag: 'Insulin Sensitivity'
    },
    {
      category: 'Exercise',
      title: 'Strength & Resistance Training',
      icon: Dumbbell,
      description: '30-45 minutes of moderate resistance training 3x/week improves skeletal muscle glucose uptake.',
      tag: 'Metabolic Booster'
    },
    {
      category: 'Sleep & Stress',
      title: 'Cortisol Management & 8h Sleep',
      icon: Moon,
      description: 'Maintain fixed sleep-wake schedules to lower nighttime serum cortisol and luteinizing hormone (LH) surges.',
      tag: 'Hormonal Balance'
    },
    {
      category: 'Clinical Protocol',
      title: 'Follicular & Hormone Panel',
      icon: ShieldAlert,
      description: 'Schedule serum testing for Free Testosterone, DHEAS, and LH/FSH ratio to guide clinical diagnosis.',
      tag: 'Doctor Recommended'
    }
  ];

  const items = recommendations.length > 0
    ? recommendations.map((r, i) => ({
        category: 'Personalized Care',
        title: `Protocol #${i + 1}`,
        icon: Sparkles,
        description: typeof r === 'string' ? r : (r.description || r.title),
        tag: riskLevel + ' Risk Targeted'
      }))
    : defaultRecs;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const current = items[currentIndex];
  const IconComponent = current.icon || Sparkles;

  return (
    <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border relative overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92]">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold font-heading text-white">
              Today's Recommendations
            </h3>
            <span className="text-[11px] text-gray-400">
              Personalized for {riskLevel} Risk Profile
            </span>
          </div>
        </div>

        {/* Carousel Navigation Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-1.5 rounded-xl bg-dark-800 border border-metallic-border text-gray-300 hover:text-white hover:border-[#FF2E92]/50 transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs text-gray-400 font-mono">
            {currentIndex + 1}/{items.length}
          </span>
          <button
            onClick={handleNext}
            className="p-1.5 rounded-xl bg-dark-800 border border-metallic-border text-gray-300 hover:text-white hover:border-[#FF2E92]/50 transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Swipeable Card Slide */}
      <div className="relative min-h-[140px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="w-full p-4 rounded-2xl bg-dark-900/80 border border-[#FF2E92]/30 backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-[#FF2E92]/10 border border-[#FF2E92]/30 text-[#FF2E92] shrink-0">
                <IconComponent size={22} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FF2E92]">
                    {current.category}
                  </span>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-dark-800 border border-metallic-border text-gray-300">
                    {current.tag}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white font-heading mt-1">
                  {current.title}
                </h4>
                <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                  {current.description}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Carousel Dots */}
      <div className="flex justify-center gap-1.5 mt-4">
        {items.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex ? 'w-6 bg-[#FF2E92]' : 'w-1.5 bg-dark-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
};
