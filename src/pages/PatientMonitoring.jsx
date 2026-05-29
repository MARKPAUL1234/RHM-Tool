import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Activity, Plus, Table, RefreshCw, Heart, Thermometer, Info } from 'lucide-react';

export default function PatientMonitoring() {
  const { currentVitals, vitalsHistory, addManualVital, isOnline } = useHealth();
  
  // Form states
  const [bpmInput, setBpmInput] = useState('');
  const [spo2Input, setSpo2Input] = useState('');
  const [tempInput, setTempInput] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [bloodGlucose, setBloodGlucose] = useState('');
  const [respiratoryRate, setRespiratoryRate] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');

    try {
      await addManualVital(
        bpmInput,
        spo2Input,
        tempInput,
        bloodPressure,
        bloodGlucose,
        respiratoryRate
      );
      
      setMsg('Vital parameters logged successfully.');
      // Clear inputs
      setBpmInput('');
      setSpo2Input('');
      setTempInput('');
      setBloodPressure('');
      setBloodGlucose('');
      setRespiratoryRate('');
    } catch (err) {
      setMsg('Failed to log vitals: ' + err.message);
    } finally {
      setSubmitting(false);
      setTimeout(() => setMsg(''), 3000);
    }
  };

  // Evaluate status ranges
  const checkStatus = (type, val) => {
    if (type === 'bpm') {
      return val > 100 || val < 60 ? { text: 'Abnormal', style: 'bg-alert-crimson-bg text-alert-crimson' } : { text: 'Normal', style: 'bg-alert-emerald-bg text-alert-emerald' };
    }
    if (type === 'spo2') {
      return val < 95 ? { text: 'Critical', style: 'bg-alert-crimson-bg text-alert-crimson' } : { text: 'Optimal', style: 'bg-alert-emerald-bg text-alert-emerald' };
    }
    if (type === 'temp') {
      return val > 37.8 ? { text: 'Fever', style: 'bg-alert-amber-bg text-alert-amber' } : { text: 'Normal', style: 'bg-alert-emerald-bg text-alert-emerald' };
    }
    return { text: 'Recorded', style: 'bg-clinical-100 text-clinical-600' };
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-clinical-900">Vitals Registry & Logging</h2>
          <p className="text-xs text-clinical-500">Record diagnostic markers manually and inspect history</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* MANUAL VITAL INPUT FORM */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs h-fit">
          <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
            <div className="p-1 bg-health-50 rounded-lg text-health-600">
              <Plus size={16} />
            </div>
            <h3 className="text-sm font-bold text-clinical-900 font-display">Log Parameters Manually</h3>
          </div>

          {msg && (
            <div className="bg-health-50 border border-health-200 text-health-700 text-xs p-3 rounded-xl mb-4 font-semibold">
              {msg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Blood Pressure (syst/diast)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 120/80"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Blood Glucose (mg/dL)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 95"
                  value={bloodGlucose}
                  onChange={(e) => setBloodGlucose(e.target.value)}
                  className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Respiratory Rate (breaths/min)</label>
              <input
                type="number"
                required
                placeholder="e.g. 16"
                value={respiratoryRate}
                onChange={(e) => setRespiratoryRate(e.target.value)}
                className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
              />
            </div>

            <div className="border-t border-clinical-100 pt-4 mt-4">
              <p className="text-[10px] font-bold text-clinical-850 uppercase tracking-wider mb-2">Override IoT Telemetry (Optional)</p>
              
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">BPM</label>
                  <input
                    type="number"
                    placeholder={currentVitals.bpm}
                    value={bpmInput}
                    onChange={(e) => setBpmInput(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">SpO2 (%)</label>
                  <input
                    type="number"
                    placeholder={currentVitals.spo2}
                    value={spo2Input}
                    onChange={(e) => setSpo2Input(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder={currentVitals.temp}
                    value={tempInput}
                    onChange={(e) => setTempInput(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-health-600 hover:bg-health-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-health-600/10 flex items-center justify-center gap-1.5 cursor-pointer mt-4"
            >
              {submitting ? <RefreshCw size={14} className="animate-spin" /> : 'Log Record to DB'}
            </button>
          </form>

          {/* Sync warning block */}
          <div className="mt-4 p-3 bg-clinical-50 border border-clinical-200 rounded-xl flex gap-2">
            <Info size={14} className="text-clinical-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-clinical-500 leading-relaxed">
              {!isOnline 
                ? 'Your system is offline. This data is buffered locally and will sync once network returns.' 
                : 'Your system is online. Data is synced directly with Appwrite databases.'}
            </p>
          </div>
        </div>

        {/* TELEMETRY READOUT STREAM & HISTORICAL TABLE */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-6">
          
          {/* Live stream section */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-clinical-900 font-display">Live IoT Readout Stream</h3>
              <div className="flex items-center gap-1 text-[10px] text-alert-emerald font-bold uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-alert-emerald animate-ping" /> Live Receiving
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3 bg-clinical-900 text-white p-4 rounded-xl border border-clinical-850">
              <div className="text-center py-2 border-r border-clinical-800">
                <div className="flex items-center justify-center gap-1 text-alert-crimson mb-1">
                  <Heart size={14} className="fill-current" />
                  <span className="text-[9px] uppercase tracking-wider font-semibold">Pulse Rate</span>
                </div>
                <p className="text-2xl font-mono font-bold text-alert-crimson">{currentVitals.bpm} <span className="text-xs">BPM</span></p>
              </div>

              <div className="text-center py-2 border-r border-clinical-800">
                <div className="flex items-center justify-center gap-1 text-alert-emerald mb-1">
                  <Activity size={14} />
                  <span className="text-[9px] uppercase tracking-wider font-semibold">SpO2 Metric</span>
                </div>
                <p className="text-2xl font-mono font-bold text-alert-emerald">{currentVitals.spo2} <span className="text-xs">%</span></p>
              </div>

              <div className="text-center py-2">
                <div className="flex items-center justify-center gap-1 text-alert-amber mb-1">
                  <Thermometer size={14} />
                  <span className="text-[9px] uppercase tracking-wider font-semibold">MLX90614</span>
                </div>
                <p className="text-2xl font-mono font-bold text-alert-amber">{currentVitals.temp} <span className="text-xs">°C</span></p>
              </div>
            </div>
          </div>

          {/* Historical Table */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Table size={16} className="text-clinical-700" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">Historical Diagnostics Records</h3>
            </div>

            <div className="overflow-x-auto border border-clinical-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-clinical-50 border-b border-clinical-200 text-[10px] font-bold text-clinical-600 uppercase tracking-wider">
                    <th className="px-4 py-3">Logged Date / Time</th>
                    <th className="px-4 py-3 text-center">BPM</th>
                    <th className="px-4 py-3 text-center">SpO2</th>
                    <th className="px-4 py-3 text-center">Temp</th>
                    <th className="px-4 py-3">Blood Pressure</th>
                    <th className="px-4 py-3 text-center">Glucose</th>
                    <th className="px-4 py-3 text-center">Resp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-clinical-150 text-xs text-clinical-700">
                  {vitalsHistory.slice(0, 8).map((record) => {
                    const bpmStat = checkStatus('bpm', record.bpm);
                    const spo2Stat = checkStatus('spo2', record.spo2);
                    const tempStat = checkStatus('temp', record.temp);
                    
                    return (
                      <tr key={record.$id} className="hover:bg-clinical-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-clinical-900">
                          {new Date(record.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${bpmStat.style}`}>
                            {record.bpm}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${spo2Stat.style}`}>
                            {record.spo2}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${tempStat.style}`}>
                            {record.temp}°C
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono">{record.bloodPressure}</td>
                        <td className="px-4 py-3 text-center font-mono">{record.bloodGlucose}</td>
                        <td className="px-4 py-3 text-center font-mono">{record.respiratoryRate}</td>
                      </tr>
                    );
                  })}
                  {vitalsHistory.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-6 text-clinical-400">
                        No vitals data logs found. Please submit manual records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
