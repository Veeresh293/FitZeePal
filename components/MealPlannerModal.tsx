
import React from 'react';
import { XIcon } from './icons';
// FIX: Import SubscriptionTier to use in props
import { SubscriptionTier } from '../types';

interface MealPlannerModalProps {
  onClose: () => void;
  // FIX: Add subscriptionTier to props to match usage in App.tsx
  subscriptionTier: SubscriptionTier;
}

const MealPlannerModal: React.FC<MealPlannerModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700">
          <XIcon className="w-6 h-6" />
        </button>
        <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Meal Planner (Premium+)</h2>
            <p className="text-gray-600 mb-6">Plan your week, discover recipes, and generate grocery lists with ease.</p>
            <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-4 mb-6 text-left">
                <p className="font-bold">Feature Coming Soon!</p>
                <p>This is a preview of the upcoming Meal Planner. Stay tuned for updates!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                <div className="bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold mb-2">Monday</h3>
                    <p className="text-sm text-gray-600">- Oatmeal with Berries</p>
                    <p className="text-sm text-gray-600">- Chicken Salad</p>
                    <p className="text-sm text-gray-600">- Salmon with Asparagus</p>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold mb-2">Tuesday</h3>
                     <p className="text-sm text-gray-500 italic">Plan your meals...</p>
                </div>
                <div className="bg-gray-100 p-4 rounded-lg">
                    <h3 className="font-bold mb-2">Wednesday</h3>
                    <p className="text-sm text-gray-500 italic">Plan your meals...</p>
                </div>
            </div>
             <div className="mt-8">
                <button className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">
                    Generate Grocery List
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MealPlannerModal;
