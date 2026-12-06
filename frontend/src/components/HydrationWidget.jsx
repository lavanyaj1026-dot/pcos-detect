import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Plus, Minus, BellRing, CheckCircle2 } from 'lucide-react';
import { sound } from '../utils/sound';

export const HydrationWidget = ({
  glassesDrunk = 5,
  targetGlasses = 8,
  onLogWater,
  onTriggerBuzzerAlert
}) => {
  const [glasses, setGlasses] = useState(glassesDrunk);
  const [secondsUntilReminder, setSecondsUntilReminder] = useState(3 * 60 * 60); // 3-hour timer

  useEffect(() => {
    setGlasses(glassesDrunk);
  }, [glassesDrunk]);

  // 3-hour countdown timer for recurring reminders
  useEffect(() => {
    if (glasses >= targetGlasses) return; // Stop recurring when target met

    const timer = setInterval(() => {
      setSecondsUntilReminder((prev) => {
        if (prev <= 1) {
          // Trigger recurring 3-hour buzzer alert!
          sound.playBuzzerSound();
          if (onTriggerBuzzerAlert) {
            onTriggerBuzzerAlert({
              type: 'hydration',
              title: '3-Hour Hydration Reminder 💧',
              message: `Time to drink water! You've logged ${glasses}/${targetGlasses} glasses today.`
            });
          }
          return 3 * 60 * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [glasses, targetGlasses]);

  const percent = Math.min(100, Math.round((glasses / targetGlasses) * 100));
  const isGoalMet = glasses >= targetGlasses;

  const handleAdd = () => {
    const next = Math.min(16, glasses + 1);
    setGlasses(next);
    sound.playHydrationChime();
    if (onLogWater) onLogWater(next);
  };

  const handleSubtract = () => {
    const next = Math.max(0, glasses - 1);
    setGlasses(next);
    if (onLogWater) onLogWater(next);
  };

  // Format timer
  const hours = Math.floor(secondsUntilReminder / 3600);
  const minutes = Math.floor((secondsUntilReminder % 3600) / 60);

  return (
    <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border relative overflow-hidden flex flex-col justify-between">
      {/* Top Metallic Accent */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Droplets size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold font-heading text-white">
              Hydration Tracker
            </h3>
            <p className="text-[11px] text-gray-400">
              Target: {targetGlasses} glasses (2.0 Liters)
            </p>
          </div>
        </div>

        {/* Goal Met Badge */}
        {isGoalMet ? (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/40">
            <CheckCircle2 size={14} /> Goal Met
          </div>
        ) : (
          <div className="flex items-center gap-1 text-[11px] text-gray-400 bg-dark-800 px-2.5 py-1 rounded-lg border border-metallic-border">
            <BellRing size={12} className="text-cyan-400 animate-pulse" />
            Next alert: {hours}h {minutes}m
          </div>
        )}
      </div>

      {/* Progress Ring & Main Log Display */}
      <div className="my-6 flex items-center justify-around">
        <div className="relative w-32 h-32 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="50"
              className="stroke-dark-800"
              strokeWidth="10"
              fill="transparent"
            />
            <motion.circle
              cx="60"
              cy="60"
              r="50"
              stroke="url(#cyanPinkGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 50}
              initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - percent / 100) }}
              transition={{ duration: 1 }}
            />
            <defs>
              <linearGradient id="cyanPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="50%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#FF2E92" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-2xl font-extrabold font-heading text-white">
              {percent}%
            </span>
            <span className="text-[10px] text-cyan-300 font-medium">
              {glasses}/{targetGlasses} Glasses
            </span>
          </div>
        </div>

        {/* Quick Log Controls */}
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={handleAdd}
            className="w-12 h-12 rounded-2xl bg-gradient-to-r from-cyan-500 to-[#FF2E92] text-white flex items-center justify-center shadow-pink-glow hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={22} />
          </button>
          <span className="text-xs font-semibold text-gray-300">Log Water</span>
          <button
            onClick={handleSubtract}
            disabled={glasses <= 0}
            className="w-9 h-9 rounded-xl bg-dark-800 border border-metallic-border text-gray-400 flex items-center justify-center hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
          >
            <Minus size={16} />
          </button>
        </div>
      </div>

      <p className="text-[11px] text-gray-400 text-center">
        {isGoalMet
          ? '🎉 Great job! Recurring reminders paused until tomorrow.'
          : '🔔 Hydration reminders repeat every 3 hours via Web Audio buzzer.'}
      </p>
    </div>
  );
};
