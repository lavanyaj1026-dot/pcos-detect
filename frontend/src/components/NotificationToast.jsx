import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, AlertTriangle, CheckCircle, Droplets, Calendar, X } from 'lucide-react';
import { sound } from '../utils/sound';

export const NotificationToast = ({ notifications = [], onDismiss }) => {
  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[0];
      if (latest.type === 'alert' || latest.type === 'warning') {
        sound.playBuzzerSound();
      } else if (latest.type === 'hydration') {
        sound.playHydrationChime();
      } else {
        sound.playSuccessChime();
      }
    }
  }, [notifications.length]);

  const getIcon = (type) => {
    switch (type) {
      case 'warning':
      case 'alert':
        return <AlertTriangle size={18} className="text-rose-400" />;
      case 'hydration':
        return <Droplets size={18} className="text-cyan-400" />;
      case 'cycle':
        return <Calendar size={18} className="text-[#FF2E92]" />;
      default:
        return <CheckCircle size={18} className="text-emerald-400" />;
    }
  };

  return (
    <div className="fixed top-20 right-5 z-[9900] flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {notifications.map((item) => (
          <motion.div
            key={item.id || item.title}
            initial={{ opacity: 0, x: 50, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-2xl bg-dark-900/95 border border-[#FF2E92]/50 shadow-pink-glow backdrop-blur-xl"
          >
            <div className="p-2 rounded-xl bg-dark-800 border border-metallic-border shrink-0">
              {getIcon(item.type)}
            </div>

            <div className="flex-1 pr-2">
              <h4 className="text-xs font-bold text-white font-heading">
                {item.title}
              </h4>
              <p className="text-xs text-gray-300 mt-0.5 leading-snug">
                {item.message}
              </p>
            </div>

            <button
              onClick={() => onDismiss && onDismiss(item.id)}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-dark-800 transition-colors"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
