import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { 
  Database, Cpu, Terminal, Plus, RefreshCw, 
  Trash2, Play, Eye, Wifi, AlertTriangle 
} from 'lucide-react';
import { functions } from '../services/appwrite';

export default function AdminConsole() {
  const { 
    devices, pairDevice, adminLogs, addSystemLog, 
    isOnline, syncOfflineData 
  } = useHealth();
  
  // Node pairing form
  const [deviceName, setDeviceName] = useState('');
  const [macAddress, setMacAddress] = useState('');
  const [pairingError, setPairingError] = useState('');
  const [pairingSuccess, setPairingSuccess] = useState('');

  // Control actions state
  const [backupLoading, setBackupLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('logs'); // logs, devices

  // Regex validation for MAC address e.g. AA:BB:CC:11:22:33
  const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

  const handlePairDevice = async (e) => {
    e.preventDefault();
    setPairingError('');
    setPairingSuccess('');

    if (!macRegex.test(macAddress)) {
      setPairingError('Invalid MAC format. Please use standard syntax (e.g., AA:BB:CC:11:22:33).');
      return;
    }

    try {
      await pairDevice(macAddress.toUpperCase(), deviceName);
      setPairingSuccess(`Successfully linked "${deviceName}" into sensor stream.`);
      setDeviceName('');
      setMacAddress('');
    } catch (err) {
      setPairingError('Failed pairing node: ' + err.message);
    }
  };

  const handleTriggerBackup = async () => {
    setBackupLoading(true);
    addSystemLog('function_execution', 'Triggering cloud function "trigger_backup" execution on Appwrite Console.', 'in_progress');
    try {
      const res = await functions.createExecution('trigger_backup');
      addSystemLog('function_execution', `Backup complete. Server returned code ${res.statusCode}: ${res.stdout}`, 'completed');
      alert('Cloud Backup completed: ' + res.stdout);
    } catch (err) {
      addSystemLog('function_execution', 'Backup function execution failed: ' + err.message, 'error');
      alert('Backup failed: ' + err.message);
    } finally {
      setBackupLoading(false);
    }
  };

  const getLogBadge = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-alert-emerald-bg text-alert-emerald border-alert-emerald/20';
      case 'in_progress':
        return 'bg-health-50 text-health-700 border-health-200';
      case 'error':
      default:
        return 'bg-alert-crimson-bg text-alert-crimson border-alert-crimson/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-display font-bold text-clinical-900">Administration Console</h2>
        <p className="text-xs text-clinical-500">Configure IoT nodes, trigger server backups, and inspect execution logs terminal</p>
      </div>

      {/* ADMIN CONTROL ACTION GRID */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3 text-clinical-850">
          <Database size={16} />
          <h3 className="text-sm font-bold font-display">System Control Grid</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Action 1 */}
          <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-clinical-900">Database Synchronization</p>
              <p className="text-[10px] text-clinical-500 mt-1 leading-relaxed">
                Manually push local offline cached document tables into Appwrite clouds.
              </p>
            </div>
            <button
              onClick={() => syncOfflineData()}
              className="mt-4 w-full py-2 bg-health-600 hover:bg-health-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw size={13} />
              <span>Trigger Offline Sync</span>
            </button>
          </div>

          {/* Action 2 */}
          <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-clinical-900">Trigger Cloud Backup</p>
              <p className="text-[10px] text-clinical-500 mt-1 leading-relaxed">
                Execute remote Appwrite cloud function to compile MySQL/PostgreSQL schema backups.
              </p>
            </div>
            <button
              onClick={handleTriggerBackup}
              disabled={backupLoading}
              className="mt-4 w-full py-2 bg-clinical-850 hover:bg-clinical-900 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {backupLoading ? <RefreshCw size={13} className="animate-spin" /> : <Play size={13} />}
              <span>Execute cloud_backup</span>
            </button>
          </div>

          {/* Action 3 */}
          <div className="bg-alert-crimson-bg border border-alert-crimson/15 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-alert-crimson flex items-center gap-1">
                <AlertTriangle size={14} /> Network Nodes Diagnostic
              </p>
              <p className="text-[10px] text-clinical-700 mt-1 leading-relaxed">
                Inspect local IoT health node signal thresholds and verify WebSocket socket bounds.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-clinical-600">
              <span className="flex items-center gap-1 font-semibold text-alert-emerald bg-alert-emerald-bg px-2 py-0.5 rounded-md text-[10px]">
                <Wifi size={10} /> {devices.length} Active Node{devices.length !== 1 ? 's' : ''}
              </span>
              <span className="text-[10px] italic">WLAN: 2.4GHz</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* HARDWARE PAIRING INTERFACE */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs h-fit">
          <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
            <Cpu size={16} className="text-health-600" />
            <h3 className="text-sm font-bold text-clinical-900 font-display">IoT Board Node Pairing</h3>
          </div>

          {pairingError && (
            <div className="bg-alert-crimson-bg border border-alert-crimson/20 text-alert-crimson text-xs p-3.5 rounded-xl mb-4 font-semibold">
              {pairingError}
            </div>
          )}

          {pairingSuccess && (
            <div className="bg-alert-emerald-bg border border-alert-emerald/20 text-alert-emerald text-xs p-3.5 rounded-xl mb-4 font-semibold">
              {pairingSuccess}
            </div>
          )}

          <form onSubmit={handlePairDevice} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Sensor Node Board Name</label>
              <input
                type="text"
                required
                value={deviceName}
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="e.g. MAX30100 Vital Sensor Hub"
                className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Hardware MAC Address ID</label>
              <input
                type="text"
                required
                value={macAddress}
                onChange={(e) => setMacAddress(e.target.value)}
                placeholder="e.g. AA:BB:CC:11:22:33"
                className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all font-mono"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-health-600 hover:bg-health-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-health-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} /> Pair IoT Node Board
            </button>
          </form>
        </div>

        {/* LOGS TERMINAL STREAM */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4 border-b border-clinical-100 pb-3">
              <div className="flex items-center gap-2">
                <Terminal size={16} className="text-clinical-700" />
                <h3 className="text-sm font-bold text-clinical-900 font-display">System Logs Terminal Stream</h3>
              </div>
              <div className="flex bg-clinical-100 p-0.5 rounded-lg text-[10px] font-bold">
                <button 
                  onClick={() => setActiveTab('logs')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${activeTab === 'logs' ? 'bg-white text-clinical-900 shadow-3xs' : 'text-clinical-500'}`}
                >
                  Logs
                </button>
                <button 
                  onClick={() => setActiveTab('devices')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${activeTab === 'devices' ? 'bg-white text-clinical-900 shadow-3xs' : 'text-clinical-500'}`}
                >
                  Paired Node List
                </button>
              </div>
            </div>

            {/* TAB 1: LOGS TERMINAL */}
            {activeTab === 'logs' ? (
              <div className="bg-clinical-950 text-clinical-200 p-4 rounded-xl font-mono text-[10px] h-72 overflow-y-auto space-y-2 border border-clinical-850">
                {adminLogs.map((log) => (
                  <div key={log.$id} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-clinical-500 shrink-0 font-bold">
                      [{new Date(log.$createdAt).toLocaleTimeString([], { hour12: false })}]
                    </span>
                    <span className="text-health-500 shrink-0 font-semibold uppercase text-[9px] tracking-wider bg-health-500/10 px-1 py-0.2 rounded border border-health-500/10">
                      {log.type}
                    </span>
                    <span className="flex-1 text-clinical-300 break-words">{log.message}</span>
                    <span className={`shrink-0 border px-1 py-0.2 rounded text-[8px] uppercase tracking-wider ${getLogBadge(log.status)}`}>
                      {log.status}
                    </span>
                  </div>
                ))}
                {adminLogs.length === 0 && (
                  <p className="text-clinical-500 italic text-center py-12">System logger stream is empty.</p>
                )}
              </div>
            ) : (
              /* TAB 2: PAIRED DEVICES LIST */
              <div className="border border-clinical-200 rounded-xl overflow-hidden h-72 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-clinical-50 border-b border-clinical-200 text-[10px] font-bold text-clinical-500 uppercase tracking-wider">
                      <th className="px-4 py-2.5">Device Name</th>
                      <th className="px-4 py-2.5">MAC ID</th>
                      <th className="px-4 py-2.5">Paired Date</th>
                      <th className="px-4 py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-clinical-150 text-clinical-700">
                    {devices.map((dev) => (
                      <tr key={dev.$id} className="hover:bg-clinical-50">
                        <td className="px-4 py-3 font-semibold text-clinical-900">{dev.deviceName}</td>
                        <td className="px-4 py-3 font-mono">{dev.macAddress}</td>
                        <td className="px-4 py-3 text-clinical-500">
                          {new Date(dev.pairedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="inline-flex items-center gap-1 bg-alert-emerald-bg text-alert-emerald font-bold px-1.5 py-0.5 rounded text-[10px] border border-alert-emerald/20">
                            Linked
                          </span>
                        </td>
                      </tr>
                    ))}
                    {devices.length === 0 && (
                      <tr>
                        <td colSpan="4" className="text-center py-12 text-clinical-400">
                          No connected hardware nodes.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          
          <div className="mt-4 p-3 bg-clinical-50 border border-clinical-200 rounded-xl text-[10px] text-clinical-500 leading-normal flex items-start gap-2">
            <Eye size={14} className="shrink-0 mt-0.5 text-clinical-600" />
            <p>
              Real-time synchronization binds Appwrite channel subscribers using 
              <span className="font-mono bg-white px-1 py-0.2 rounded border border-clinical-200 text-clinical-700 ml-1">client.subscribe()</span> calls. Switching modes resets sockets instantly.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
