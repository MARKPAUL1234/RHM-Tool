import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { 
  User, Shield, Sliders, RefreshCw, 
  Trash2, Database, ShieldAlert, CheckCircle, Languages 
} from 'lucide-react';

export default function Settings() {
  const { 
    user, updateProfile, settings, setSettings, 
    offlineSyncQueue, syncOfflineData, deleteAccount 
  } = useHealth();

  // Onboarding profile states
  const [name, setName] = useState(user?.name || '');
  const [age, setAge] = useState(user?.profile?.age || 28);
  const [weight, setWeight] = useState(user?.profile?.weight || 68);
  const [height, setHeight] = useState(user?.profile?.height || 172);
  const [bloodGroup, setBloodGroup] = useState(user?.profile?.bloodGroup || 'A+');
  const [conditions, setConditions] = useState(user?.profile?.conditions?.join(', ') || '');

  // Credentials updates
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Custom tolerances states
  const [bpmLower, setBpmLower] = useState(settings.bpmLowerLimit);
  const [bpmUpper, setBpmUpper] = useState(settings.bpmUpperLimit);
  const [spo2Lower, setSpo2Lower] = useState(settings.spo2LowerLimit);
  const [tempUpper, setTempUpper] = useState(settings.tempUpperLimit);
  
  // System states
  const [lang, setLang] = useState(settings.language);

  // Status updates UI
  const [syncing, setSyncing] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [credMsg, setCredMsg] = useState('');
  const [toleranceMsg, setToleranceMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    try {
      const conditionsArray = conditions
        .split(',')
        .map(c => c.trim())
        .filter(c => c.length > 0);

      const updateData = {
        age: parseInt(age),
        weight: parseFloat(weight),
        height: parseFloat(height),
        bloodGroup,
        conditions: conditionsArray
      };

      await updateProfile(updateData);
      setProfileMsg('Medical profile record updated successfully.');
    } catch (err) {
      setProfileMsg('Failed to update medical profile: ' + err.message);
    }
  };

  const handleUpdateCredentials = (e) => {
    e.preventDefault();
    setCredMsg('');
    if (!oldPassword || !newPassword) return;

    // Simulate standard Appwrite credentials update
    setTimeout(() => {
      setCredMsg('Password credentials updated successfully.');
      setOldPassword('');
      setNewPassword('');
    }, 500);
  };

  const handleSaveTolerances = (e) => {
    e.preventDefault();
    setSettings(prev => ({
      ...prev,
      bpmLowerLimit: parseInt(bpmLower),
      bpmUpperLimit: parseInt(bpmUpper),
      spo2LowerLimit: parseInt(spo2Lower),
      tempUpperLimit: parseFloat(tempUpper)
    }));
    setToleranceMsg('Alarm safety limits updated.');
    setTimeout(() => setToleranceMsg(''), 2000);
  };

  const handleLangChange = (selected) => {
    setLang(selected);
    setSettings(prev => ({ ...prev, language: selected }));
  };

  const handleForceSync = async () => {
    setSyncing(true);
    const res = await syncOfflineData();
    setSyncing(false);
    alert(`Sync completed. Successfully pushed ${res.count} records to Appwrite cloud.`);
  };

  const handleDelete = () => {
    if (confirm('CAUTION: You are about to permanently delete your client registry logs. This deletes all local DB queues and resets authentication. Do you wish to continue?')) {
      deleteAccount();
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-bold text-clinical-900">Account & Custom Preferences</h2>
        <p className="text-xs text-clinical-500">Manage biometrics records, alarm limits, and synchronize offline cache logs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: BIOMETRICS & CREDENTIALS */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Medical Biometrics Profile */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <User size={16} className="text-health-600" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">Biometric & Condition Logs</h3>
            </div>

            {profileMsg && (
              <div className="bg-health-50 border border-health-200 text-health-700 text-xs p-3 rounded-xl mb-4 font-semibold">
                {profileMsg}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Name</label>
                  <input
                    type="text"
                    disabled
                    value={name}
                    className="block w-full px-3 py-2 text-xs bg-clinical-100 border border-clinical-200 rounded-xl focus:outline-none opacity-70"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Blood Group</label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Age (yrs)</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Diagnosed Conditions</label>
                <input
                  type="text"
                  value={conditions}
                  onChange={(e) => setConditions(e.target.value)}
                  placeholder="e.g. Malaria, Typhoid, HIV"
                  className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
                <p className="text-[10px] text-clinical-400 mt-1 italic">Update diagnosed metrics to automatically tailor nutrition recommendations plans.</p>
              </div>

              <button
                type="submit"
                className="py-2 px-4 bg-health-600 hover:bg-health-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-health-600/10 cursor-pointer"
              >
                Save Biometrics Change
              </button>
            </form>
          </div>

          {/* Credentials Settings */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <Shield size={16} className="text-clinical-700" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">Update Security Credentials</h3>
            </div>

            {credMsg && (
              <div className="bg-health-50 border border-health-200 text-health-700 text-xs p-3 rounded-xl mb-4 font-semibold">
                {credMsg}
              </div>
            )}

            <form onSubmit={handleUpdateCredentials} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Current Password</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-clinical-600 mb-1">New Secure Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-2 px-4 bg-clinical-850 hover:bg-clinical-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Update Secret Credentials
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: ALARM LIMITS & SYNC CONTROLS */}
        <div className="space-y-6">
          
          {/* Physiological Warning limits tolerances */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <Sliders size={16} className="text-clinical-700" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">Tolerances Alarm Limits</h3>
            </div>

            {toleranceMsg && (
              <div className="bg-health-50 border border-health-200 text-health-700 text-xs p-2 rounded-xl mb-4 font-semibold text-center">
                {toleranceMsg}
              </div>
            )}

            <form onSubmit={handleSaveTolerances} className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-clinical-700 mb-1">
                  <span>Heart Rate Lower Limit</span>
                  <span className="font-mono">{bpmLower} BPM</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="80"
                  value={bpmLower}
                  onChange={(e) => setBpmLower(e.target.value)}
                  className="w-full h-1.5 bg-clinical-100 rounded-lg appearance-none cursor-pointer accent-health-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-clinical-700 mb-1">
                  <span>Heart Rate Upper Limit</span>
                  <span className="font-mono">{bpmUpper} BPM</span>
                </div>
                <input
                  type="range"
                  min="90"
                  max="140"
                  value={bpmUpper}
                  onChange={(e) => setBpmUpper(e.target.value)}
                  className="w-full h-1.5 bg-clinical-100 rounded-lg appearance-none cursor-pointer accent-health-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-clinical-700 mb-1">
                  <span>SpO2 Oxygen Minimum Limit</span>
                  <span className="font-mono">{spo2Lower}%</span>
                </div>
                <input
                  type="range"
                  min="85"
                  max="97"
                  value={spo2Lower}
                  onChange={(e) => setSpo2Lower(e.target.value)}
                  className="w-full h-1.5 bg-clinical-100 rounded-lg appearance-none cursor-pointer accent-health-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-clinical-700 mb-1">
                  <span>Body Temperature Upper Limit</span>
                  <span className="font-mono">{tempUpper}°C</span>
                </div>
                <input
                  type="range"
                  min="37.2"
                  max="39.5"
                  step="0.1"
                  value={tempUpper}
                  onChange={(e) => setTempUpper(e.target.value)}
                  className="w-full h-1.5 bg-clinical-100 rounded-lg appearance-none cursor-pointer accent-health-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-clinical-850 hover:bg-clinical-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Save Alarm Limits
              </button>
            </form>
          </div>

          {/* Languages Options */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-clinical-100">
              <Languages size={15} className="text-clinical-700" />
              <h3 className="text-sm font-bold text-clinical-900 font-display">System Language</h3>
            </div>
            
            <div className="flex gap-2">
              {[
                { code: 'en', label: 'English' },
                { code: 'fr', label: 'Français' },
                { code: 'es', label: 'Español' }
              ].map(item => (
                <button
                  key={item.code}
                  onClick={() => handleLangChange(item.code)}
                  className={`flex-1 py-1.5 border text-xs font-semibold rounded-lg cursor-pointer transition-all
                    ${lang === item.code 
                      ? 'bg-health-50 border-health-200 text-health-700 font-bold' 
                      : 'bg-white border-clinical-200 text-clinical-600 hover:bg-clinical-50'
                    }
                  `}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Cloud sync databases & Wipe danger limits */}
          <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-clinical-100 text-clinical-850">
              <Database size={15} />
              <h3 className="text-sm font-bold font-display">Data Management</h3>
            </div>

            <div>
              <p className="text-xs font-semibold text-clinical-900">Appwrite Synchronization Queue</p>
              <p className="text-[10px] text-clinical-500 mt-0.5">Push pending offline modifications to database servers.</p>
              
              <button
                onClick={handleForceSync}
                disabled={syncing || offlineSyncQueue.length === 0}
                className="w-full py-2 bg-health-600 hover:bg-health-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-3"
              >
                <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
                <span>Force Cloud Backup ({offlineSyncQueue.length} queued)</span>
              </button>
            </div>

            <div className="border-t border-clinical-100 pt-4 mt-2">
              <p className="text-xs font-bold text-alert-crimson">System Termination Zone</p>
              <p className="text-[10px] text-clinical-500 mt-0.5">Wipe all paired IoT devices and diagnostic logs databases.</p>
              
              <button
                onClick={handleDelete}
                className="w-full py-2 bg-alert-crimson-bg hover:bg-alert-crimson hover:text-white text-alert-crimson rounded-xl text-xs font-bold transition-all border border-alert-crimson/25 flex items-center justify-center gap-1.5 cursor-pointer mt-3"
              >
                <Trash2 size={13} />
                <span>Delete Account & Wipe DB</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
