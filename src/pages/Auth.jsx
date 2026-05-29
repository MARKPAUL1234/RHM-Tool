import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHealth } from '../context/HealthContext';
import { Activity, ShieldCheck, Heart, User, Key, Mail, RefreshCw } from 'lucide-react';

export default function Auth() {
  const { login, register, user } = useHealth();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regAge, setRegAge] = useState(30);
  const [regWeight, setRegWeight] = useState(70);
  const [regHeight, setRegHeight] = useState(170);
  const [regBloodGroup, setRegBloodGroup] = useState('O+');
  const [regConditions, setRegConditions] = useState('');

  // Handle auto redirect if user already logged in
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(loginEmail, loginPassword);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Parse conditions
    const conditionsArray = regConditions
      .split(',')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    const profileData = {
      age: parseInt(regAge),
      weight: parseFloat(regWeight),
      height: parseFloat(regHeight),
      bloodGroup: regBloodGroup,
      conditions: conditionsArray.length > 0 ? conditionsArray : ['None']
    };

    try {
      await register(regEmail, regPassword, regName, profileData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Onboarding failed. Please check field validation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-clinical-50 flex items-stretch overflow-hidden">
      {/* LEFT: BRANDED HERO ILLUSTRATION */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-tr from-clinical-900 via-clinical-850 to-health-700 text-white p-12 flex-col justify-between relative">
        {/* Background glowing decorations */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-health-500/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-60 h-60 rounded-full bg-alert-emerald/10 blur-3xl" />

        {/* Logo/Name */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
            <Activity className="h-6 w-6 text-health-100 animate-pulse" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">RHM Portal</span>
        </div>

        {/* Hero Central Card */}
        <div className="my-auto max-w-md relative z-10">
          <h2 className="text-4xl font-display font-bold tracking-tight text-white leading-tight mb-4">
            Integrated Remote Health Monitoring
          </h2>
          <p className="text-clinical-200 text-sm leading-relaxed mb-8">
            A production-ready portals environment connecting IoT vital boards directly to clinical dashboard monitors. Fully supports offline local databases synchronization.
          </p>

          {/* Key items list */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-white/5 rounded-lg border border-white/10 text-health-300">
                <Heart size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">IoT Telemetry Integration</p>
                <p className="text-[11px] text-clinical-300">MAX30100 (BPM/SpO2), AD8232 (ECG), MLX90614 (Temp)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-white/5 rounded-lg border border-white/10 text-alert-emerald">
                <ShieldCheck size={16} />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">Appwrite Cloud & Local Caching</p>
                <p className="text-[11px] text-clinical-300">Automatic queues synchronization when back online</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-clinical-400 relative z-10">
          &copy; 2026 Remote Health Monitoring Network. All data processed securely.
        </div>
      </div>

      {/* RIGHT: AUTHENTICATION / ONBOARDING FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-md bg-white border border-clinical-200 rounded-2xl shadow-xl p-8 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="lg:hidden inline-flex p-2 bg-health-50 rounded-xl mb-3 text-health-600">
              <Activity size={24} />
            </div>
            <h1 className="text-2xl font-display font-bold text-clinical-900">
              {isRegister ? 'Patient Onboarding' : 'Clinical Portal Login'}
            </h1>
            <p className="text-xs text-clinical-500 mt-1.5">
              {isRegister 
                ? 'Register to pair your IoT medical nodes' 
                : 'Access your vitals tracking records dashboard'
              }
            </p>
          </div>

          {/* Form Switch */}
          <div className="flex bg-clinical-100 p-1 rounded-xl mb-6">
            <button
              onClick={() => { setIsRegister(false); setError(''); }}
              className={`w-1/2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${!isRegister ? 'bg-white text-clinical-900 shadow-sm' : 'text-clinical-500 hover:text-clinical-700'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsRegister(true); setError(''); }}
              className={`w-1/2 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${isRegister ? 'bg-white text-clinical-900 shadow-sm' : 'text-clinical-500 hover:text-clinical-700'}`}
            >
              Register Patient
            </button>
          </div>

          {error && (
            <div className="bg-alert-crimson-bg border border-alert-crimson/20 text-alert-crimson text-xs p-3.5 rounded-xl mb-5 font-semibold">
              {error}
            </div>
          )}

          {/* Forms */}
          {!isRegister ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Clinical Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-clinical-400">
                    <Mail size={15} />
                  </span>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="name@clinical.com"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Secret Credentials Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-clinical-400">
                    <Key size={15} />
                  </span>
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-health-600 hover:bg-health-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-health-600/10 flex items-center justify-center gap-1.5 cursor-pointer mt-6"
              >
                {loading ? <RefreshCw size={14} className="animate-spin" /> : 'Log In to System'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-clinical-400">
                    <User size={15} />
                  </span>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Alex Johnson"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-clinical-400">
                    <Mail size={15} />
                  </span>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-clinical-700 mb-1.5">Secure Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-clinical-400">
                    <Key size={15} />
                  </span>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-health-600 focus:border-health-600 transition-all"
                  />
                </div>
              </div>

              {/* Bio Onboarding Info grid */}
              <div className="border-t border-b border-clinical-100 py-3.5 my-3.5 space-y-3.5">
                <p className="text-xs font-bold text-clinical-900">Biometrics & Clinical Profile</p>
                
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-clinical-500 mb-1">Age (yrs)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value)}
                      className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-clinical-500 mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      required
                      min="10"
                      max="250"
                      value={regWeight}
                      onChange={(e) => setRegWeight(e.target.value)}
                      className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-clinical-500 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      required
                      min="50"
                      max="250"
                      value={regHeight}
                      onChange={(e) => setRegHeight(e.target.value)}
                      className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div className="col-span-1">
                    <label className="block text-[10px] font-semibold text-clinical-500 mb-1">Blood Group</label>
                    <select
                      value={regBloodGroup}
                      onChange={(e) => setRegBloodGroup(e.target.value)}
                      className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                    >
                      {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                        <option key={bg} value={bg}>{bg}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold text-clinical-500 mb-1">Diagnosed Conditions</label>
                    <input
                      type="text"
                      value={regConditions}
                      onChange={(e) => setRegConditions(e.target.value)}
                      placeholder="e.g. Malaria, HIV, Typhoid"
                      className="block w-full px-2.5 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-clinical-400 italic">Separate multiple diagnosed conditions with a comma.</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-health-600 hover:bg-health-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-health-600/10 flex items-center justify-center gap-1.5 cursor-pointer mt-6"
              >
                {loading ? <RefreshCw size={14} className="animate-spin" /> : 'Register & Log In'}
              </button>
            </form>
          )}

          {/* Hint info */}
          <div className="mt-6 text-center text-[10px] text-clinical-500 leading-relaxed border-t border-clinical-100 pt-4">
            <span className="font-semibold text-clinical-700">Development Bypass Hint:</span>
            <br />
            Sign in with <span className="font-mono text-health-600 font-semibold">alex@example.com</span> and password <span className="font-mono text-health-600 font-semibold">password123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
