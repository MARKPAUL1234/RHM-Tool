import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useHealth } from '../context/HealthContext';
import { 
  Activity, Heart, TrendingUp, Bell, Settings, ShieldAlert, 
  Apple, Flame, User, Menu, X, Cloud, CloudOff, RefreshCw, LogOut, Database 
} from 'lucide-react';

export default function Layout({ children }) {
  const { 
    isOnline, toggleOnline, user, logout, notifications, 
    offlineSyncQueue, syncOfflineData 
  } = useHealth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSync = async () => {
    setSyncing(true);
    await syncOfflineData();
    setTimeout(() => setSyncing(false), 800);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Heart },
    { name: 'Vitals Monitoring', path: '/services/monitoring', icon: Activity },
    { name: 'Nutrition Hub', path: '/services/nutrition', icon: Apple },
    { name: 'Fitness Tracker', path: '/services/fitness', icon: Flame },
    { name: 'Emergency Dispatch', path: '/services/emergency', icon: ShieldAlert, alert: true },
    { name: 'Visualization Hub', path: '/analytics', icon: TrendingUp },
    { name: 'Notifications', path: '/notifications', icon: Bell, badge: true },
    { name: 'Settings & Sync', path: '/settings', icon: Settings },
    { name: 'Admin Console', path: '/admin', icon: Database },
  ];

  const unreadAlerts = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-clinical-50 flex flex-col md:flex-row font-sans">
      {/* MOBILE HEADER */}
      <header className="md:hidden bg-white border-b border-clinical-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-health-600 animate-pulse" />
          <span className="font-display font-bold text-lg text-clinical-900 tracking-tight">RHM Portal</span>
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile Online/Offline Button */}
          <button 
            onClick={toggleOnline} 
            className={`p-1.5 rounded-full transition-all ${isOnline ? 'bg-health-50 text-health-600' : 'bg-alert-amber-bg text-alert-amber'}`}
            title={isOnline ? 'Online Mode' : 'Offline Mode'}
          >
            {isOnline ? <Cloud size={18} /> : <CloudOff size={18} />}
          </button>
          
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-1.5 text-clinical-600 hover:bg-clinical-100 rounded-md">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* SIDEBAR NAVIGATION (Desktop & Mobile Drawer) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-clinical-900 text-white transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex md:flex-col
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Sidebar Header */}
        <div className="p-5 border-b border-clinical-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-health-600 rounded-lg">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white tracking-tight">RHM Portal</span>
          </div>
          <button onClick={() => setMobileOpen(false)} className="md:hidden text-clinical-400 hover:text-white p-1">
            <X size={20} />
          </button>
        </div>

        {/* Sidebar Menu */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`
                  flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group
                  ${isActive 
                    ? 'bg-health-600 text-white shadow-md shadow-health-600/20' 
                    : item.alert 
                      ? 'text-alert-crimson hover:bg-alert-crimson-bg/10 hover:text-alert-crimson'
                      : 'text-clinical-300 hover:bg-clinical-800 hover:text-white'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} className={`shrink-0 ${isActive ? 'text-white' : item.alert ? 'text-alert-crimson' : 'text-clinical-400 group-hover:text-white'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && unreadAlerts > 0 && (
                  <span className="bg-alert-crimson text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">
                    {unreadAlerts}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sync Mode and User Badge at bottom of sidebar */}
        <div className="p-4 border-t border-clinical-800 bg-clinical-950/40">
          <div className="flex items-center justify-between mb-3 text-xs text-clinical-400">
            <div className="flex items-center gap-1.5">
              {isOnline ? (
                <span className="flex items-center gap-1 text-health-500 font-semibold">
                  <Cloud size={12} /> Online
                </span>
              ) : (
                <span className="flex items-center gap-1 text-alert-amber font-semibold">
                  <CloudOff size={12} /> Local Offline
                </span>
              )}
            </div>
            {offlineSyncQueue.length > 0 && (
              <button 
                onClick={handleSync}
                disabled={syncing}
                className="flex items-center gap-1 hover:text-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={10} className={`${syncing ? 'animate-spin' : ''}`} />
                <span>{offlineSyncQueue.length} queue</span>
              </button>
            )}
          </div>
          <button 
            onClick={toggleOnline}
            className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all border
              ${isOnline 
                ? 'bg-transparent text-clinical-300 border-clinical-700 hover:bg-clinical-800 hover:text-white' 
                : 'bg-alert-amber text-clinical-950 border-transparent hover:bg-alert-amber/90 font-bold'
              }
            `}
          >
            Switch to {isOnline ? 'Offline' : 'Online'} Mode
          </button>
        </div>
      </aside>

      {/* OVERLAY FOR MOBILE SIDEBAR */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-clinical-900/60 z-40 md:hidden backdrop-blur-xs"
        />
      )}

      {/* MAIN VIEWPORT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* DESKTOP HEADER */}
        <header className="hidden md:flex bg-white border-b border-clinical-200 h-16 items-center justify-between px-6 sticky top-0 z-30 shadow-xs">
          {/* Page Indicator */}
          <div>
            <h1 className="text-lg font-display font-semibold text-clinical-800">
              {menuItems.find(m => m.path === location.pathname)?.name || 'Remote Health Portal'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Sync Queue Badge in Desktop Header */}
            {offlineSyncQueue.length > 0 && (
              <div className="flex items-center gap-2 bg-alert-amber-bg border border-alert-amber/25 px-2.5 py-1 rounded-full text-xs text-alert-amber animate-pulse">
                <Database size={13} />
                <span>{offlineSyncQueue.length} changes offline</span>
                <button onClick={handleSync} disabled={syncing} className="hover:underline font-bold ml-1 flex items-center gap-0.5 cursor-pointer">
                  <RefreshCw size={10} className={syncing ? 'animate-spin' : ''} /> Sync
                </button>
              </div>
            )}

            {/* Connection Banner Toggle */}
            <button 
              onClick={toggleOnline} 
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer border transition-all
                ${isOnline 
                  ? 'bg-health-50 border-health-200 text-health-700 hover:bg-health-100' 
                  : 'bg-alert-amber-bg border-alert-amber/30 text-alert-amber hover:bg-alert-amber-bg/80'
                }
              `}
            >
              {isOnline ? <Cloud size={14} className="text-health-600" /> : <CloudOff size={14} className="text-alert-amber" />}
              <span>{isOnline ? 'Cloud Synced' : 'Offline Mode'}</span>
            </button>

            {/* User Dropdown Profile Badge */}
            <div className="relative">
              <button 
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-clinical-100 transition-all text-left cursor-pointer"
              >
                <div className="h-8 w-8 rounded-full bg-health-100 text-health-700 flex items-center justify-center font-bold">
                  {user?.name ? user.name.split(' ').map(n => n[0]).join('') : <User size={16} />}
                </div>
                <div className="hidden lg:block">
                  <p className="text-xs font-semibold text-clinical-900 leading-none">{user?.name || 'Guest User'}</p>
                  <p className="text-[10px] text-clinical-500 mt-0.5">{user?.email || 'Sign in'}</p>
                </div>
              </button>

              {profileOpen && (
                <>
                  <div onClick={() => setProfileOpen(false)} className="fixed inset-0 z-40" />
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-clinical-200 shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-clinical-100">
                      <p className="text-sm font-semibold text-clinical-900">{user?.name || 'Guest User'}</p>
                      <p className="text-xs text-clinical-500 mt-0.5 truncate">{user?.email || 'Not authenticated'}</p>
                      {user?.profile?.conditions?.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {user.profile.conditions.map(c => (
                            <span key={c} className="text-[9px] font-bold bg-health-50 text-health-600 px-1.5 py-0.5 rounded-md">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {user ? (
                      <>
                        <Link 
                          to="/settings" 
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs text-clinical-700 hover:bg-clinical-50 transition-colors"
                        >
                          <Settings size={14} /> Profile & Settings
                        </Link>
                        <button 
                          onClick={() => { setProfileOpen(false); handleLogout(); }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs text-alert-crimson hover:bg-alert-crimson-bg transition-colors text-left cursor-pointer border-t border-clinical-100"
                        >
                          <LogOut size={14} /> Sign Out
                        </button>
                      </>
                    ) : (
                      <Link 
                        to="/auth" 
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs text-health-600 font-semibold hover:bg-health-50 transition-colors"
                      >
                        <User size={14} /> Log In / Register
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* VIEWPORT SCROLL WRAPPER */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
