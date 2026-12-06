import React, { useState } from 'react';
import { Activity, Bell, Volume2, VolumeX, User, Sparkles, Shield, Heart } from 'lucide-react';
import { sound } from '../utils/sound';

export const Navbar = ({
  activeTab = 'dashboard',
  onTabChange,
  unreadCount = 2,
  user = { name: 'Ananya Sharma' },
  onOpenIntake
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleAudio = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.toggleSound(next);
    if (next) sound.playSuccessChime();
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'intake', label: 'PCOD Risk Screening' },
    { id: 'cycle', label: 'Cycle Tracker' },
    { id: 'symptoms', label: 'Symptom Logger' },
    { id: 'doctors', label: 'Doctor & PDF Report' },
  ];

  return (
    <header className="sticky top-0 z-[9000] w-full border-b border-metallic-border bg-dark-900/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo with Liquid Metallic & Hot Pink Glow */}
        <button
          onClick={() => onTabChange('landing')}
          className="flex items-center gap-3 group text-left"
        >
          <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#FF2E92] via-[#E6007A] to-[#C0C0C0] p-[1px] shadow-pink-glow group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-dark-900 rounded-[15px] flex items-center justify-center">
              <Activity size={22} className="text-[#FF2E92] group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <div className="text-lg font-black tracking-tight font-heading metallic-text flex items-center gap-1">
              CycleSense <span className="text-[#FF2E92] text-xs px-1.5 py-0.5 rounded-full bg-[#FF2E92]/10 border border-[#FF2E92]/30">AI</span>
            </div>
            <span className="text-[10px] text-gray-400 font-mono tracking-wider block">
              PCOD/PCOS RISK & WELLNESS
            </span>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 p-1.5 rounded-2xl bg-dark-800/80 border border-metallic-border">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white shadow-pink-glow'
                  : 'text-gray-400 hover:text-white hover:bg-dark-700/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Action Controls & User Profile */}
        <div className="flex items-center gap-3">
          {/* Sound Synthesizer Toggle */}
          <button
            onClick={toggleAudio}
            title={soundEnabled ? "Mute Web Audio alerts" : "Enable Web Audio alerts"}
            className="p-2.5 rounded-xl bg-dark-800 border border-metallic-border text-gray-400 hover:text-white hover:border-[#FF2E92]/50 transition-colors"
          >
            {soundEnabled ? <Volume2 size={18} className="text-[#FF2E92]" /> : <VolumeX size={18} />}
          </button>

          {/* Quick Intake Button */}
          <button
            onClick={() => onTabChange('intake')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF2E92]/20 to-[#E6007A]/20 border border-[#FF2E92]/40 text-[#FF2E92] hover:text-white hover:border-[#FF2E92] text-xs font-bold transition-all"
          >
            <Sparkles size={14} /> Screen Risk
          </button>

          {/* User Profile Badge */}
          <div className="flex items-center gap-2 pl-2 border-l border-metallic-border">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#C0C0C0] to-[#FF2E92] p-[1px]">
              <div className="w-full h-full bg-dark-900 rounded-[11px] flex items-center justify-center text-white font-bold text-xs">
                {user.name?.[0] || 'A'}
              </div>
            </div>
            <div className="hidden lg:block text-left">
              <div className="text-xs font-bold text-white leading-none">{user.name}</div>
              <span className="text-[10px] text-gray-400">PCOS Monitoring</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
