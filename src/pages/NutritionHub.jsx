import React, { useState } from 'react';
import { useHealth } from '../context/HealthContext';
import { Apple, Plus, Droplets, Award, Flame, Coffee, Compass } from 'lucide-react';

export default function NutritionHub() {
  const { nutrition, setNutrition, user } = useHealth();
  const [waterAdd, setWaterAdd] = useState(250);
  
  // Input form states
  const [calInput, setCalInput] = useState('');
  const [proteinInput, setProteinInput] = useState('');
  const [carbsInput, setCarbsInput] = useState('');
  const [fatsInput, setFatsInput] = useState('');

  const handleAddWater = (amount) => {
    setNutrition(prev => ({
      ...prev,
      waterIntake: prev.waterIntake + amount
    }));
  };

  const handleResetWater = () => {
    setNutrition(prev => ({ ...prev, waterIntake: 0 }));
  };

  const handleLogNutrition = (e) => {
    e.preventDefault();
    if (!calInput) return;

    setNutrition(prev => ({
      ...prev,
      calories: prev.calories + parseInt(calInput),
      protein: prev.protein + (proteinInput ? parseInt(proteinInput) : 0),
      carbs: prev.carbs + (carbsInput ? parseInt(carbsInput) : 0),
      fats: prev.fats + (fatsInput ? parseInt(fatsInput) : 0)
    }));

    setCalInput('');
    setProteinInput('');
    setCarbsInput('');
    setFatsInput('');
  };

  // Determine personalized diet plan recommendations based on active profile conditions
  const getDietPlan = () => {
    const conditions = user?.profile?.conditions || [];
    
    if (conditions.some(c => c.toLowerCase().includes('hiv'))) {
      return {
        title: 'Immunological Support & High Protein Diet',
        description: 'Designed to combat lean body mass loss, strengthen the immune barrier, and support ongoing antiretroviral therapy.',
        rules: [
          'High Protein Intake: Build lean muscle mass with poultry, fish, eggs, and legumes.',
          'Food Safety: Always consume fully cooked foods and purified water to avoid opportunistic infections.',
          'Micronutrients: Integrate citrus fruits, leafy greens, and zinc-rich seeds.'
        ],
        meals: {
          breakfast: 'Scrambled eggs with spinach, avocado, and toasted whole grain bread.',
          lunch: 'Grilled salmon fillet with quinoa and steamed broccoli.',
          dinner: 'Lentil stew with shredded chicken breast and baked sweet potatoes.'
        }
      };
    }
    
    if (conditions.some(c => c.toLowerCase().includes('malaria'))) {
      return {
        title: 'Febrile Recovery & Carbohydrate-Fluid Plan',
        description: 'Aims to replenish glycogen depletion, combat high fever fluid losses, and reduce liver stress.',
        rules: [
          'Aggressive Hydration: Replace fluid and electrolytes lost due to fevers and sweating.',
          'Simple Carbohydrates: Provide energy via easy-to-digest starches (rice, porridge).',
          'Liver Support: Avoid heavy fats, spices, and alcohol while liver clears toxins.'
        ],
        meals: {
          breakfast: 'Oatmeal porridge sweetened with honey, topped with sliced bananas.',
          lunch: 'Chicken vegetable noodle soup with crackers.',
          dinner: 'Steamed white rice with boiled chicken breast and light vegetable broth.'
        }
      };
    }

    if (conditions.some(c => c.toLowerCase().includes('typhoid'))) {
      return {
        title: 'Gastrointestinal Low-Residue Recovery Diet',
        description: 'Focuses on minimizing intestinal irritation, preventing gastrointestinal perforations, and providing soft calories.',
        rules: [
          'Low Fiber / Soft Foods: Avoid raw vegetables, nuts, or whole grains to spare intestinal walls.',
          'Hydration & Liquids: Sip electrolyte fluids, barley water, and clear fruit juices.',
          'Small Frequent Meals: Reduce digestive loads by eating 6 times daily in smaller portions.'
        ],
        meals: {
          breakfast: 'Mashed banana with soft boiled egg and white toast.',
          lunch: 'Boiled mashed potatoes mixed with carrot puree and clear chicken broth.',
          dinner: 'Soft-cooked rice (congee) with pureed lentils and cooked zucchini.'
        }
      };
    }

    // Default healthy plan
    return {
      title: 'Balanced Cardiovascular & Metabolic Wellness Plan',
      description: 'Maintains optimal blood glucose stability, muscular maintenance, and cellular repair processes.',
      rules: [
        'Balanced Macros: target 40% clean carbs, 30% lean proteins, 30% healthy monounsaturated fats.',
        'High Dietary Fiber: Eat at least 25g of fiber daily to protect cardiac and colon health.',
        'Antioxidant Rich: 5 daily servings of colorful vegetables and berries.'
      ],
      meals: {
        breakfast: 'Greek yogurt parfait with mixed berries, chia seeds, and honey.',
        lunch: 'Quinoa bowl with grilled turkey breast, mixed greens, and olive oil dressing.',
        dinner: 'Baked cod fish with roasted asparagus and sweet potato wedges.'
      }
    };
  };

  const dietPlan = getDietPlan();

  // Water intake percentages
  const waterTarget = 3000; // ml
  const waterPercent = Math.min(100, Math.round((nutrition.waterIntake / waterTarget) * 100));

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-display font-bold text-clinical-900">Nutrition & Hydration Hub</h2>
        <p className="text-xs text-clinical-500">Track hydration logs, calorie distributions, and tailored diet plans</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* HYDRATION WATER MODULE */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <div className="p-1 bg-health-50 rounded-lg text-health-600">
                <Droplets size={16} />
              </div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">Daily Hydration Track</h3>
            </div>

            {/* Visual Glass Representation */}
            <div className="flex justify-center items-center py-6">
              <div className="relative w-28 h-40 border-4 border-clinical-200 rounded-b-xl rounded-t-sm overflow-hidden bg-clinical-50 shadow-inner flex items-end">
                {/* Fluid filler */}
                <div 
                  className="bg-sky-400 w-full transition-all duration-500 ease-out relative"
                  style={{ height: `${waterPercent}%` }}
                >
                  {/* Bubble animations */}
                  {waterPercent > 0 && (
                    <div className="absolute inset-0 overflow-hidden">
                      <span className="absolute bottom-2 left-1/4 w-2.5 h-2.5 bg-white/30 rounded-full animate-bounce" />
                      <span className="absolute bottom-6 left-2/3 w-1.5 h-1.5 bg-white/20 rounded-full animate-ping" />
                      <span className="absolute bottom-12 left-1/2 w-2 h-2 bg-white/30 rounded-full animate-bounce" />
                    </div>
                  )}
                </div>
                
                {/* Float details */}
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                  <span className={`text-xl font-display font-extrabold ${waterPercent > 50 ? 'text-white' : 'text-clinical-800'}`}>
                    {nutrition.waterIntake}
                  </span>
                  <span className={`text-[10px] font-medium ${waterPercent > 50 ? 'text-white/80' : 'text-clinical-500'}`}>
                    / {waterTarget} ml
                  </span>
                </div>
              </div>
            </div>

            {/* Quick buttons */}
            <div className="flex gap-2 justify-center mb-4">
              <button 
                onClick={() => handleAddWater(250)}
                className="py-1.5 px-3 bg-health-50 hover:bg-health-100 text-health-700 text-xs font-semibold rounded-lg transition-colors border border-health-200 cursor-pointer"
              >
                +250ml Glass
              </button>
              <button 
                onClick={() => handleAddWater(500)}
                className="py-1.5 px-3 bg-health-50 hover:bg-health-100 text-health-700 text-xs font-semibold rounded-lg transition-colors border border-health-200 cursor-pointer"
              >
                +500ml Bottle
              </button>
              <button 
                onClick={handleResetWater}
                className="py-1.5 px-2 bg-clinical-100 hover:bg-clinical-200 text-clinical-600 text-xs rounded-lg transition-colors cursor-pointer"
                title="Reset Hydration Count"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-3 flex gap-2">
            <Award size={16} className="text-alert-emerald shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] font-bold text-clinical-900">Hydration Progress: {waterPercent}%</p>
              <p className="text-[9px] text-clinical-500 mt-0.5">Staying fully hydrated assists the body in flushing metabolic waste.</p>
            </div>
          </div>
        </div>

        {/* CALORIE & MACROS LOGGING */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
              <div className="p-1 bg-health-50 rounded-lg text-health-600">
                <Flame size={16} />
              </div>
              <h3 className="text-sm font-bold text-clinical-900 font-display">Macro & Calorie Tracker</h3>
            </div>

            {/* Progress Rings/Summary */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-3.5 text-center">
                <p className="text-[10px] font-semibold text-clinical-500 uppercase">Logged Calories</p>
                <p className="text-2xl font-display font-extrabold text-clinical-850 mt-1">{nutrition.calories} <span className="text-xs font-medium">kcal</span></p>
              </div>

              <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-3.5 flex flex-col justify-center gap-1.5 text-xs text-clinical-700">
                <div className="flex justify-between font-mono">
                  <span>Protein:</span>
                  <span className="font-bold">{nutrition.protein}g</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Carbs:</span>
                  <span className="font-bold">{nutrition.carbs}g</span>
                </div>
                <div className="flex justify-between font-mono">
                  <span>Fats:</span>
                  <span className="font-bold">{nutrition.fats}g</span>
                </div>
              </div>
            </div>

            {/* Input form */}
            <form onSubmit={handleLogNutrition} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-semibold text-clinical-600 mb-1">Add Calories (kcal)</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 350"
                  value={calInput}
                  onChange={(e) => setCalInput(e.target.value)}
                  className="block w-full px-3 py-2 text-xs bg-clinical-50 border border-clinical-200 rounded-xl focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">Protein (g)</label>
                  <input
                    type="number"
                    placeholder="25"
                    value={proteinInput}
                    onChange={(e) => setProteinInput(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    placeholder="40"
                    value={carbsInput}
                    onChange={(e) => setCarbsInput(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-semibold text-clinical-500 mb-1">Fats (g)</label>
                  <input
                    type="number"
                    placeholder="10"
                    value={fatsInput}
                    onChange={(e) => setFatsInput(e.target.value)}
                    className="block w-full px-2 py-1.5 text-xs bg-clinical-50 border border-clinical-200 rounded-lg focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-health-600 hover:bg-health-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Log Meal Macros
              </button>
            </form>
          </div>
        </div>

        {/* DIET RECOMMENDATIONS PLAN */}
        <div className="bg-white border border-clinical-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-4 border-b border-clinical-100 pb-3">
            <div className="p-1 bg-health-50 rounded-lg text-health-600">
              <Compass size={16} />
            </div>
            <h3 className="text-sm font-bold text-clinical-900 font-display">Personalized Diet Recommendations</h3>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[9px] font-bold bg-health-50 text-health-600 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Condition-Targeted Meal plan
              </span>
              <h4 className="text-sm font-bold text-clinical-900 mt-2">{dietPlan.title}</h4>
              <p className="text-xs text-clinical-500 mt-1 leading-relaxed">{dietPlan.description}</p>
            </div>

            {/* Rules list */}
            <div className="bg-clinical-50 border border-clinical-200 rounded-xl p-3.5 space-y-2.5">
              <p className="text-[10px] font-bold text-clinical-900 uppercase tracking-wider">Therapeutic Principles</p>
              <ul className="text-xs text-clinical-700 space-y-1.5 list-disc pl-4">
                {dietPlan.rules.map((rule, idx) => (
                  <li key={idx} className="leading-normal">{rule}</li>
                ))}
              </ul>
            </div>

            {/* Menu breakdown */}
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-clinical-900 uppercase tracking-wider">Suggested Daily Menu</p>
              
              <div className="border border-clinical-200 rounded-xl divide-y divide-clinical-150 overflow-hidden text-xs">
                <div className="p-2.5 flex items-start gap-2">
                  <span className="font-bold text-clinical-850 w-16 shrink-0 font-display uppercase text-[9px] mt-0.5">Breakfast</span>
                  <span className="text-clinical-600">{dietPlan.meals.breakfast}</span>
                </div>
                <div className="p-2.5 flex items-start gap-2">
                  <span className="font-bold text-clinical-850 w-16 shrink-0 font-display uppercase text-[9px] mt-0.5">Lunch</span>
                  <span className="text-clinical-600">{dietPlan.meals.lunch}</span>
                </div>
                <div className="p-2.5 flex items-start gap-2">
                  <span className="font-bold text-clinical-850 w-16 shrink-0 font-display uppercase text-[9px] mt-0.5">Dinner</span>
                  <span className="text-clinical-600">{dietPlan.meals.dinner}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
