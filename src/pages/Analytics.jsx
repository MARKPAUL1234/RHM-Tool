import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { TrendingUp, Calendar, Info, Heart, Activity, Thermometer } from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, ReferenceLine, CartesianGrid 
} from 'recharts';

export default function Analytics() {
  const { vitalsHistory } = useHealth();
  const [selectedMetric, setSelectedMetric] = useState('bpm'); // bpm, spo2, temp
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h'); // 24h, weekly, monthly

  // Threshold specs
  const thresholds = {
    bpm: { min: 60, max: 100, label: 'BPM', name: 'Heart Rate', color: '#dc2626' },
    spo2: { min: 95, max: 100, label: '%', name: 'Blood Oxygen', color: '#10b981' },
    temp: { min: 36.0, max: 37.8, label: '°C', name: 'Body Temperature', color: '#d97706' }
  };

  // Build filter data
  const getFilteredData = () => {
    // History is seeded with 24 hours of data.
    // If weekly or monthly, we mock larger sample bounds to make it visual.
    let baseData = [...vitalsHistory].reverse(); // Oldest first for chart rendering
    
    if (selectedTimeframe === 'weekly') {
      // Map 24 records into 7 days
      return baseData.slice(-7).map((d, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (7 - i));
        return {
          ...d,
          displayDate: date.toLocaleDateString([], { weekday: 'short' }),
          bpm: d.bpm + Math.floor((Math.random() - 0.5) * 6),
          spo2: Math.min(100, d.spo2 + Math.floor(Math.random() * 2)),
          temp: parseFloat((d.temp + (Math.random() - 0.5) * 0.4).toFixed(1))
        };
      });
    }

    if (selectedTimeframe === 'monthly') {
      // Generate 30 days
      const monthlyData = [];
      for (let i = 30; i > 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        monthlyData.push({
          $id: `m_${i}`,
          displayDate: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          bpm: Math.floor(65 + Math.random() * 20),
          spo2: Math.floor(94 + Math.random() * 6),
          temp: parseFloat((36.2 + Math.random() * 1.2).toFixed(1))
        });
      }
      return monthlyData;
    }

    // Default 24 hours
    return baseData.map(d => ({
      ...d,
      displayDate: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }));
  };

  const chartData = getFilteredData();
  const spec = thresholds[selectedMetric];

  // Calculate aggregates
  const values = chartData.map(d => d[selectedMetric]);
  const maxVal = values.length > 0 ? Math.max(...values).toFixed(selectedMetric === 'temp' ? 1 : 0) : 0;
  const minVal = values.length > 0 ? Math.min(...values).toFixed(selectedMetric === 'temp' ? 1 : 0) : 0;
  const avgVal = values.length > 0 ? (values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(selectedMetric === 'temp' ? 1 : 0) : 0;

  // Custom tooltips showing clinical alerts inside chart hover
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const val = payload[0].value;
      let status = 'Normal';
      let statusStyle = 'text-alert-emerald';

      if (selectedMetric === 'bpm') {
        if (val > spec.max || val < spec.min) {
          status = val > spec.max ? 'Tachycardia Warning' : 'Bradycardia Warning';
          statusStyle = 'text-alert-crimson font-bold';
        }
      } else if (selectedMetric === 'spo2') {
        if (val < spec.min) {
          status = 'Hypoxemia Critical';
          statusStyle = 'text-alert-crimson font-bold animate-pulse';
        }
      } else if (selectedMetric === 'temp') {
        if (val > spec.max) {
          status = 'Hyperthermia (Fever)';
          statusStyle = 'text-alert-amber font-bold';
        }
      }

      return (
        <div className="bg-clinical-900 border border-clinical-850 p-3.5 rounded-xl shadow-lg text-white text-xs">
          <p className="font-semibold font-display text-clinical-300">{label}</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-lg font-mono font-extrabold">{val}</span>
            <span className="text-[10px] text-clinical-400">{spec.label}</span>
          </div>
          <p className={`text-[10px] mt-1 ${statusStyle}`}>
            Status: {status}
          </p>
          <p className="text-[9px] text-clinical-400 mt-2 border-t border-clinical-800 pt-1">
            Reference Bounds: {spec.min} - {spec.max} {spec.label}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-clinical-900">Vitals Visualization Hub</h2>
          <p className="text-xs text-clinical-500">Track longitudinal physiological sensor readouts & trends</p>
        </div>
      </div>

      {/* FILTERS TOOLBAR */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        
        {/* Metric Switches */}
        <div className="flex bg-clinical-100 p-1 rounded-xl w-fit">
          <button
            onClick={() => setSelectedMetric('bpm')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${selectedMetric === 'bpm' ? 'bg-white text-clinical-900 shadow-xs' : 'text-clinical-500 hover:text-clinical-700'}`}
          >
            <Heart size={14} className={selectedMetric === 'bpm' ? 'text-alert-crimson' : ''} />
            Heart Rate (BPM)
          </button>
          <button
            onClick={() => setSelectedMetric('spo2')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${selectedMetric === 'spo2' ? 'bg-white text-clinical-900 shadow-xs' : 'text-clinical-500 hover:text-clinical-700'}`}
          >
            <Activity size={14} className={selectedMetric === 'spo2' ? 'text-alert-emerald' : ''} />
            SpO2 Oxygen (%)
          </button>
          <button
            onClick={() => setSelectedMetric('temp')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${selectedMetric === 'temp' ? 'bg-white text-clinical-900 shadow-xs' : 'text-clinical-500 hover:text-clinical-700'}`}
          >
            <Thermometer size={14} className={selectedMetric === 'temp' ? 'text-alert-amber' : ''} />
            Temperature (°C)
          </button>
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-clinical-500" />
          <div className="flex bg-clinical-100 p-1 rounded-xl">
            {['24h', 'weekly', 'monthly'].map((tf) => (
              <button
                key={tf}
                onClick={() => setSelectedTimeframe(tf)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase cursor-pointer transition-all ${selectedTimeframe === tf ? 'bg-white text-clinical-900 shadow-xs' : 'text-clinical-500 hover:text-clinical-700'}`}
              >
                {tf === '24h' ? '24 Hours' : tf === 'weekly' ? 'Weekly' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* METRIC PERFORMANCE METRICS CARD & CHART */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Aggregates Dashboard */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-clinical-500 uppercase tracking-wider">Timeframe Statistics</h3>
            
            <div className="space-y-3.5">
              <div className="bg-clinical-50 border border-clinical-200 p-3 rounded-xl">
                <p className="text-[10px] font-semibold text-clinical-500">Maximum Recorded</p>
                <p className="text-xl font-display font-extrabold text-clinical-900 mt-0.5">
                  {maxVal} <span className="text-xs font-medium text-clinical-500">{spec.label}</span>
                </p>
              </div>

              <div className="bg-clinical-50 border border-clinical-200 p-3 rounded-xl">
                <p className="text-[10px] font-semibold text-clinical-500">Average Baseline</p>
                <p className="text-xl font-display font-extrabold text-clinical-900 mt-0.5">
                  {avgVal} <span className="text-xs font-medium text-clinical-500">{spec.label}</span>
                </p>
              </div>

              <div className="bg-clinical-50 border border-clinical-200 p-3 rounded-xl">
                <p className="text-[10px] font-semibold text-clinical-500">Minimum Recorded</p>
                <p className="text-xl font-display font-extrabold text-clinical-900 mt-0.5">
                  {minVal} <span className="text-xs font-medium text-clinical-500">{spec.label}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-health-50/50 border border-health-200 text-health-700 text-xs rounded-xl flex gap-2">
            <Info size={16} className="shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed">
              These charts pull from synced local database configurations. Check settings to force full cloud backups.
            </p>
          </div>
        </div>

        {/* Dynamic Area Chart Area */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs lg:col-span-3">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-clinical-100">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-health-600" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">{spec.name} Trends View</h3>
            </div>
            <p className="text-[10px] text-clinical-400 font-medium">
              Reference limits: {spec.min} - {spec.max} {spec.label}
            </p>
          </div>

          {/* AreaChart */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={spec.color} stopOpacity={0.2}/>
                    <stop offset="95%" stopColor={spec.color} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-clinical-200)" />
                <XAxis dataKey="displayDate" tick={{ fontSize: 9 }} stroke="var(--color-clinical-500)" />
                <YAxis 
                  domain={[
                    selectedMetric === 'spo2' ? 85 : selectedMetric === 'temp' ? 34 : 40,
                    selectedMetric === 'spo2' ? 100 : selectedMetric === 'temp' ? 42 : 140
                  ]}
                  tick={{ fontSize: 9 }}
                  stroke="var(--color-clinical-500)"
                />
                <Tooltip content={<CustomTooltip />} />
                
                {/* Horizontal reference boundaries */}
                <ReferenceLine y={spec.min} stroke="var(--color-clinical-400)" strokeDasharray="4 4" />
                {selectedMetric !== 'spo2' && (
                  <ReferenceLine y={spec.max} stroke="var(--color-clinical-400)" strokeDasharray="4 4" />
                )}

                <Area 
                  type="monotone" 
                  dataKey={selectedMetric} 
                  stroke={spec.color} 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorMetric)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Reference guidelines summary */}
          <div className="mt-4 border-t border-clinical-150 pt-3 text-[10px] text-clinical-500 flex flex-wrap gap-4 items-center justify-center">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: spec.color }} />
              <span>{spec.name} Curve</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-px w-6 border-t-2 border-dashed border-clinical-400" />
              <span>Physiological Safety Limits</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
