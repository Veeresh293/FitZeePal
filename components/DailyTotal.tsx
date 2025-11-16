import React, { useState, useMemo } from 'react';
import { Goals, FoodItem, ExerciseItem, Meal, SubscriptionTier } from '../types';
import { PencilIcon, ShareIcon, DumbbellIcon, PlusCircleIcon, TrashIcon, ArrowDownTrayIcon, PlateIcon, SparklesIcon } from './icons';

interface DailyTotalProps {
  totals: {
    calories: number; protein: number; carbs: number; fat: number; fiber: number;
    caloriesBurned: number; netCalories: number;
  };
  goals: Goals;
  log: FoodItem[];
  exercises: ExerciseItem[];
  subscriptionTier: SubscriptionTier;
  onEditGoals: () => void;
  onEditItem: (id: string) => void;
  onLogExercise: () => void;
  onCreateFood: () => void;
  onDeleteExercise: (id: string) => void;
  onOpenMealPlanner: () => void;
}

const ProgressCircle: React.FC<{
    label: string; value: number; goal: number; size: number; strokeWidth: number; color: string; unit: string; isCalories?: boolean;
  }> = ({ label, value, goal, size, strokeWidth, color, unit, isCalories = false }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;
    const offset = circumference - (progress / 100) * circumference;
  
    return (
      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
            <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} className="stroke-gray-200" fill="transparent"/>
            <circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} className={`${color} transition-all duration-500 ease-out`} fill="transparent" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            {isCalories ? ( <> <span className="text-3xl font-extrabold text-gray-800">{Math.round(value)}</span> <span className="text-xs text-gray-500 -mt-1">{unit}</span> </> ) : ( <> <span className="text-xl font-bold text-gray-700">{Math.round(value)}</span> <span className="text-xs text-gray-500">{unit}</span> </> )}
          </div>
        </div>
        <p className="mt-2 text-sm font-semibold text-gray-600">{label}</p>
        {!isCalories && <p className="text-xs text-gray-500">Goal: {goal}{unit}</p>}
      </div>
    );
  };

const DailyTotal: React.FC<DailyTotalProps> = ({ totals, goals, log, exercises, subscriptionTier, onEditGoals, onEditItem, onLogExercise, onCreateFood, onDeleteExercise, onOpenMealPlanner }) => {
  const [showCopiedTooltip, setShowCopiedTooltip] = useState(false);
  const isPremium = subscriptionTier === 'premium' || subscriptionTier === 'premium+';
  const isPremiumPlus = subscriptionTier === 'premium+';

  const netCarbs = useMemo(() => totals.carbs - totals.fiber, [totals.carbs, totals.fiber]);

  const handleShare = async () => {
    const summaryText = `Today's FitZeePal Summary:\n- Net Calories: ${Math.round(totals.netCalories)} / ${goals.calories} kcal\n- Protein: ${Math.round(totals.protein)} / ${goals.protein} g\n- Carbs: ${Math.round(totals.carbs)} / ${goals.carbs} g\n- Fat: ${Math.round(totals.fat)} / ${goals.fat} g`;
    if (navigator.share) { try { await navigator.share({ title: "My FitZeePal Daily Summary", text: summaryText }); } catch (error) { console.error("Error sharing:", error); } } 
    else {
      try { await navigator.clipboard.writeText(summaryText); setShowCopiedTooltip(true); setTimeout(() => setShowCopiedTooltip(false), 2000); } 
      catch (error) { console.error("Error copying to clipboard:", error); alert("Failed to copy summary to clipboard."); }
    }
  };

  const handleExport = () => {
    const headers = "Meal,Name,Calories,Protein(g),Carbs(g),Fat(g),Fiber(g)";
    const csvContent = log.map(item => `${item.meal || 'Snacks'},"${item.name.replace(/"/g, '""')}",${item.calories},${item.protein},${item.carbs},${item.fat},${item.fiber || 0}`).join('\n');
    const blob = new Blob([headers + '\n' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `fitzeepal_log_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };
  
  const groupedLog = useMemo(() => {
    if (!isPremium) return { 'Logged Items': log };
    const mealOrder: Meal[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
    const groups = log.reduce((acc, item) => {
        const meal = item.meal || 'Snacks';
        if (!acc[meal]) acc[meal] = [];
        acc[meal].push(item);
        return acc;
    }, {} as Record<Meal, FoodItem[]>);
    
    const sortedGroups: Record<string, FoodItem[]> = {};
    mealOrder.forEach(meal => {
        if (groups[meal]) sortedGroups[meal] = groups[meal];
    });

    const mealWithNoCategory = groups['Snacks'] ? groups['Snacks'].filter(item => !item.meal) : [];
    if(mealWithNoCategory.length > 0) {
      if(!sortedGroups['Snacks']) sortedGroups['Snacks'] = [];
      sortedGroups['Snacks'].push(...mealWithNoCategory);
    }
    
    return sortedGroups;
  }, [log, isPremium]);

  const calculateMealMacros = (items: FoodItem[]) => {
    return items.reduce((acc, item) => ({
      protein: acc.protein + item.protein,
      carbs: acc.carbs + (goals.netCarbsMode ? (item.carbs - (item.fiber || 0)) : item.carbs),
      fat: acc.fat + item.fat
    }), { protein: 0, carbs: 0, fat: 0 });
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-700">Today's Intake</h2>
        <div className="flex items-center space-x-2">
            <div className="relative">
                <button onClick={handleShare} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors" aria-label="Share daily summary"> <ShareIcon className="w-5 h-5" /> </button>
                {showCopiedTooltip && <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg">Copied!</div>}
            </div>
            <button onClick={onEditGoals} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors" aria-label="Edit goals"> <PencilIcon className="w-5 h-5" /> </button>
        </div>
      </div>
      
      <div className="flex justify-center mb-4 text-center">
        <div>
            <ProgressCircle label="Net Calories" value={totals.netCalories} goal={goals.calories} size={140} strokeWidth={12} color="stroke-green-500" unit="kcal" isCalories={true}/>
            <div className="text-xs text-gray-500 mt-2 grid grid-cols-3 gap-1 items-center px-4">
                <div className="text-right">{Math.round(totals.calories)}<br/>Eaten</div>
                <div className="text-2xl font-bold text-gray-400">-</div>
                <div className="text-left">{Math.round(totals.caloriesBurned)}<br/>Burned</div>
            </div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6">
        <ProgressCircle label="Protein" value={totals.protein} goal={goals.protein} size={90} strokeWidth={8} color="stroke-blue-500" unit="g"/>
        <ProgressCircle label={goals.netCarbsMode ? "Net Carbs" : "Carbs"} value={goals.netCarbsMode ? netCarbs : totals.carbs} goal={goals.carbs} size={90} strokeWidth={8} color="stroke-orange-500" unit="g"/>
        <ProgressCircle label="Fat" value={totals.fat} goal={goals.fat} size={90} strokeWidth={8} color="stroke-yellow-500" unit="g"/>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <button onClick={onLogExercise} className="flex items-center justify-center w-full px-4 py-2 bg-blue-50 text-blue-700 font-semibold rounded-full hover:bg-blue-100 transition-colors"> <DumbbellIcon className="w-5 h-5 mr-2" /> Log Exercise </button>
        <button onClick={onCreateFood} className="flex items-center justify-center w-full px-4 py-2 bg-green-50 text-green-700 font-semibold rounded-full hover:bg-green-100 transition-colors"> <PlusCircleIcon className="w-5 h-5 mr-2" /> Create Food </button>
      </div>

      {isPremium && (
         <div className="grid grid-cols-2 gap-3 mb-6">
            {isPremiumPlus && <button onClick={onOpenMealPlanner} className="flex items-center justify-center w-full px-4 py-2 bg-purple-50 text-purple-700 font-semibold rounded-full hover:bg-purple-100 transition-colors"> <PlateIcon className="w-5 h-5 mr-2" /> Meal Planner </button>}
            <button onClick={handleExport} className={`flex items-center justify-center w-full px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-full hover:bg-gray-200 transition-colors ${isPremiumPlus ? 'col-span-1' : 'col-span-2'}`}> <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> Export CSV </button>
         </div>
      )}

      {(log.length > 0 || exercises.length > 0) && (
        <div className="pt-4 border-t border-gray-200">
            {log.length > 0 && Object.entries(groupedLog).map(([meal, items]) => {
                const mealMacros = isPremium ? calculateMealMacros(items) : null;
                return (
                    <div key={meal} className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                           <h3 className="text-md font-semibold text-gray-600 flex items-center">{meal}</h3>
                           {isPremium && mealMacros && (
                                <div className="flex items-center space-x-2 text-xs">
                                    <span className="font-bold text-blue-500">{Math.round(mealMacros.protein)}p</span>
                                    <span className="font-bold text-orange-500">{Math.round(mealMacros.carbs)}c</span>
                                    <span className="font-bold text-yellow-500">{Math.round(mealMacros.fat)}f</span>
                                </div>
                           )}
                        </div>
                        <div className="space-y-1 max-h-40 overflow-y-auto pr-2">
                            {items.map((item) => (
                                <button key={item.id} onClick={() => onEditItem(item.id)} className="w-full flex justify-between items-center p-2 rounded-md hover:bg-gray-100 transition-colors text-left">
                                    <span className="text-sm text-gray-700 capitalize font-medium">{item.name}</span>
                                    <span className="text-sm font-bold text-gray-800">{Math.round(item.calories)} kcal</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )
            })}
            {exercises.length > 0 && (<>
                <h3 className="text-md font-semibold text-gray-600 mb-2">Exercises</h3>
                <div className="space-y-1 max-h-32 overflow-y-auto pr-2">
                    {exercises.map((exercise) => (
                        <div key={exercise.id} className="w-full flex justify-between items-center p-2 rounded-md hover:bg-gray-50 text-left">
                            <span className="text-sm text-gray-700 capitalize font-medium">{exercise.name}</span>
                            <div className="flex items-center">
                                <span className="text-sm font-bold text-blue-600">{Math.round(exercise.caloriesBurned)} kcal</span>
                                <button onClick={() => onDeleteExercise(exercise.id)} className="ml-2 p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full"> <TrashIcon className="w-4 h-4" /> </button>
                            </div>
                        </div>
                    ))}
                </div>
            </>)}
        </div>
      )}
    </div>
  );
};

export default DailyTotal;