import React from 'react';
import { useHealth } from '../context/HealthContext';
import AlertBanner from '../components/AlertBanner';
import { Link } from 'react-router-dom';
import { 
  Heart, Activity, Thermometer, ShieldAlert, Cpu, 
  Database, RefreshCw, AlertTriangle, ArrowRight, UserCheck 
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, YAxis } from 'recharts';

export default function Dashboard() {
  const { 
    currentVitals, ecgWaveform, devices, isOnline, 
    offlineSyncQueue, syncOfflineData, user 
  } = useHealth();

  const [syncing, setSyncing] = React.useState(false);

  const handleSync = async () => {
    setSyncing(true);
    await syncOfflineData();
    setTimeout(() => setSyncing(false), 800);
  };

  // Check clinical threshold colors
  const bpmColor = currentVitals.bpm > 100 || currentVitals.bpm < 60 ? 'text-alert-crimson' : 'text-health-600';
  const spo2Color = currentVitals.spo2 < 95 ? 'text-alert-crimson' : 'text-alert-emerald';
  const tempColor = currentVitals.temp > 37.8 ? 'text-alert-amber' : 'text-health-600';

  return (
    <div className="space-y-6">
      {/* Dynamic Health Alerts */}
      <AlertBanner />

      {/* TOP SUMMARY BANNER */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-health-50 flex items-center justify-center text-health-600 shrink-0">
            <UserCheck size={24} />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-clinical-900">
              Welcome back, {user?.name || 'Patient'}
            </h2>
            <p className="text-xs text-clinical-500 mt-0.5">
              Onboarded patient profile • Age: {user?.profile?.age || 28} • Blood Group: {user?.profile?.bloodGroup || 'O+'} • Diagnosed: {user?.profile?.conditions?.join(', ') || 'None'}
            </p>
          </div>
        </div>

        {/* Sync Mode Console Card */}
        <div className="flex items-center gap-3 bg-clinical-50 border border-clinical-200 px-4 py-3 rounded-xl">
          <div className="text-right">
            <p className="text-[10px] text-clinical-500 uppercase tracking-wider font-semibold">Synchronization Mode</p>
            <p className="text-xs font-bold text-clinical-900 mt-0.5">
              {isOnline ? 'Direct Cloud sync active' : 'Offline local SQLite mode'}
            </p>
          </div>
          <div className="h-8 w-px bg-clinical-200" />
          <button 
            onClick={handleSync}
            disabled={syncing || offlineSyncQueue.length === 0}
            className="p-2 bg-white hover:bg-clinical-100 disabled:opacity-50 text-clinical-700 rounded-lg border border-clinical-200 transition-all cursor-pointer"
            title="Manual Database Synchronization"
          >
            <RefreshCw size={14} className={syncing ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* VITALS QUICK-VIEW SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Heart Rate Card */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 hover:border-health-300 transition-all shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-health-50/50 rounded-full blur-xl translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-xs font-semibold text-clinical-500 uppercase tracking-wider">Heart Rate</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className={`text-4xl font-display font-extrabold tracking-tight transition-colors ${bpmColor}`}>
                  {currentVitals.bpm}
                </span>
                <span className="text-xs font-medium text-clinical-400">BPM</span>
              </div>
            </div>
            <div className={`p-2 bg-health-50 rounded-xl ${bpmColor} shrink-0 animate-sensor`}>
              <Heart size={20} className="fill-current" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-clinical-400 font-medium">
            <Cpu size={12} />
            <span>Telemetry MAX30100 Board • Live feeds</span>
          </div>
        </div>

        {/* SpO2 Card */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 hover:border-health-300 transition-all shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-alert-emerald/5 rounded-full blur-xl translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-xs font-semibold text-clinical-500 uppercase tracking-wider">Blood Oxygen</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className={`text-4xl font-display font-extrabold tracking-tight transition-colors ${spo2Color}`}>
                  {currentVitals.spo2}
                </span>
                <span className="text-xs font-medium text-clinical-400">%</span>
              </div>
            </div>
            <div className="p-2 bg-alert-emerald-bg rounded-xl text-alert-emerald shrink-0">
              <Activity size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-clinical-400 font-medium">
            <Cpu size={12} />
            <span>Telemetry MAX30100 Board • {currentVitals.spo2 < 95 ? 'Hypoxemia warning' : 'Normal range'}</span>
          </div>
        </div>

        {/* Temperature Card */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 hover:border-health-300 transition-all shadow-xs relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-alert-amber/5 rounded-full blur-xl translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-start relative">
            <div>
              <p className="text-xs font-semibold text-clinical-500 uppercase tracking-wider">Body Temperature</p>
              <div className="flex items-baseline gap-1 mt-2">
                <span className={`text-4xl font-display font-extrabold tracking-tight transition-colors ${tempColor}`}>
                  {currentVitals.temp}
                </span>
                <span className="text-xs font-medium text-clinical-400">°C</span>
              </div>
            </div>
            <div className="p-2 bg-alert-amber-bg rounded-xl text-alert-amber shrink-0">
              <Thermometer size={20} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-clinical-400 font-medium">
            <Cpu size={12} />
            <span>Infrared MLX90614 Board • Calibrated</span>
          </div>
        </div>
      </div>

      {/* CLINICAL ECG WAVE OSCILLOSCOPE */}
      <div className="bg-white border border-clinical-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-clinical-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-clinical-900 text-alert-emerald rounded-lg animate-pulse">
              <Activity size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">AD8232 ECG Telemetry ECG Baseline</h3>
              <p className="text-[10px] text-clinical-500">Live electrocardiogram scrolling baseline feed (simulated analog)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-alert-emerald animate-ping" />
            <span className="text-[10px] font-bold text-alert-emerald uppercase tracking-wider">Node Active</span>
          </div>
        </div>
        
        {/* Graph display simulating screen */}
        <div className="p-6 bg-clinical-900 flex items-center justify-center">
          <div className="w-full h-44 bg-clinical-950 rounded-xl border border-clinical-850 p-2 relative overflow-hidden">
            {/* Grid background styling */}
            <div 
              className="absolute inset-0 opacity-10" 
              style={{
                backgroundImage: 'linear-gradient(to right, #10b981 1px, transparent 1px), linear-gradient(to bottom, #10b981 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />
            
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={ecgWaveform} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                <YAxis domain={[-0.5, 1.5]} hide={true} />
                <Line 
                  type="monotone" 
                  dataKey="ecg" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* HARDWARE PAIRING & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Paired IoT Boards */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs lg:col-span-2">
          <div className="flex justify-between items-center mb-4 border-b border-clinical-100 pb-3">
            <h3 className="text-sm font-bold text-clinical-900 font-display">Connected Hardware Hub</h3>
            <Link to="/admin" className="text-xs text-health-600 hover:text-health-700 hover:underline flex items-center gap-1">
              Configure Node Hub <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {devices.map((dev) => (
              <div key={dev.$id} className="bg-clinical-50 border border-clinical-200 rounded-xl p-3.5 flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg text-clinical-700 border border-clinical-200 shrink-0">
                  <Cpu size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-clinical-900 truncate">{dev.deviceName}</p>
                  <p className="text-[10px] text-clinical-400 font-mono tracking-tight mt-0.5">{dev.macAddress}</p>
                </div>
                <div className="ml-auto shrink-0 flex items-center gap-1 text-[9px] font-bold text-alert-emerald bg-alert-emerald-bg px-1.5 py-0.5 rounded-md">
                  <span className="h-1 w-1 rounded-full bg-alert-emerald" /> Linked
                </div>
              </div>
            ))}
            {devices.length === 0 && (
              <div className="col-span-2 text-center py-6 text-xs text-clinical-400">
                No active IoT hardware paired. Visit the admin console to link boards.
              </div>
            )}
          </div>
        </div>

        {/* Emergency Dispatch Shortcut Panel */}
        <div className="bg-alert-crimson-bg border border-alert-crimson/15 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-alert-crimson mb-2">
              <ShieldAlert size={20} />
              <h3 className="text-sm font-bold font-display">Urgent Assistance Panel</h3>
            </div>
            <p className="text-xs text-clinical-700 leading-relaxed">
              If you or a household patient is in medical danger, activate the dispatch form immediately to send biometrics and coordinates to responders.
            </p>
          </div>

          <Link 
            to="/services/emergency"
            className="w-full py-2.5 bg-alert-crimson hover:bg-alert-crimson/90 text-white rounded-xl text-xs font-bold text-center transition-all shadow-md shadow-alert-crimson/10 block mt-4"
          >
            Open Emergency Dispatcher
          </Link>
        </div>
      </div>
    </div>
  );
}
