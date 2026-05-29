import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { 
  Bell, ShieldAlert, Apple, Flame, Clock, 
  Trash2, Archive, CheckCircle, Info 
} from 'lucide-react';

export default function Notifications() {
  const { 
    notifications, clearNotification, clearAllNotifications, 
    settings, setSettings 
  } = useHealth();
  
  // Seeded archived notification items for demo history
  const [clearedLogs, setClearedLogs] = useState([
    { id: 'c_1', category: 'fitness', message: 'Activity Goal Met: 10,000 steps logged yesterday.', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { id: 'c_2', category: 'nutrition', message: 'Calorie Threshold Alert: Daily target of 2000 kcal met.', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'c_3', category: 'critical', message: 'Tachycardia Alert: BPM spiked to 105 during deep sleep.', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() }
  ]);

  // Form DND states
  const [dndEnabled, setDndEnabled] = useState(settings.dndEnabled);
  const [dndStart, setDndStart] = useState(settings.dndStart);
  const [dndEnd, setDndEnd] = useState(settings.dndEnd);
  
  const [saveMsg, setSaveMsg] = useState('');

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettings(prev => ({
      ...prev,
      dndEnabled,
      dndStart,
      dndEnd
    }));
    setSaveMsg('Preferences updated.');
    setTimeout(() => setSaveMsg(''), 2000);
  };

  const handleClearAlert = (alert) => {
    // Add to cleared logs
    setClearedLogs(prev => [
      { id: alert.$id, category: alert.category, message: alert.message, timestamp: alert.timestamp },
      ...prev
    ]);
    clearNotification(alert.$id);
  };

  const handleClearAll = () => {
    // Add all current to cleared logs
    const newCleared = notifications.map(n => ({ id: n.$id, category: n.category, message: n.message, timestamp: n.timestamp }));
    setClearedLogs(prev => [...newCleared, ...prev]);
    clearAllNotifications();
  };

  const getCategoryMeta = (category) => {
    switch (category) {
      case 'critical':
        return {
          icon: ShieldAlert,
          title: 'Critical Patient Alert',
          containerClass: 'bg-alert-crimson-bg border-alert-crimson/20 text-alert-crimson',
          badgeClass: 'bg-alert-crimson text-white'
        };
      case 'nutrition':
        return {
          icon: Apple,
          title: 'Nutrition Hub Tip',
          containerClass: 'bg-alert-emerald-bg border-alert-emerald/20 text-alert-emerald',
          badgeClass: 'bg-alert-emerald text-white'
        };
      case 'fitness':
      default:
        return {
          icon: Flame,
          title: 'Fitness Tracker Update',
          containerClass: 'bg-health-50 border-health-200 text-health-700',
          badgeClass: 'bg-health-600 text-white'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-clinical-900">Notification Center</h2>
          <p className="text-xs text-clinical-500">Configure alert scheduling parameters and view message feeds</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-clinical-100 hover:bg-clinical-200 text-clinical-700 text-xs font-semibold rounded-xl transition-all cursor-pointer border border-clinical-200"
          >
            <Trash2 size={13} />
            <span>Archive All Active</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ACTIVE ALERTS FEED STREAM */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 mb-2 pb-3 border-b border-clinical-100">
            <Bell size={16} className="text-health-600" />
            <h3 className="text-sm font-bold text-clinical-900 font-display">Active Alarm Stream</h3>
          </div>

          <div className="space-y-3">
            {notifications.map((n) => {
              const meta = getCategoryMeta(n.category);
              const Icon = meta.icon;
              return (
                <div 
                  key={n.$id} 
                  className={`border p-4 rounded-xl flex items-start justify-between gap-3 shadow-2xs transition-all ${meta.containerClass}`}
                >
                  <div className="flex gap-3">
                    <div className="p-1.5 bg-white rounded-lg shrink-0 border border-current/10">
                      <Icon size={16} />
                    </div>
                    <div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${meta.badgeClass}`}>
                        {meta.title}
                      </span>
                      <p className="text-xs text-clinical-850 mt-2 font-medium leading-relaxed">{n.message}</p>
                      <span className="text-[9px] text-clinical-400 mt-1 block">
                        {new Date(n.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleClearAlert(n)}
                    className="p-1 bg-white/50 hover:bg-white hover:shadow-xs rounded-md text-clinical-500 hover:text-clinical-800 transition-all cursor-pointer border border-clinical-150"
                    title="Archive Alert"
                  >
                    <Archive size={13} />
                  </button>
                </div>
              );
            })}
            
            {notifications.length === 0 && (
              <div className="text-center py-12">
                <CheckCircle size={32} className="text-alert-emerald mx-auto mb-3 animate-pulse" />
                <p className="text-xs font-semibold text-clinical-800">Clear Feed Status</p>
                <p className="text-[10px] text-clinical-500 mt-0.5">No active diagnostic warnings or system alerts logged.</p>
              </div>
            )}
          </div>
        </div>

        {/* DND SETTINGS & SCHEDULER */}
        <div className="space-y-6">
          
          {/* DND Card */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <Clock size={16} className="text-clinical-700" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">DND Schedule Controller</h3>
            </div>

            {saveMsg && (
              <div className="bg-health-50 border border-health-200 text-health-700 text-xs p-2 rounded-xl mb-4 font-semibold text-center">
                {saveMsg}
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-4">
              {/* Toggle switch */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-clinical-900">Do Not Disturb Mode</p>
                  <p className="text-[10px] text-clinical-500 mt-0.5">Suppress sound notifications during sleep</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDndEnabled(!dndEnabled)}
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer outline-none ${dndEnabled ? 'bg-health-600' : 'bg-clinical-200'}`}
                >
                  <div className={`h-4.5 w-4.5 rounded-full bg-white transition-transform ${dndEnabled ? 'translate-x-4.5' : 'translate-x-0'}`} />
                </button>
              </div>

              {/* Time pickers */}
              <div className="grid grid-cols-2 gap-3 border-t border-clinical-100 pt-4">
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Suppression Start</label>
                  <input
                    type="time"
                    disabled={!dndEnabled}
                    value={dndStart}
                    onChange={(e) => setDndStart(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Suppression End</label>
                  <input
                    type="time"
                    disabled={!dndEnabled}
                    value={dndEnd}
                    onChange={(e) => setDndEnd(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all disabled:opacity-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-clinical-850 hover:bg-clinical-900 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer mt-2"
              >
                Apply Schedule Limits
              </button>
            </form>
          </div>

          {/* Info Card */}
          <div className="bg-clinical-50 border border-clinical-200 rounded-2xl p-4 flex gap-2">
            <Info size={16} className="text-clinical-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-clinical-500 leading-relaxed">
              DND suppression will block browser alert popups, but critical sensor thresholds will continue logging in the clinical history logs table.
            </p>
          </div>

        </div>
      </div>

      {/* HISTORICAL CLEARED ALERTS ARCHIVE */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-clinical-100">
          <Archive size={16} className="text-clinical-700" />
          <h3 className="text-sm font-bold text-clinical-900 font-display">Archived Logs History</h3>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {clearedLogs.map((log) => {
            const meta = getCategoryMeta(log.category);
            return (
              <div 
                key={log.id} 
                className="bg-clinical-50 border border-clinical-200 rounded-xl p-3 flex items-center justify-between text-xs hover:border-clinical-300 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className={`h-2 w-2 rounded-full ${log.category === 'critical' ? 'bg-alert-crimson' : log.category === 'nutrition' ? 'bg-alert-emerald' : 'bg-health-500'}`} />
                  <div>
                    <p className="text-clinical-800 leading-normal">{log.message}</p>
                    <span className="text-[9px] text-clinical-400 mt-0.5 block">
                      Archived at: {new Date(log.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-clinical-400 uppercase font-mono">Archived</span>
              </div>
            );
          })}
          {clearedLogs.length === 0 && (
            <p className="text-center py-6 text-xs text-clinical-400">Archive log is empty.</p>
          )}
        </div>
      </div>
    </div>
  );
}
