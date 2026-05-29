import React from 'react';
import { useHealth } from '../context/HealthContext';
import { ShieldAlert, X, AlertTriangle } from 'lucide-react';

export default function AlertBanner() {
  const { notifications, clearNotification } = useHealth();
  
  // Only show critical (high priority) alerts that are unread
  const criticalAlerts = notifications.filter(n => n.category === 'critical');

  if (criticalAlerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-6">
      {criticalAlerts.map((alert) => (
        <div 
          key={alert.$id} 
          className="bg-alert-crimson-bg border-l-4 border-alert-crimson p-4 rounded-r-xl shadow-xs flex items-start justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-200"
        >
          <div className="flex gap-3">
            <div className="p-1 bg-alert-crimson/10 rounded-lg text-alert-crimson shrink-0">
              <ShieldAlert size={18} className="animate-bounce" />
            </div>
            <div>
              <p className="text-sm font-semibold text-clinical-950 font-display">High Priority Clinical Alert</p>
              <p className="text-xs text-clinical-700 mt-0.5">{alert.message}</p>
              <span className="text-[9px] font-medium text-clinical-400 mt-1 block">
                {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => clearNotification(alert.$id)}
            className="p-1 rounded-md text-clinical-400 hover:text-clinical-700 hover:bg-clinical-100/50 transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
