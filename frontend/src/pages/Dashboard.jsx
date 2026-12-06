import React from 'react';
import { Activity, Calendar, Droplets, Flame, Sparkles, Download, ArrowRight, UserCheck } from 'lucide-react';
import { DataCard } from '../components/DataCard';
import { RiskGauge } from '../components/RiskGauge';
import { HydrationWidget } from '../components/HydrationWidget';
import { RecommendationsCarousel } from '../components/RecommendationsCarousel';
import { CycleTracker } from '../components/CycleTracker';
import { SymptomTracker } from '../components/SymptomTracker';
import { ProgressComparison } from '../components/ProgressComparison';
import { DoctorConsultation } from '../components/DoctorConsultation';

export const Dashboard = ({
  assessment = { risk_level: 'High', confidence_percentage: 72.5, bmi: 24.9 },
  cycleLogs = [],
  prediction = { predicted_next_date: '2026-09-24', average_cycle_length: 38, regularity_score: '68%' },
  hydration = { glasses_drunk: 5, target_glasses: 8 },
  doctors = [],
  onLogCycle,
  onLogSymptom,
  onLogWater,
  onBookDoctor,
  onDownloadPDF,
  onNavigateTab,
  onTriggerBuzzer
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-metallic-border pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            Health Overview & Clinical Hub
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Real-time multi-factor PCOD screening, cycle irregularity warnings, and metabolic metrics
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('intake')}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF2E92] to-[#E6007A] text-white font-bold text-xs flex items-center gap-2 shadow-pink-glow hover:scale-105 transition-all"
          >
            <Sparkles size={16} /> New Risk Screening
          </button>
          <button
            onClick={onDownloadPDF}
            className="px-4 py-2.5 rounded-xl bg-dark-800 border border-metallic-border text-gray-200 hover:text-white font-semibold text-xs flex items-center gap-2"
          >
            <Download size={16} /> Export PDF Report
          </button>
        </div>
      </div>

      {/* Top 4 Interactive Data Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DataCard
          title="Assessed PCOD Risk"
          value={assessment?.risk_level || 'High Risk'}
          subtitle={`${assessment?.confidence_percentage || 72.5}% ML Confidence`}
          icon={Activity}
          tooltip="Calculated by Random Forest / Neural model trained on diagnostic features"
        />

        <DataCard
          title="Avg Cycle Duration"
          value={`${prediction?.average_cycle_length || 38} Days`}
          subtitle="Normal: 21–35 Days"
          trend="Flagged +3d"
          icon={Calendar}
          tooltip="Cycles exceeding 35 days indicate anovulatory periods common in PCOS"
        />

        <DataCard
          title="Daily Hydration Target"
          value={`${hydration?.glasses_drunk || 5}/8 Glasses`}
          subtitle={`${Math.round(((hydration?.glasses_drunk || 5) / 8) * 100)}% completed today`}
          icon={Droplets}
          tooltip="Recurring Web Audio buzzer reminders active every 3 hours"
        />

        <DataCard
          title="Clinical Hirsutism"
          value="Logged"
          subtitle="Score: Moderate"
          icon={Flame}
          tooltip="Excess facial/body hair growth logged in symptom diary"
        />
      </div>

      {/* Main Grid Row 1: Risk Gauge & Today's Recommendations & Hydration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RiskGauge
          riskLevel={assessment?.risk_level || 'High'}
          confidence={assessment?.confidence_percentage || 72.5}
          bmi={assessment?.bmi || 24.9}
        />

        <div className="lg:col-span-2 space-y-6">
          <RecommendationsCarousel
            recommendations={assessment?.recommendations || []}
            riskLevel={assessment?.risk_level || 'High'}
          />

          <HydrationWidget
            glassesDrunk={hydration?.glasses_drunk || 5}
            targetGlasses={8}
            onLogWater={onLogWater}
            onTriggerBuzzerAlert={onTriggerBuzzer}
          />
        </div>
      </div>

      {/* Cycle Tracker Section */}
      <CycleTracker
        cycleLogs={cycleLogs}
        prediction={prediction}
        onLogCycle={onLogCycle}
      />

      {/* Symptom Logger & Progress Over Time Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SymptomTracker onLogSymptom={onLogSymptom} />
        <ProgressComparison />
      </div>

      {/* Doctor Consultations & Health Report PDF Module */}
      <DoctorConsultation
        doctors={doctors}
        onBookSlot={onBookDoctor}
        onDownloadPDF={onDownloadPDF}
      />
    </div>
  );
};
