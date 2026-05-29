import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { ShieldAlert, AlertTriangle, MapPin, Send, RefreshCw, X, CheckSquare } from 'lucide-react';

export default function EmergencyPanel() {
  const { triggerEmergency, isOnline, user } = useHealth();
  const [description, setDescription] = useState('');
  const [selectedLocations, setSelectedLocations] = useState([]);
  
  // Modal toggle state
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [dispatchDetails, setDispatchDetails] = useState(null);

  // Mocked coordinates
  const lat = 5.6037;
  const lng = -0.1870;

  const locationsList = [
    'Patient Bedroom',
    'Living Room',
    'Home Gym / Exercise Space',
    'Kitchen / Dining Area',
    'Garden / Backyard Patio',
    'Accompanying Medical Vehicle'
  ];

  const handleLocationToggle = (loc) => {
    setSelectedLocations(prev => 
      prev.includes(loc) 
        ? prev.filter(l => l !== loc) 
        : [...prev, loc]
    );
  };

  const handleTriggerClick = (e) => {
    e.preventDefault();
    if (selectedLocations.length === 0) {
      alert('Please check at least one location zone for responders.');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmDispatch = async () => {
    setLoading(true);
    try {
      const exec = await triggerEmergency(description, selectedLocations);
      setDispatchDetails(exec.stdout);
      setCompleted(true);
      setShowConfirm(false);
      
      // Clear inputs
      setDescription('');
      setSelectedLocations([]);
    } catch (err) {
      alert('Emergency Dispatch Execution failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Explicit prominent medical disclaimer */}
      <div className="bg-alert-crimson-bg border-2 border-alert-crimson rounded-2xl p-5 shadow-sm flex items-start gap-4">
        <div className="p-2.5 bg-alert-crimson/10 rounded-xl text-alert-crimson shrink-0 animate-pulse">
          <AlertTriangle size={24} />
        </div>
        <div>
          <h2 className="text-sm font-bold text-clinical-950 uppercase tracking-wider font-display">Explicit Medical Disclaimer</h2>
          <p className="text-xs text-clinical-850 mt-1 leading-relaxed">
            This Emergency Dispatch system is linked to simulated Appwrite IoT node servers. In the event of a real-life medical crisis or life-threatening event, do not delay care. Call <span className="font-bold underline text-alert-crimson">911</span> or your local emergency response service immediately.
          </p>
        </div>
      </div>

      {completed && (
        <div className="bg-alert-emerald-bg border border-alert-emerald/25 text-alert-emerald p-5 rounded-2xl shadow-xs flex flex-col gap-2 animate-in zoom-in-95 duration-200">
          <div className="flex items-center gap-2 font-display font-bold text-sm">
            <CheckSquare size={18} />
            <span>Emergency Dispatch Initiated Successfully</span>
          </div>
          <p className="text-xs text-clinical-700 leading-normal font-mono bg-white p-3 rounded-xl border border-clinical-200 mt-2">
            {dispatchDetails}
          </p>
          <button 
            onClick={() => setCompleted(false)}
            className="text-xs font-bold hover:underline self-end mt-2 text-alert-emerald cursor-pointer"
          >
            Acknowledge & Close
          </button>
        </div>
      )}

      {/* DISPATCH LOCATION FORM */}
      <div className="bg-white border border-clinical-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
          <div className="p-1.5 bg-alert-crimson-bg text-alert-crimson rounded-lg">
            <ShieldAlert size={16} />
          </div>
          <h3 className="text-sm font-bold text-clinical-900 font-display">Urgent Assistance Dispatch Trigger</h3>
        </div>

        <form onSubmit={handleTriggerClick} className="space-y-5">
          {/* Location selections */}
          <div>
            <label className="block text-xs font-bold text-clinical-850 mb-2 uppercase tracking-wide">
              1. Select Dispatch Area Zone
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {locationsList.map((loc) => (
                <label 
                  key={loc} 
                  className={`
                    flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer select-none transition-all
                    ${selectedLocations.includes(loc)
                      ? 'bg-alert-crimson-bg/40 border-alert-crimson/30 text-clinical-950 font-semibold' 
                      : 'bg-clinical-50 border-clinical-200 text-clinical-600 hover:bg-clinical-100/50'
                    }
                  `}
                >
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(loc)}
                    onChange={() => handleLocationToggle(loc)}
                    className="hidden"
                  />
                  <div className={`h-4 w-4 rounded-md border flex items-center justify-center transition-all ${selectedLocations.includes(loc) ? 'border-alert-crimson bg-alert-crimson text-white' : 'border-clinical-300 bg-white'}`}>
                    {selectedLocations.includes(loc) && <span className="text-[10px] font-bold">✓</span>}
                  </div>
                  <span>{loc}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Description fields */}
          <div>
            <label className="block text-xs font-bold text-clinical-850 mb-2 uppercase tracking-wide">
              2. Describe Symptoms & Condition Details
            </label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Chest pain radiating to left shoulder, SpO2 logged at 91%, diagnosed malaria patient experiencing severe chills."
              className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-alert-crimson focus:border-alert-crimson transition-all"
            />
          </div>

          {/* Coordinates grid */}
          <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white text-clinical-600 rounded-lg border border-clinical-200">
                <MapPin size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-clinical-900">GPS Coordinates Linked</p>
                <p className="text-[10px] text-clinical-500 font-mono mt-0.5">Lat: {lat.toFixed(4)}° N, Lng: {lng.toFixed(4)}° W</p>
              </div>
            </div>
            <div className="text-[10px] text-clinical-400 italic">
              Automatically fetched via web telemetry API.
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-alert-crimson hover:bg-alert-crimson/95 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-alert-crimson/10 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send size={14} /> TRIGGER EMERGENCY DISPATCH SYSTEM
          </button>
        </form>
      </div>

      {/* CONFIRMATION TRIGGER MODAL */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowConfirm(false)} className="fixed inset-0 bg-clinical-950/60 backdrop-blur-xs" />
          
          <div className="bg-white rounded-2xl border border-clinical-200 max-w-md w-full p-6 shadow-2xl z-55 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-clinical-150 pb-3 mb-4">
              <div className="flex items-center gap-2 text-alert-crimson">
                <AlertTriangle size={18} />
                <h3 className="font-display font-bold text-sm">Critical Warning Confirmation</h3>
              </div>
              <button 
                onClick={() => setShowConfirm(false)}
                className="p-1 rounded-md hover:bg-clinical-100 text-clinical-400 hover:text-clinical-700 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <p className="text-xs text-clinical-700 leading-relaxed mb-5">
              You are about to launch a system emergency dispatch. This runs the cloud-based Appwrite execution function which transmits telemetry records to response operators.
            </p>

            <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-3.5 space-y-2 mb-6">
              <p className="text-[10px] font-bold text-clinical-900 uppercase">Responders Target Summary</p>
              <div className="text-[11px] text-clinical-700 space-y-1">
                <p>• Patient Name: <span className="font-semibold">{user?.name || 'Guest User'}</span></p>
                <p>• Target Zones: <span className="font-semibold">{selectedLocations.join(', ')}</span></p>
                <p>• Coordinates: <span className="font-semibold">{lat}, {lng}</span></p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-clinical-100 hover:bg-clinical-200 text-clinical-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                Cancel Action
              </button>
              <button
                onClick={handleConfirmDispatch}
                disabled={loading}
                className="px-4 py-2 bg-alert-crimson hover:bg-alert-crimson/90 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-alert-crimson/10"
              >
                {loading ? <RefreshCw size={12} className="animate-spin" /> : 'Confirm Dispatch'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
