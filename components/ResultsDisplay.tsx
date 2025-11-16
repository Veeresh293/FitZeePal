import React, { useState } from 'react';
import { FoodItem, Meal } from '../types';
import { PlusIcon, RefreshIcon, CheckIcon } from './icons';

interface ResultsDisplayProps {
  items: FoodItem[];
  onAddToLog: (item: FoodItem, meal: Meal) => void;
  onRetake: () => void;
}

const NutrientDisplay: React.FC<{ label: string; value: number; unit: string; color: string }> = ({ label, value, unit, color }) => (
    <div className="bg-gray-50 rounded-lg p-2 text-center">
      <p className={`text-xs font-semibold ${color}`}>{label}</p>
      <p className="text-sm font-bold text-gray-800">
        {value ? Math.round(value) : 0}
        <span className="font-normal text-gray-500 ml-1">{unit}</span>
      </p>
    </div>
  );

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ items, onAddToLog, onRetake }) => {
  const [addedItems, setAddedItems] = useState<string[]>([]);
  const [itemToLog, setItemToLog] = useState<FoodItem | null>(null);

  const handleAddClick = (item: FoodItem) => {
    setItemToLog(item);
  };
  
  const handleMealSelect = (meal: Meal) => {
    if (itemToLog) {
      onAddToLog(itemToLog, meal);
      setAddedItems(prev => [...prev, itemToLog.name]);
      setItemToLog(null);
    }
  };

  const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);

  return (
    <div className="w-full max-w-lg mx-auto p-4">
      {itemToLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 shadow-xl text-center">
                <h3 className="text-lg font-bold mb-4">Add "{itemToLog.name}" to which meal?</h3>
                <div className="grid grid-cols-2 gap-3">
                    {(['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as Meal[]).map(meal => (
                        <button key={meal} onClick={() => handleMealSelect(meal)} className="px-4 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">{meal}</button>
                    ))}
                </div>
                <button onClick={() => setItemToLog(null)} className="mt-4 text-sm text-gray-600 hover:underline">Cancel</button>
            </div>
        </div>
      )}

      <h2 className="text-2xl font-bold text-center text-gray-800 mb-4">Analysis Complete!</h2>
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-center">
        <p className="text-lg text-green-800">Total Estimated Calories</p>
        <p className="text-4xl font-extrabold text-green-600">{Math.round(totalCalories)}</p>
      </div>
      
      <div className="space-y-4">
        {items.map((item, index) => {
            const isAdded = addedItems.includes(item.name);
            return (
                <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                        <p className="font-bold text-lg capitalize text-gray-700 mr-4">{item.name}</p>
                        {isAdded ? (
                            <button disabled className="flex-shrink-0 flex items-center justify-center px-3 py-1.5 text-sm font-semibold text-green-700 bg-green-100 rounded-full cursor-not-allowed">
                                <CheckIcon className="w-4 h-4 mr-1.5" /> Added
                            </button>
                        ) : (
                            <button onClick={() => handleAddClick(item)} className="flex-shrink-0 flex items-center justify-center px-3 py-1.5 text-sm font-semibold text-white bg-green-500 rounded-full hover:bg-green-600 transition-colors">
                                <PlusIcon className="w-4 h-4 mr-1.5" /> Add
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <NutrientDisplay label="Calories" value={item.calories} unit="kcal" color="text-green-600" />
                        <NutrientDisplay label="Protein" value={item.protein} unit="g" color="text-blue-500" />
                        <NutrientDisplay label="Carbs" value={item.carbs} unit="g" color="text-orange-500" />
                        <NutrientDisplay label="Fat" value={item.fat} unit="g" color="text-yellow-500" />
                    </div>
                     {item.fiber && <div className="mt-2 text-xs text-gray-500 text-center col-span-2 md:col-span-4">Fiber: {Math.round(item.fiber)}g</div>}
                </div>
            )
        })}
      </div>

      <div className="mt-8 flex justify-center">
        <button onClick={onRetake} className="flex items-center px-6 py-3 bg-gray-700 text-white font-semibold rounded-full hover:bg-gray-800 transition-colors">
          <RefreshIcon className="w-5 h-5 mr-2" /> New Scan
        </button>
      </div>
    </div>
  );
};

export default ResultsDisplay;
