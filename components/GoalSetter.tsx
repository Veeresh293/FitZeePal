import React, { useState, useEffect, useMemo } from 'react';
import { Goals, DailyGoals } from '../types';
import { CalendarDaysIcon } from './icons';

interface GoalSetterProps {
  currentDailyGoals: DailyGoals;
  onSave: (newGoals: DailyGoals) => void;
  onClose: () => void;
  isPremium: boolean;
}

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DEFAULT_GOALS: Goals = { calories: 2000, protein: 150, carbs: 200, fat: 70, mode: 'grams', proteinPercent: 30, carbsPercent: 40, fatPercent: 30, netCarbsMode: false };

const GoalSetter: React.FC<GoalSetterProps> = ({ currentDailyGoals, onSave, onClose, isPremium }) => {
  const [dailyGoals, setDailyGoals] = useState<DailyGoals>(currentDailyGoals);
  const [activeDay, setActiveDay] = useState<string>(new Date().toLocaleString('en-us', { weekday: 'long' }));
  const [isConfirming, setIsConfirming] = useState(false);
  
  const activeGoals = useMemo(() => dailyGoals[activeDay] || DEFAULT_GOALS, [dailyGoals, activeDay]);

  const updateActiveDayGoals = (newGoals: Partial<Goals>) => {
    setDailyGoals(prev => ({ ...prev, [activeDay]: { ...activeGoals, ...newGoals } }));
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
        updateActiveDayGoals({ [name]: checked });
    } else {
        const numValue = value === '' ? 0 : parseInt(value, 10);
        updateActiveDayGoals({ [name]: numValue });
    }
  };
  
  const handleModeChange = (mode: 'grams' | 'percentage') => {
    const current = activeGoals;
    if (mode === 'percentage' && current.calories > 0) {
        updateActiveDayGoals({
            mode,
            proteinPercent: Math.round(((current.protein * 4) / current.calories) * 100) || 0,
            carbsPercent: Math.round(((current.carbs * 4) / current.calories) * 100) || 0,
            fatPercent: Math.round(((current.fat * 9) / current.calories) * 100) || 0,
        });
    } else {
        updateActiveDayGoals({ mode });
    }
  };

  const applyToAll = () => {
    const newDailyGoals: DailyGoals = {};
    weekDays.forEach(day => { newDailyGoals[day] = activeGoals; });
    setDailyGoals(newDailyGoals);
    alert('Current goals applied to all days!');
  }

  const handleFinalSave = () => {
    const finalGoals: DailyGoals = {};
    Object.entries(dailyGoals).forEach(([day, goals]) => {
        let finalDayGoals = { ...goals };
        if (goals.mode === 'percentage') {
            finalDayGoals.protein = Math.round((goals.calories * (goals.proteinPercent / 100)) / 4);
            finalDayGoals.carbs = Math.round((goals.calories * (goals.carbsPercent / 100)) / 4);
            finalDayGoals.fat = Math.round((goals.calories * (goals.fatPercent / 100)) / 9);
        }
        finalGoals[day] = finalDayGoals;
    });
    onSave(finalGoals);
    setIsConfirming(false);
  };
  
  const totalPercent = activeGoals.proteinPercent + activeGoals.carbsPercent + activeGoals.fatPercent;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
        {isConfirming ? (
            <div className="text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Confirm Changes for {activeDay}?</h3>
                <div className="bg-gray-50 rounded-lg p-4 mb-4 text-left text-sm space-y-2">
                    <p><span className="font-semibold text-gray-600">Calories:</span> <span className="font-bold text-green-600">{activeGoals.calories} kcal</span></p>
                    {activeGoals.mode === 'grams' ? (
                        <>
                            <p><span className="font-semibold text-gray-600">Protein:</span> <span className="font-bold text-blue-600">{activeGoals.protein} g</span></p>
                            <p><span className="font-semibold text-gray-600">Carbs:</span> <span className="font-bold text-orange-600">{activeGoals.carbs} g</span></p>
                            <p><span className="font-semibold text-gray-600">Fat:</span> <span className="font-bold text-yellow-600">{activeGoals.fat} g</span></p>
                        </>
                    ) : (
                        <>
                            <p><span className="font-semibold text-gray-600">Protein:</span> <span className="font-bold text-blue-600">{activeGoals.proteinPercent}%</span></p>
                            <p><span className="font-semibold text-gray-600">Carbs:</span> <span className="font-bold text-orange-600">{activeGoals.carbsPercent}%</span></p>
                            <p><span className="font-semibold text-gray-600">Fat:</span> <span className="font-bold text-yellow-600">{activeGoals.fatPercent}%</span></p>
                        </>
                    )}
                </div>
                <p className="text-xs text-gray-500 mb-4">If you've edited other days, those changes will be saved too.</p>
                <div className="mt-6 flex justify-center space-x-3">
                    <button type="button" onClick={() => setIsConfirming(false)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors">Go Back</button>
                    <button type="button" onClick={handleFinalSave} className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">Confirm & Save</button>
                </div>
            </div>
        ) : (
          <>
            <div className="text-center mb-6">
                <CalendarDaysIcon className="w-8 h-8 mx-auto text-green-500 mb-2"/>
                <h2 className="text-2xl font-bold text-gray-800">Set Your Daily Goals</h2>
            </div>

            {isPremium ? (
                <div className="mb-4">
                    <div className="relative">
                        <div className="flex space-x-1 bg-gray-100 p-1 rounded-full text-sm overflow-x-auto">
                            {weekDays.map(day => (
                                <button key={day} onClick={() => setActiveDay(day)} className={`flex-shrink-0 w-1/4 sm:w-auto sm:flex-1 px-2 py-1.5 rounded-full font-semibold transition-colors ${activeDay === day ? 'bg-white shadow text-green-600' : 'text-gray-500 hover:bg-gray-200'}`}>
                                    {day.substring(0, 3)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-4">
                    <p className="text-sm text-yellow-800">✨ Upgrade to <span className="font-bold">Premium</span> to set different goals for each day!</p>
                </div>
            )}
            <form onSubmit={(e) => { e.preventDefault(); setIsConfirming(true); }}>
              <div>
                <label htmlFor="calories" className="block text-sm font-medium text-gray-700">Calories (kcal)</label>
                <input type="number" id="calories" name="calories" value={activeGoals.calories} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" min="0"/>
              </div>
              <div className="mt-4">
                <div className="flex justify-center bg-gray-100 rounded-full p-1">
                    <button type="button" onClick={() => handleModeChange('grams')} className={`w-full py-1.5 text-sm font-semibold rounded-full transition-colors ${activeGoals.mode === 'grams' ? 'bg-white shadow text-green-600' : 'text-gray-600 hover:bg-gray-200'}`}>Grams</button>
                    <button type="button" onClick={() => handleModeChange('percentage')} className={`w-full py-1.5 text-sm font-semibold rounded-full transition-colors ${activeGoals.mode === 'percentage' ? 'bg-white shadow text-green-600' : 'text-gray-600 hover:bg-gray-200'}`}>Percentage</button>
                </div>
              </div>
              <div className="space-y-4 mt-4">
                {activeGoals.mode === 'grams' ? (
                    <> {(['protein', 'carbs', 'fat'] as const).map((key) => (<div key={key}> <label htmlFor={key} className="block text-sm font-medium text-gray-700 capitalize">{key} (g)</label> <input type="number" id={key} name={key} value={activeGoals[key]} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" min="0"/> </div>))} </>
                ) : (
                  <>
                    <div className="my-4">
                        <div className="w-full bg-gray-200 rounded-full h-5 flex overflow-hidden text-white text-xs font-medium">
                            <div className="bg-blue-500 h-full flex items-center justify-center transition-all duration-300" style={{ width: `${activeGoals.proteinPercent}%` }}>
                                {activeGoals.proteinPercent > 10 ? `${activeGoals.proteinPercent}%` : ''}
                            </div>
                            <div className="bg-orange-500 h-full flex items-center justify-center transition-all duration-300" style={{ width: `${activeGoals.carbsPercent}%` }}>
                                {activeGoals.carbsPercent > 10 ? `${activeGoals.carbsPercent}%` : ''}
                            </div>
                            <div className="bg-yellow-500 h-full flex items-center justify-center transition-all duration-300" style={{ width: `${activeGoals.fatPercent}%` }}>
                                {activeGoals.fatPercent > 10 ? `${activeGoals.fatPercent}%` : ''}
                            </div>
                        </div>
                    </div>
                    {(['proteinPercent', 'carbsPercent', 'fatPercent'] as const).map((key) => (
                        <div key={key}>
                            <label htmlFor={key} className="block text-sm font-medium text-gray-700 capitalize">{key.replace('Percent', ' (%)')}</label>
                            <input type="number" id={key} name={key} value={activeGoals[key]} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" min="0"/>
                        </div>
                    ))}
                    {totalPercent !== 100 && (<p className="text-xs text-center text-orange-600 bg-orange-50 p-2 rounded-md">Percentages currently add up to {totalPercent}%. For best results, they should equal 100%.</p>)}
                  </>
                )}
              </div>
              {isPremium && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className="font-semibold text-gray-700">Track Net Carbs</span>
                        <div className="relative">
                            <input type="checkbox" name="netCarbsMode" checked={activeGoals.netCarbsMode} onChange={handleChange} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </div>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">When enabled, we'll subtract fiber from carbs. (Total Carbs - Fiber = Net Carbs)</p>
                </div>
              )}
              <div className="mt-8 flex justify-between items-center">
                <div>
                {isPremium && <button type="button" onClick={applyToAll} className="px-4 py-2 bg-gray-600 text-white text-xs font-semibold rounded-full hover:bg-gray-700 transition-colors">Apply to All Days</button>}
                </div>
                <div className="space-x-3">
                    <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors">Cancel</button>
                    <button type="submit" className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">Save</button>
                </div>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default GoalSetter;