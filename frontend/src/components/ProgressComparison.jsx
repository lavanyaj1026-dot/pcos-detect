import React from 'react';
import { TrendingUp, ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const ProgressComparison = () => {
  const comparisonData = [
    { metric: 'Cycle Length', prevMonth: 42, currentMonth: 34, unit: 'days', improved: true },
    { metric: 'Hormonal Acne', prevMonth: 3, currentMonth: 1, unit: 'score (1-3)', improved: true },
    { metric: 'Hydration Target', prevMonth: 65, currentMonth: 88, unit: '% completed', improved: true },
    { metric: 'BMI Indicator', prevMonth: 25.4, currentMonth: 24.9, unit: 'kg/m²', improved: true },
  ];

  const chartData = [
    { name: 'Cycle Length', 'Last Month': 42, 'This Month': 34 },
    { name: 'Acne Severity', 'Last Month': 3, 'This Month': 1 },
    { name: 'Hydration %', 'Last Month': 65, 'This Month': 88 },
  ];

  return (
    <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
          <TrendingUp size={22} />
        </div>
        <div>
          <h3 className="text-base font-bold font-heading text-white">
            Progress Over Time (Month-over-Month)
          </h3>
          <p className="text-xs text-gray-400">
            Comparative analytical breakdown of current month vs. previous 30 days
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {comparisonData.map((item) => (
          <div key={item.metric} className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border space-y-1">
            <span className="text-[11px] text-gray-400 uppercase font-semibold">{item.metric}</span>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold font-heading text-white">
                {item.currentMonth} <span className="text-xs text-gray-500">{item.unit}</span>
              </span>
              <span className="text-xs font-semibold text-emerald-400 flex items-center">
                <ArrowDownRight size={14} /> Improved
              </span>
            </div>
            <div className="text-[10px] text-gray-500">
              Previous month: {item.prevMonth} {item.unit}
            </div>
          </div>
        ))}
      </div>

      <div className="h-52 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" stroke="#6B7280" fontSize={11} />
            <YAxis stroke="#6B7280" fontSize={11} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0A0A0C', borderColor: '#FF2E92', borderRadius: '12px', fontSize: '12px' }}
            />
            <Bar dataKey="Last Month" fill="#374151" radius={[6, 6, 0, 0]} />
            <Bar dataKey="This Month" fill="#FF2E92" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
