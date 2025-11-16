import React, { useState } from 'react';
import { FoodItem } from '../types';
import { XIcon } from './icons';

interface CustomFoodModalProps {
  // Fix: Update onSave prop to reflect that `date` is handled by the parent component.
  onSave: (food: Omit<FoodItem, 'id' | 'isCustom' | 'date'>) => void;
  onClose: () => void;
}

const CustomFoodModal: React.FC<CustomFoodModalProps> = ({ onSave, onClose }) => {
  const [food, setFood] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0 });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFood(prev => ({ ...prev, [name]: name === 'name' ? value : (value === '' ? 0 : parseFloat(value)) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (food.name.trim() && food.calories >= 0) {
      onSave(food);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700">
          <XIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Create Custom Food</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Food Name</label>
              <input type="text" id="name" name="name" value={food.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="e.g., Grandma's Lasagna" required/>
            </div>
            {['calories', 'protein', 'carbs', 'fat'].map(key => (
              <div key={key}>
                <label htmlFor={key} className="block text-sm font-medium text-gray-700 capitalize">{key} ({key === 'calories' ? 'kcal' : 'g'})</label>
                <input type="number" id={key} name={key} value={food[key as keyof typeof food]} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" min="0" step="0.1"/>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">Save & Log</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomFoodModal;
