import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Flame, Plus, TrendingUp, Heart, Shield, Dumbbell, Award } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export default function FitnessTrack() {
  const { fitness, setFitness, isOnline } = useHealth();
  
  // Form states
  const [stepAdd, setStepAdd] = useState('');
  const [workoutType, setWorkoutType] = useState('Cardio');
  const [duration, setDuration] = useState('');
  const [calBurned, setCalBurned] = useState('');
  const [peakHr, setPeakHr] = useState('');

  // Local state for workouts list (seeded)
  const [workouts, setWorkouts] = useState([
    { id: 'w_1', type: 'Jogging', duration: 30, calories: 280, peakHeartRate: 142, date: new Date(Date.now() - 3600000 * 4).toISOString() },
    { id: 'w_2', type: 'Resistance Training', duration: 45, calories: 210, peakHeartRate: 125, date: new Date(Date.now() - 86400000).toISOString() },
    { id: 'w_3', type: 'Cycling', duration: 20, calories: 180, peakHeartRate: 135, date: new Date(Date.now() - 86400000 * 2).toISOString() }
  ]);

  const handleAddSteps = (e) => {
    e.preventDefault();
    if (!stepAdd) return;

    setFitness(prev => {
      const nextSteps = prev.steps + parseInt(stepAdd);
      return {
        ...prev,
        steps: nextSteps,
        caloriesBurned: prev.caloriesBurned + Math.round(parseInt(stepAdd) * 0.04) // Estimate cals
      };
    });
    setStepAdd('');
  };

  const handleAddWorkout = (e) => {
    e.preventDefault();
    if (!duration || !calBurned) return;

    const newW = {
      id: 'w_' + Math.random().toString(36).substr(2, 9),
      type: workoutType,
      duration: parseInt(duration),
      calories: parseInt(calBurned),
      peakHeartRate: peakHr ? parseInt(peakHr) : 120,
      date: new Date().toISOString()
    };

    setWorkouts(prev => [newW, ...prev]);

    // Update active minutes and calories in health context
    setFitness(prev => {
      const updatedHR = [...prev.heartRateHistory];
      if (peakHr) {
        updatedHR.push(parseInt(peakHr));
        if (updatedHR.length > 10) updatedHR.shift();
      }
      return {
        ...prev,
        activeMinutes: prev.activeMinutes + parseInt(duration),
        caloriesBurned: prev.caloriesBurned + parseInt(calBurned),
        heartRateHistory: updatedHR
      };
    });

    setDuration('');
    setCalBurned('');
    setPeakHr('');
  };

  // Recharts format for heart rate activity graph
  const hrData = fitness.heartRateHistory.map((hr, idx) => ({
    label: `Session ${idx + 1}`,
    rate: hr
  }));

  const stepsPercent = Math.min(100, Math.round((fitness.steps / fitness.stepsGoal) * 100));

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-display font-bold text-clinical-900">Fitness Trade & Activity</h2>
        <p className="text-xs text-clinical-500">Analyze exercise metrics, log sessions, and trace cardiac activity</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* STEP COUNT GOAL TRACKER */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <div className="p-1 bg-health-50 rounded-lg text-health-600">
                <Award size={16} />
              </div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">Daily Step Metric</h3>
            </div>

            {/* Circular Progress Ring Mock */}
            <div className="flex flex-col items-center py-6">
              <div className="relative h-32 w-32 flex items-center justify-center">
                {/* SVG circular track */}
                <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="var(--color-clinical-100)" strokeWidth="8" fill="transparent" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="42" 
                    stroke="var(--color-health-500)" 
                    strokeWidth="8" 
                    fill="transparent" 
                    strokeDasharray={263.8} 
                    strokeDashoffset={263.8 - (263.8 * stepsPercent) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                <div className="text-center z-10">
                  <p className="text-2xl font-display font-extrabold text-clinical-900">{fitness.steps}</p>
                  <p className="text-[9px] text-clinical-500 font-semibold uppercase mt-0.5">/ {fitness.stepsGoal} steps</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-health-600 bg-health-50 px-2 py-0.5 rounded-md mt-4">
                {stepsPercent}% of daily goal met
              </span>
            </div>

            {/* Add steps form */}
            <form onSubmit={handleAddSteps} className="flex gap-2 mb-4">
              <input
                type="number"
                required
                placeholder="Add steps e.g. 1500"
                value={stepAdd}
                onChange={(e) => setStepAdd(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
              />
              <button
                type="submit"
                className="py-1.5 px-3 bg-health-600 hover:bg-health-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-clinical-50 border border-clinical-200 rounded-xl p-3 text-center">
            <div>
              <p className="text-[9px] font-semibold text-clinical-500 uppercase">Active Time</p>
              <p className="text-sm font-bold text-clinical-850 mt-0.5">{fitness.activeMinutes} mins</p>
            </div>
            <div>
              <p className="text-[9px] font-semibold text-clinical-500 uppercase">Calories Burned</p>
              <p className="text-sm font-bold text-clinical-850 mt-0.5">{fitness.caloriesBurned} kcal</p>
            </div>
          </div>
        </div>

        {/* HEART RATE HISTORY during physical activities */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <div className="p-1 bg-health-50 rounded-lg text-health-600">
                <Heart size={16} />
              </div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">Active Exercise Cardio Trends</h3>
            </div>

            {/* Recharts Bar chart */}
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hrData} margin={{ top: 10, right: 5, left: -25, bottom: 5 }}>
                  <XAxis dataKey="label" tick={{ fontSize: 9 }} stroke="var(--color-clinical-400)" />
                  <YAxis domain={[50, 160]} tick={{ fontSize: 9 }} stroke="var(--color-clinical-400)" />
                  <Tooltip 
                    contentStyle={{ background: 'var(--color-clinical-900)', color: 'white', borderRadius: '10px', fontSize: '11px' }}
                    labelStyle={{ fontWeight: 'bold' }}
                  />
                  <Bar dataKey="rate" fill="var(--color-alert-crimson)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[9px] text-clinical-400 italic text-center mt-2">Peak cardiac metrics captured during physical activity sessions.</p>
          </div>

          <div className="mt-4 p-3 bg-clinical-50 border border-clinical-200 rounded-xl flex gap-2">
            <Shield size={16} className="text-health-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-bold text-clinical-900">Therapeutic heart zones</p>
              <p className="text-[9px] text-clinical-500 mt-0.5">Ensure peak heart rates remain within clinical thresholds tailored to age and condition.</p>
            </div>
          </div>
        </div>

        {/* WORKOUTS LOGS */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <div className="p-1 bg-health-50 rounded-lg text-health-600">
                <Dumbbell size={16} />
              </div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">Completed Sessions Log</h3>
            </div>

            {/* Workout List scroll */}
            <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1 mb-4">
              {workouts.map(w => (
                <div key={w.id} className="bg-clinical-50 border border-clinical-150 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-clinical-900">{w.type}</p>
                    <p className="text-[9px] text-clinical-400 mt-0.5">
                      {new Date(w.date).toLocaleDateString([], { month: 'short', day: 'numeric' })} • {w.duration} mins
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-health-600 font-mono">-{w.calories} kcal</p>
                    <p className="text-[9px] text-alert-crimson font-semibold font-mono">{w.peakHeartRate} BPM peak</p>
                  </div>
                </div>
              ))}
              {workouts.length === 0 && (
                <p className="text-center text-clinical-400 py-6">No workouts logged yet.</p>
              )}
            </div>

            {/* Log workout form */}
            <form onSubmit={handleAddWorkout} className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value)}
                  className="px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                >
                  {['Cardio', 'Jogging', 'Resistance', 'Yoga', 'Swimming'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>

                <input
                  type="number"
                  required
                  placeholder="Duration (m)"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Cals (kcal)"
                  value={calBurned}
                  onChange={(e) => setCalBurned(e.target.value)}
                  className="px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />

                <input
                  type="number"
                  placeholder="Peak HR (BPM)"
                  value={peakHr}
                  onChange={(e) => setPeakHr(e.target.value)}
                  className="px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-1.5 bg-clinical-850 hover:bg-clinical-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Log Active Session
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
