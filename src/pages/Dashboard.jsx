import React, { useState, useEffect } from 'react';
import { useHealth } from '../context/HealthContext';
import { Link } from 'react-router-dom';
import { 
  Heart, Activity, Thermometer, ShieldAlert, Cpu, 
  Database, RefreshCw, AlertTriangle, ArrowRight,
  TrendingUp, CheckCircle, Radio, Settings, Droplets, Gauge, Wifi, Clock
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, YAxis, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const { 
    currentVitals, ecgWaveform, devices, isOnline, 
    offlineSyncQueue, syncOfflineData, user, vitalsHistory,
    setSettings, settings, addSystemLog
  } = useHealth();

  const [syncing, setSyncing] = useState(false);
  const [activeSimulation, setActiveSimulation] = useState('normal');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Dynamic ticking clock for UI header & logs
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    await syncOfflineData();
    setTimeout(() => setSyncing(false), 800);
  };

  // Simulates clinical thresholds directly from the dashboard
  const handleTriggerSim = (mode) => {
    setActiveSimulation(mode);
    
    let bpmVal = 74;
    let spo2Val = 98;
    let tempVal = 36.6;
    let logMsg = '';

    if (mode === 'tachycardia') {
      bpmVal = 114;
      logMsg = 'Simulating Cardiac Tachycardia. Spiking Heart Rate to 114 BPM.';
    } else if (mode === 'hypoxia') {
      spo2Val = 91; // Dropped to trigger alert
      logMsg = 'Simulating Hypoxemia. Dropping Blood Oxygen (SpO2) to 91%.';
    } else if (mode === 'fever') {
      tempVal = 38.6;
      logMsg = 'Simulating Hyperthermia. Spiking Core Temperature to 38.6°C.';
    } else {
      logMsg = 'Simulating Normal Baseline telemetry. All parameters set to physiological norms.';
    }

    addSystemLog('device', logMsg, 'in_progress');

    // Force context thresholds so logic triggers correctly
    setSettings(prev => ({
      ...prev,
      bpmUpperLimit: 100,
      spo2LowerLimit: 95,
      tempUpperLimit: 38.0
    }));

    // Update vitals values immediately in real-time display
    currentVitals.bpm = bpmVal;
    currentVitals.spo2 = spo2Val;
    currentVitals.temp = tempVal;
  };

  // Determine current threshold styles and diagnosis
  const getBpmMeta = () => {
    const val = currentVitals.bpm;
    if (val > settings.bpmUpperLimit) {
      return { color: 'text-alert-crimson', bg: 'bg-alert-crimson-bg', border: 'border-alert-crimson/25', status: 'Tachycardia Spike', isAlert: true };
    }
    if (val < settings.bpmLowerLimit) {
      return { color: 'text-alert-amber', bg: 'bg-alert-amber-bg', border: 'border-alert-amber/25', status: 'Bradycardia Dip', isAlert: true };
    }
    return { color: 'text-alert-emerald', bg: 'bg-alert-emerald-bg', border: 'border-alert-emerald/20', status: 'Normal', isAlert: false };
  };

  const getSpo2Meta = () => {
    const val = currentVitals.spo2;
    if (val < settings.spo2LowerLimit) {
      return { color: 'text-alert-crimson', bg: 'bg-alert-crimson-bg', border: 'border-alert-crimson/25', status: 'Hypoxia Warning', isAlert: true };
    }
    return { color: 'text-alert-emerald', bg: 'bg-alert-emerald-bg', border: 'border-alert-emerald/20', status: 'Optimal', isAlert: false };
  };

  const getTempMeta = () => {
    const val = currentVitals.temp;
    if (val > settings.tempUpperLimit) {
      return { color: 'text-alert-crimson', bg: 'bg-alert-crimson-bg', border: 'border-alert-crimson/25', status: 'Fever Spike', isAlert: true };
    }
    return { color: 'text-alert-emerald', bg: 'bg-alert-emerald-bg', border: 'border-alert-emerald/20', status: 'Optimal', isAlert: false };
  };

  const bpmMeta = getBpmMeta();
  const spo2Meta = getSpo2Meta();
  const tempMeta = getTempMeta();

  // Fallbacks for BP & Glucose from history
  const latestVital = vitalsHistory && vitalsHistory.length > 0 ? vitalsHistory[0] : null;
  const currentBP = latestVital?.bloodPressure || '120/80';
  const currentGlucose = latestVital?.bloodGlucose 
    ? (latestVital.bloodGlucose > 30 ? (latestVital.bloodGlucose / 18).toFixed(1) : latestVital.bloodGlucose) 
    : '5.4';

  // Format relative transaction times based on clock
  const formatRelativeTime = (minutesOffset) => {
    const date = new Date(currentTime.getTime() - minutesOffset * 60 * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Determine if SpO2 drops or a hypoxia alert is active
  const isHypoxiaActive = currentVitals.spo2 < settings.spo2LowerLimit || activeSimulation === 'hypoxia';

  return (
    <div className="space-y-6">
      
      {/* 1. TOP HEADER PANEL */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-display font-extrabold text-clinical-900 tracking-tight">RHM Core Gateway</h1>
          <p className="text-xs text-clinical-500 mt-1 flex items-center gap-1.5 font-medium">
            <span>Patient Portal</span>
            <span className="text-clinical-300">•</span>
            <span>Monitoring Node ID:</span>
            <span className="bg-clinical-100 text-clinical-700 font-mono font-bold px-2 py-0.5 rounded text-[10px]">
              ESP32-NODE-UG4
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* IoT Device Connected status */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-alert-emerald-bg border border-alert-emerald/20 text-alert-emerald rounded-full text-xs font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-alert-emerald animate-pulse" />
            <span>IoT Device Connected</span>
          </div>

          {/* Appwrite Cloud Online/Offline status */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
            isOnline 
              ? 'bg-health-50 border-health-200 text-health-700' 
              : 'bg-alert-amber-bg border-alert-amber/30 text-alert-amber'
          }`}>
            <span>🌐 Appwrite Cloud ({isOnline ? 'Online' : 'Offline'})</span>
          </div>

          {/* Sync Button */}
          <button
            onClick={handleSync}
            disabled={syncing}
            className="flex items-center gap-1.5 bg-clinical-900 hover:bg-clinical-800 text-white disabled:bg-clinical-700 font-semibold px-4 py-2 rounded-xl text-xs transition-colors cursor-pointer"
          >
            <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
            <span>Sync Now</span>
          </button>

          {/* Clock */}
          <div className="font-mono text-xs font-bold text-clinical-500 bg-clinical-100 px-3 py-2 rounded-xl">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>

      {/* 2. DEVELOPER SIMULATOR TOOLBAR */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-4 shadow-xs">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-clinical-100">
          <Settings size={15} className="text-health-600 animate-spin" style={{ animationDuration: '6s' }} />
          <p className="text-xs font-bold text-clinical-900 font-display">Clinical Thresholds Simulator (Developer Control Panel)</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { id: 'normal', label: 'Normal Rhythm', desc: '74 BPM • 98% SpO2 • 36.6°C', color: 'border-clinical-200 text-clinical-700 bg-clinical-50 hover:bg-clinical-100' },
            { id: 'tachycardia', label: 'Tachycardia Spike', desc: 'Force HR > 100 BPM', color: 'border-alert-crimson/20 text-alert-crimson bg-alert-crimson-bg hover:bg-alert-crimson/5' },
            { id: 'hypoxia', label: 'Oxygen Hypoxia', desc: 'Force SpO2 < 95%', color: 'border-alert-crimson/20 text-alert-crimson bg-alert-crimson-bg hover:bg-alert-crimson/5' },
            { id: 'fever', label: 'Hyperthermia Fever', desc: 'Force Temp > 38.0°C', color: 'border-alert-amber/20 text-alert-amber bg-alert-amber-bg hover:bg-alert-amber/5' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => handleTriggerSim(opt.id)}
              className={`p-2.5 border text-left rounded-xl transition-all cursor-pointer select-none
                ${activeSimulation === opt.id 
                  ? 'border-health-600 ring-2 ring-health-500/20 bg-health-50/50 font-bold' 
                  : opt.color
                }
              `}
            >
              <p className="text-xs font-bold">{opt.label}</p>
              <p className="text-[9px] text-clinical-500 mt-0.5">{opt.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* 3. CRITICAL ALERT BANNER (Triggered on SpO2 drop/Hypoxia mode) */}
      {isHypoxiaActive && (
        <div className="bg-alert-crimson-bg border border-alert-crimson/20 rounded-2xl p-4 flex gap-3 shadow-xs animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="p-2 bg-alert-crimson/10 text-alert-crimson rounded-xl shrink-0 h-10 w-10 flex items-center justify-center">
            <ShieldAlert size={20} className="animate-bounce" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#9f1239] font-display">Critical Threshold Alert Triggered</h4>
            <p className="text-xs text-[#be123c] mt-1 leading-relaxed">
              Detected SpO2 drop below baseline limits. Real-time logging metrics have buffered locally and transmitted emergency push hooks.
            </p>
          </div>
        </div>
      )}

      {/* 4. VITALS SUMMARY GRID (5 Columns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Heart Rate */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-health-300 transition-all">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-clinical-400 tracking-wider uppercase">Heart Rate</span>
            <div className={`p-2 rounded-xl ${bpmMeta.bg} ${bpmMeta.color}`}>
              <Heart size={16} className={`fill-current ${bpmMeta.isAlert ? 'animate-pulse' : ''}`} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-display text-clinical-900">{currentVitals.bpm}</span>
              <span className="text-xs font-semibold text-clinical-450">BPM</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-clinical-100 flex items-center justify-between text-[10px]">
            <span className="text-clinical-400">Sensor: <span className="font-mono font-bold text-clinical-700">MAX30100</span></span>
            <span className={`font-bold ${bpmMeta.color}`}>{bpmMeta.status}</span>
          </div>
        </div>

        {/* Blood Oxygen */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-health-300 transition-all">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-clinical-400 tracking-wider uppercase">Blood Oxygen</span>
            <div className={`p-2 rounded-xl ${spo2Meta.bg} ${spo2Meta.color}`}>
              <Activity size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-display text-clinical-900">{currentVitals.spo2}%</span>
              <span className="text-xs font-semibold text-clinical-450">SpO₂</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-clinical-100 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  spo2Meta.isAlert ? 'bg-alert-crimson' : 'bg-health-500'
                }`}
                style={{ width: `${currentVitals.spo2}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-clinical-100 flex items-center justify-between text-[10px]">
            <span className="text-clinical-400">SpO2 Status</span>
            <span className={`font-bold ${spo2Meta.color}`}>{spo2Meta.status}</span>
          </div>
        </div>

        {/* Body Temperature */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-health-300 transition-all">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-clinical-400 tracking-wider uppercase">Body Temp</span>
            <div className={`p-2 rounded-xl ${tempMeta.bg} ${tempMeta.color}`}>
              <Thermometer size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-display text-clinical-900">{currentVitals.temp}</span>
              <span className="text-xs font-semibold text-clinical-450">°C</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-clinical-100 flex items-center justify-between text-[10px]">
            <span className="text-clinical-400">Sensor: <span className="font-mono font-bold text-clinical-700">MLX90614</span></span>
            <span className={`font-bold ${tempMeta.color}`}>{tempMeta.status}</span>
          </div>
        </div>

        {/* Blood Pressure */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-health-300 transition-all">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-clinical-400 tracking-wider uppercase">Blood Pressure</span>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
              <Gauge size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-display text-clinical-900">{currentBP}</span>
              <span className="text-xs font-semibold text-clinical-450">mmHg</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-clinical-100 flex items-center justify-between text-[10px]">
            <span className="text-clinical-400">Manual Ingestion</span>
            <span className="font-bold text-alert-emerald">Normal</span>
          </div>
        </div>

        {/* Blood Glucose */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-4 flex flex-col justify-between hover:shadow-md hover:border-health-300 transition-all">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-clinical-400 tracking-wider uppercase">Blood Glucose</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-700">
              <Droplets size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-display text-clinical-900">{currentGlucose}</span>
              <span className="text-xs font-semibold text-clinical-450">mmol/L</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-clinical-100 flex items-center justify-between text-[10px]">
            <span className="text-clinical-400">Fasting Level</span>
            <span className="font-bold text-alert-emerald">Healthy</span>
          </div>
        </div>

      </div>

      {/* 5. ECG OSCILLOSCOPE AND TRANSACTION REGISTER (2-COLUMN GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Real-time ECG Lead Visualizer (2/3 width) */}
        <div className="bg-white border border-clinical-200 rounded-2xl shadow-xs overflow-hidden lg:col-span-2 flex flex-col justify-between">
          <div className="p-5 border-b border-clinical-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
            <div>
              <h3 className="text-sm font-extrabold text-clinical-900 font-display">Real-time ECG Lead Visualizer</h3>
              <p className="text-[11px] text-clinical-500 mt-0.5">Continuous hardware telemetry streaming from analog AD8232 bio-sensor.</p>
            </div>
            
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-alert-crimson-bg border border-alert-crimson/15 text-alert-crimson rounded-md text-[10px] font-bold tracking-wider shrink-0 w-fit">
              <span className="h-2 w-2 rounded-full bg-alert-crimson animate-ping" />
              <span>LIVE FEED</span>
            </div>
          </div>
          
          {/* Dark ECG oscilloscope display */}
          <div className="p-4 bg-clinical-900">
            <div className="w-full h-64 bg-[#0f172a] rounded-xl border border-clinical-800 p-2 relative overflow-hidden flex flex-col justify-between">
              
              {/* Overlay grid lines */}
              <div 
                className="absolute inset-0 opacity-10 pointer-events-none" 
                style={{
                  backgroundImage: 'linear-gradient(to right, #10b981 1px, transparent 1px), linear-gradient(to bottom, #10b981 1px, transparent 1px)',
                  backgroundSize: '30px 30px'
                }}
              />
              
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ecgWaveform} margin={{ top: 15, right: 5, left: -25, bottom: 5 }}>
                  <YAxis domain={[-0.4, 1.4]} hide={true} />
                  <Line 
                    type="monotone" 
                    dataKey="ecg" 
                    stroke="#10b981" 
                    strokeWidth={2.5} 
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-4 border-t border-clinical-200 flex items-center justify-between text-[11px] text-clinical-500 bg-clinical-50 font-mono">
            <span>Filter frequency: 60Hz Notch</span>
            <span>MAC: DD:EE:FF:44:55:66</span>
          </div>
        </div>

        {/* Local Transaction Register (1/3 width) */}
        <div className="bg-white border border-clinical-200 rounded-2xl shadow-xs overflow-hidden flex flex-col justify-between">
          <div className="p-5 border-b border-clinical-200 bg-white">
            <h3 className="text-sm font-extrabold text-clinical-900 font-display">Local Transaction Register</h3>
            <p className="text-[11px] text-clinical-500 mt-0.5">Appwrite framework transaction queue cache.</p>
          </div>

          {/* Transaction Logs Container */}
          <div className="p-5 space-y-3.5 flex-1 overflow-y-auto max-h-[300px]">
            
            {/* Biomedical Micro-Array Sync (Checkmark) */}
            <div className="bg-clinical-50 border border-clinical-150 rounded-xl p-3.5 flex items-start justify-between gap-3 hover:border-health-300 transition-colors">
              <div className="flex gap-2.5">
                <div className="p-1.5 bg-alert-emerald-bg text-alert-emerald rounded-lg shrink-0 mt-0.5">
                  <CheckCircle size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-clinical-800">Biomedical Micro-Array Sync</p>
                  <p className="text-[10px] text-clinical-500 font-mono mt-1 tracking-tight">
                    BPM: {currentVitals.bpm} • SpO2: {currentVitals.spo2}% • Temp: {currentVitals.temp}°C
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-bold text-clinical-400 font-mono mt-0.5">{formatRelativeTime(5)}</span>
            </div>

            {/* Manual Parameter Log Patch (Checkmark) */}
            <div className="bg-clinical-50 border border-clinical-150 rounded-xl p-3.5 flex items-start justify-between gap-3 hover:border-health-300 transition-colors">
              <div className="flex gap-2.5">
                <div className="p-1.5 bg-alert-emerald-bg text-alert-emerald rounded-lg shrink-0 mt-0.5">
                  <CheckCircle size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold text-clinical-800">Manual Parameter Log Patch</p>
                  <p className="text-[10px] text-clinical-500 font-mono mt-1 tracking-tight">
                    Glucose: {currentGlucose} • BP: {currentBP}
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-bold text-clinical-400 font-mono mt-0.5">{formatRelativeTime(27)}</span>
            </div>

            {/* Appwrite Document Queued (Clock) */}
            <div className={`border rounded-xl p-3.5 flex items-start justify-between gap-3 transition-colors ${
              offlineSyncQueue.length > 0 
                ? 'bg-alert-amber-bg border-alert-amber/30 hover:border-alert-amber' 
                : 'bg-clinical-50 border-clinical-150 hover:border-clinical-300'
            }`}>
              <div className="flex gap-2.5">
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                  offlineSyncQueue.length > 0 ? 'bg-alert-amber/15 text-alert-amber' : 'bg-clinical-200 text-clinical-500'
                }`}>
                  <Clock size={15} className={offlineSyncQueue.length > 0 ? 'animate-pulse' : ''} />
                </div>
                <div>
                  <p className="text-xs font-bold text-clinical-800">
                    {offlineSyncQueue.length > 0 ? '⏱ Appwrite Document Queued' : 'Appwrite Sync Complete'}
                  </p>
                  <p className="text-[10px] text-clinical-500 mt-1">
                    {offlineSyncQueue.length > 0 
                      ? `${offlineSyncQueue.length} payload caches waiting in offline queue` 
                      : 'Local sync running offline cache'
                    }
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-bold text-clinical-400 font-mono mt-0.5">{formatRelativeTime(54)}</span>
            </div>

          </div>

          {/* Footer of register */}
          <div className="p-4 border-t border-clinical-200 flex items-center justify-between text-xs text-clinical-600 bg-clinical-50">
            <span className="font-semibold font-display">Patient Profile: {user?.name || 'M. Mark Paul'}</span>
            <span className="bg-white border border-clinical-300 font-mono px-2 py-0.5 rounded text-[10px] font-bold text-clinical-500">
              v1.0.4-stable
            </span>
          </div>
        </div>

      </div>

      {/* 6. SYSTEM STATUS AND EMERGENCY PANEL SHORTCUTS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Connected devices */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs md:col-span-2">
          <div className="flex justify-between items-center mb-4 border-b border-clinical-100 pb-3">
            <h3 className="text-sm font-bold text-clinical-900 font-display">IoT Device Directory</h3>
            <Link to="/admin" className="text-xs text-health-600 hover:text-health-700 hover:underline flex items-center gap-0.5 font-bold">
              Node Hub Controller <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {devices.map(dev => (
              <div key={dev.$id} className="bg-clinical-50 border border-clinical-150 rounded-xl p-3.5 flex items-center gap-3">
                <div className="p-2.5 bg-white border border-clinical-200 rounded-lg text-clinical-700">
                  <Cpu size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-clinical-900 truncate">{dev.deviceName}</p>
                  <p className="text-[9px] text-clinical-450 font-mono tracking-tight mt-0.5">{dev.macAddress}</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-0.5 text-[9px] font-bold text-alert-emerald bg-alert-emerald-bg px-2 py-0.5 rounded-md border border-alert-emerald/20">
                  <Wifi size={10} /> Linked
                </span>
              </div>
            ))}
            {devices.length === 0 && (
              <p className="col-span-2 text-center py-6 text-xs text-clinical-450">No paired IoT devices found.</p>
            )}
          </div>
        </div>

        {/* Dispatch shortcut */}
        <div className="bg-alert-crimson-bg border border-alert-crimson/15 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-alert-crimson mb-2">
              <ShieldAlert size={20} className="animate-pulse" />
              <h3 className="text-sm font-bold font-display">Immediate Assistance</h3>
            </div>
            <p className="text-xs text-clinical-750 leading-relaxed font-medium">
              If the patient experiences severe symptoms or a sudden drop in oxygen, trigger dispatch responders. Real-time telemetry coordinates will sync instantly.
            </p>
          </div>

          <Link 
            to="/services/emergency"
            className="w-full py-2.5 bg-alert-crimson hover:bg-alert-crimson/95 text-white rounded-xl text-xs font-bold text-center transition-all block mt-4 shadow-md shadow-alert-crimson/15 hover:shadow-lg"
          >
            Launch Emergency Dispatch
          </Link>
        </div>

      </div>

    </div>
  );
}
