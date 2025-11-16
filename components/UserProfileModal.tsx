
import React, { useState } from 'react';
import { UserProfile, SubscriptionTier } from '../types';
import { XIcon, SparklesIcon, InformationCircleIcon } from './icons';

interface UserProfileModalProps {
  currentUserProfile: UserProfile;
  onSave: (newProfile: UserProfile) => void;
  onClose: () => void;
  onInitiateUpgrade: (profile: UserProfile) => void;
}

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const tierDetails: Record<SubscriptionTier, { name: string; price: string; description: string }> = {
    free: { name: 'Free', price: '$0', description: 'Basic logging & community.' },
    premium: { name: 'Premium', price: '$1/mo', description: 'Advanced goals, deeper insights, ad-free.' },
    'premium+': { name: 'Premium+', price: '$2.99/mo', description: 'All Premium features, plus guided planning.' },
};
const tierLevels: Record<SubscriptionTier, number> = { free: 0, premium: 1, 'premium+': 2 };

const UserProfileModal: React.FC<UserProfileModalProps> = ({ currentUserProfile, onSave, onClose, onInitiateUpgrade }) => {
  const [profile, setProfile] = useState<UserProfile>(currentUserProfile);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isChecked = (e.target as HTMLInputElement).checked;

    setProfile(prev => ({ 
        ...prev, 
        [name]: type === 'checkbox'
            ? isChecked
            : name === 'age' 
                ? (value === '' ? '' : parseInt(value, 10)) 
                : value 
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const currentLevel = tierLevels[currentUserProfile.subscriptionTier];
    const newLevel = tierLevels[profile.subscriptionTier];

    if (newLevel > currentLevel) {
        onInitiateUpgrade(profile);
    } else {
        onSave(profile);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700">
            <XIcon className="w-6 h-6" />
        </button>
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">My Profile</h2>
        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto pr-2">
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
              <input type="text" id="name" name="name" value={profile.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-gray-700">Age</label>
              <input type="number" id="age" name="age" value={profile.age} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="Your age" min="0"/>
            </div>
            <div>
              <label htmlFor="bloodGroup" className="block text-sm font-medium text-gray-700">Blood Group</label>
              <select id="bloodGroup" name="bloodGroup" value={profile.bloodGroup} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm">
                <option value="">Select...</option>
                {bloodGroups.map(group => (<option key={group} value={group}>{group}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="allergies" className="block text-sm font-medium text-gray-700">Allergies</label>
              <textarea id="allergies" name="allergies" value={profile.allergies} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" placeholder="e.g., Peanuts, Shellfish" rows={3}/>
            </div>
            <div className="pt-4 border-t">
                 <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <SparklesIcon className="w-5 h-5 mr-2 text-yellow-500" /> Subscription Tier
                 </label>
                 <div className="space-y-2">
                    {(Object.keys(tierDetails) as SubscriptionTier[]).map(tier => (
                        <label key={tier} className={`relative flex p-3 rounded-lg border cursor-pointer transition-all ${profile.subscriptionTier === tier ? 'bg-green-50 border-green-400 shadow-md' : 'bg-gray-50 border-gray-200 hover:border-gray-300'}`}>
                            <input type="radio" name="subscriptionTier" value={tier} checked={profile.subscriptionTier === tier} onChange={handleChange} className="sr-only" />
                            <div className="flex-grow">
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-gray-800 capitalize">{tierDetails[tier].name}</span>
                                    <span className={`font-bold ${profile.subscriptionTier === tier ? 'text-green-600' : 'text-gray-600'}`}>{tierDetails[tier].price}</span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{tierDetails[tier].description}</p>
                            </div>
                        </label>
                    ))}
                 </div>
            </div>
            {profile.subscriptionTier !== 'free' && (
                <div className="pt-4 border-t">
                    <label className="flex items-center justify-between cursor-pointer">
                        <span className="font-semibold text-gray-700">Enable Intermittent Fasting</span>
                        <div className="relative">
                            <input type="checkbox" name="isFastingEnabled" checked={profile.isFastingEnabled || false} onChange={handleChange} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500"></div>
                        </div>
                    </label>
                    {profile.isFastingEnabled && (
                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="eatingWindowStart" className="block text-sm font-medium text-gray-700">Start</label>
                                <input type="time" id="eatingWindowStart" name="eatingWindowStart" value={profile.eatingWindowStart || '12:00'} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div>
                                <label htmlFor="eatingWindowEnd" className="block text-sm font-medium text-gray-700">End</label>
                                <input type="time" id="eatingWindowEnd" name="eatingWindowEnd" value={profile.eatingWindowEnd || '20:00'} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                        </div>
                    )}
                </div>
            )}
          </div>
          <div className="mt-8 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">
                {tierLevels[profile.subscriptionTier] > tierLevels[currentUserProfile.subscriptionTier] ? 'Upgrade' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserProfileModal;
