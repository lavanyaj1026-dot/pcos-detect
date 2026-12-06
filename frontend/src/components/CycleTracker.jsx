import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, AlertTriangle, Sparkles, Plus, CheckCircle2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export const CycleTracker = ({
  cycleLogs = [],
  prediction = { predicted_next_date: '2026-09-24', average_cycle_length: 34, regularity_score: '68%' },
  onLogCycle
}) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [flowIntensity, setFlowIntensity] = useState('medium');
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Format historical chart data
  const chartData = cycleLogs.length > 0
    ? [...cycleLogs].reverse().map((c, i) => ({
        month: `Cycle ${i + 1}`,
        length: c.cycle_length || 28,
        date: c.start_date,
        isIrregular: c.is_irregular === 1
      }))
    : [
        { month: 'May', length: 38, isIrregular: true },
        { month: 'Jun', length: 42, isIrregular: true },
        { month: 'Jul', length: 36, isIrregular: true },
        { month: 'Aug', length: 34, isIrregular: false },
      ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate) return;
    if (onLogCycle) {
      onLogCycle({
        start_date: startDate,
        end_date: endDate || startDate,
        cycle_length: Number(cycleLength),
        period_duration: 5,
        flow_intensity: flowIntensity
      });
    }
    setIsFormOpen(false);
    setStartDate('');
  };

  const isCurrentIrregular = prediction.average_cycle_length < 21 || prediction.average_cycle_length > 35;

  return (
    <div className="p-6 rounded-3xl metallic-glass-card border border-metallic-border space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-[#FF2E92]/20 border border-[#FF2E92]/40 text-[#FF2E92]">
            <CalendarIcon size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold font-heading text-white">
              Menstrual Cycle & Ovulation Tracker
            </h2>
            <p className="text-xs text-gray-400">
              Auto-calculates cycle regularity & predicts next period via historical ML averages
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white font-semibold text-xs flex items-center gap-2 shadow-pink-glow hover:scale-105 transition-all"
        >
          <Plus size={16} /> Log New Cycle
        </button>
      </div>

      {/* Irregularity Warning Banner */}
      {isCurrentIrregular && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200">
            <span className="font-bold">Irregularity Flagged:</span> Average cycle duration ({prediction.average_cycle_length} days) falls outside the medical normal range of 21–35 days. This is a primary indicator associated with PCOD/PCOS.
          </div>
        </div>
      )}

      {/* Cycle Prediction Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border">
          <span className="text-[11px] text-gray-400 uppercase font-semibold">Predicted Next Cycle</span>
          <div className="text-xl font-bold font-heading text-[#FF2E92] mt-1 flex items-center gap-2">
            <Sparkles size={18} /> {prediction.predicted_next_date}
          </div>
          <span className="text-[10px] text-gray-400">ML adjusted estimate</span>
        </div>

        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border">
          <span className="text-[11px] text-gray-400 uppercase font-semibold">Average Cycle Length</span>
          <div className="text-xl font-bold font-heading text-white mt-1">
            {prediction.average_cycle_length} Days
          </div>
          <span className="text-[10px] text-gray-400">Normal Range: 21–35 Days</span>
        </div>

        <div className="p-4 rounded-2xl bg-dark-900/80 border border-metallic-border">
          <span className="text-[11px] text-gray-400 uppercase font-semibold">Regularity Index</span>
          <div className="text-xl font-bold font-heading text-emerald-400 mt-1">
            {prediction.regularity_score}
          </div>
          <span className="text-[10px] text-gray-400">Based on last {chartData.length} cycles</span>
        </div>
      </div>

      {/* Log Form Modal/Collapse */}
      {isFormOpen && (
        <motion.form
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl bg-dark-900 border border-[#FF2E92]/40 space-y-4"
        >
          <h4 className="text-sm font-bold text-white font-heading">Log Period Dates</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400">Period Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-dark-800 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Period End Date (Optional)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-dark-800 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Total Cycle Length (Days)</label>
              <input
                type="number"
                min="15"
                max="90"
                value={cycleLength}
                onChange={(e) => setCycleLength(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-dark-800 border border-metallic-border text-white text-xs focus:border-[#FF2E92] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 rounded-xl bg-dark-800 text-gray-400 text-xs font-semibold hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#FF2E92] text-white text-xs font-semibold shadow-pink-glow hover:bg-[#E6007A]"
            >
              Save Log
            </button>
          </div>
        </motion.form>
      )}

      {/* Cycle Length Recharts Trend Visualization */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Cycle Length History & Irregularity Trends
        </h4>
        <div className="h-56 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="cycleGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF2E92" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#FF2E92" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="#6B7280" fontSize={11} />
              <YAxis domain={[15, 60]} stroke="#6B7280" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0A0A0C', borderColor: '#FF2E92', borderRadius: '12px', fontSize: '12px' }}
                formatter={(val) => [`${val} Days`, 'Cycle Length']}
              />
              <ReferenceLine y={21} stroke="#10B981" strokeDasharray="3 3" label={{ value: 'Min Normal (21d)', fill: '#10B981', fontSize: 10 }} />
              <ReferenceLine y={35} stroke="#10B981" strokeDasharray="3 3" label={{ value: 'Max Normal (35d)', fill: '#10B981', fontSize: 10 }} />
              <Area type="monotone" dataKey="length" stroke="#FF2E92" strokeWidth={3} fillOpacity={1} fill="url(#cycleGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
