import React, { useState } from 'react';
import { ExerciseItem } from '../types';
import { XIcon } from './icons';

interface LogExerciseModalProps {
  // Fix: Update onSave prop to reflect that `date` is handled by the parent component.
  onSave: (exercise: Omit<ExerciseItem, 'id' | 'date'>) => void;
  onClose: () => void;
}

const LogExerciseModal: React.FC<LogExerciseModalProps> = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  const [caloriesBurned, setCaloriesBurned] = useState<number | ''>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const burnedCalories = Number(caloriesBurned);
    if (name.trim() && burnedCalories > 0) {
      onSave({ name, caloriesBurned: burnedCalories });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700">
            <XIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Log Exercise</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Exercise Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., Morning Run"
                required
              />
            </div>
            <div>
              <label htmlFor="caloriesBurned" className="block text-sm font-medium text-gray-700">Calories Burned (kcal)</label>
              <input
                type="number"
                id="caloriesBurned"
                value={caloriesBurned}
                onChange={(e) => setCaloriesBurned(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="e.g., 300"
                min="1"
                required
              />
            </div>
          </div>
          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 text-white font-semibold rounded-full hover:bg-blue-600 transition-colors"
            >
              Log Exercise
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogExerciseModal;
