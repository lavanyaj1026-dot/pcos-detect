import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Lock, Mail, User, Sparkles } from 'lucide-react';
import { sound } from '../utils/sound';

export const AuthPage = ({ onLoginSuccess }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    sound.playSuccessChime();
    if (onLoginSuccess) {
      onLoginSuccess({
        id: 1,
        name: name || 'Ananya Sharma',
        email: email || 'demo@cyclesense.health'
      });
    }
  };

  const handleDemoLogin = () => {
    sound.playSuccessChime();
    if (onLoginSuccess) {
      onLoginSuccess({
        id: 1,
        name: 'Ananya Sharma',
        email: 'demo@cyclesense.health'
      });
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md p-8 rounded-3xl metallic-glass-card border border-metallic-border space-y-6 relative overflow-hidden"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92] flex items-center justify-center mx-auto shadow-pink-glow">
            <Activity size={26} />
          </div>
          <h2 className="text-2xl font-bold font-heading text-white">
            {isRegister ? 'Create CycleSense Account' : 'Welcome Back'}
          </h2>
          <p className="text-xs text-gray-400">
            Sign in to access real-time ML risk tracking & multi-device sync
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="text-xs text-gray-300 font-semibold block mb-1">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Ananya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-900 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs text-gray-300 font-semibold block mb-1">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-900 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-300 font-semibold block mb-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-900 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white font-bold text-xs shadow-pink-glow hover:scale-[1.02] transition-all"
          >
            {isRegister ? 'Register Account' : 'Sign In'}
          </button>
        </form>

        <div className="relative flex items-center justify-center border-t border-metallic-border pt-4">
          <span className="text-[11px] text-gray-400 bg-dark-900 px-3">or fast demo access</span>
        </div>

        <button
          onClick={handleDemoLogin}
          className="w-full py-3 rounded-xl bg-dark-800 border border-metallic-border text-gray-200 font-semibold text-xs flex items-center justify-center gap-2 hover:border-[#FF2E92]/50 hover:text-white transition-all"
        >
          <Sparkles size={16} className="text-[#FF2E92]" /> Continue with Instant Demo Account
        </button>

        <div className="text-center pt-2">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-gray-400 hover:text-[#FF2E92] transition-colors"
          >
            {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
