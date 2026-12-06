import React, { useState } from 'react';
import { motion } from 'framer-motion';

export const DataCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  tooltip,
  accentColor = '#FF2E92',
  className = '',
  children
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={`relative p-5 rounded-2xl metallic-glass-card border border-metallic-border group cursor-pointer overflow-hidden ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Top Subtle Metallic Highlight */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#C0C0C0]/40 to-transparent"></div>

      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
            {title}
          </span>
          <div className="text-2xl font-bold font-heading text-white mt-1 flex items-baseline gap-2">
            {value}
            {trend && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                trend.startsWith('+') ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
              }`}>
                {trend}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>

        {Icon && (
          <div className="p-3 rounded-xl bg-dark-800/80 border border-metallic-border text-[#FF2E92] shadow-inner group-hover:border-[#FF2E92]/60 group-hover:text-white transition-colors">
            <Icon size={20} />
          </div>
        )}
      </div>

      {children && (
        <div className="mt-4">
          {children}
        </div>
      )}

      {/* Hover Tooltip Overlay */}
      {tooltip && showTooltip && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-2 left-4 right-4 bg-dark-900/95 border border-[#FF2E92]/40 rounded-lg p-2 text-[11px] text-gray-300 backdrop-blur-md z-20 shadow-pink-glow"
        >
          {tooltip}
        </motion.div>
      )}
    </motion.div>
  );
};
