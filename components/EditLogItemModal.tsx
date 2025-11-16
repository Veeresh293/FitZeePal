import React, { useState } from 'react';
import { FoodItem, Meal } from '../types';
import { TrashIcon, XIcon } from './icons';

interface EditLogItemModalProps {
  item: FoodItem;
  onSave: (updatedItem: FoodItem) => void;
  onDelete: () => void;
  onClose: () => void;
  isPremium: boolean;
}

const EditLogItemModal: React.FC<EditLogItemModalProps> = ({ item, onSave, onDelete, onClose, isPremium }) => {
  const [editedItem, setEditedItem] = useState<FoodItem>(item);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditedItem(prev => ({ ...prev, [name]: name.match(/calories|protein|carbs|fat|fiber/) ? (value === '' ? 0 : parseFloat(value)) : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(editedItem);
  };

  const handleDelete = () => { onDelete(); };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 p-1 text-gray-400 hover:text-gray-700"> <XIcon className="w-6 h-6" /> </button>
        {isConfirmingDelete ? (
            <div className="text-center">
                <h3 className="text-xl font-bold text-gray-800 mb-2">Are you sure?</h3>
                <p className="text-gray-600 mb-6">This will permanently remove <span className="font-semibold capitalize">{item.name}</span> from your log.</p>
                <div className="flex justify-center space-x-3">
                    <button type="button" onClick={() => setIsConfirmingDelete(false)} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors"> Cancel </button>
                    <button type="button" onClick={handleDelete} className="px-6 py-2 bg-red-500 text-white font-semibold rounded-full hover:bg-red-600 transition-colors"> Delete </button>
                </div>
            </div>
        ) : (
            <>
                <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center capitalize">Edit {item.name}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {isPremium && (
                            <div>
                                <label htmlFor="meal" className="block text-sm font-medium text-gray-700">Meal</label>
                                <select name="meal" id="meal" value={editedItem.meal} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm">
                                    {(['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as Meal[]).map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                        )}
                        {(['calories', 'protein', 'carbs', 'fat', 'fiber'] as const).map((key) => (
                            <div key={key}>
                                <label htmlFor={key} className="block text-sm font-medium text-gray-700 capitalize"> {key} ({key === 'calories' ? 'kcal' : 'g'}) </label>
                                <input type="number" id={key} name={key} value={editedItem[key] || 0} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm" min="0" step="0.1" />
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 flex justify-between items-center">
                        <button type="button" onClick={() => setIsConfirmingDelete(true)} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full transition-colors" aria-label="Delete item"> <TrashIcon className="w-6 h-6" /> </button>
                        <div className="space-x-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-full hover:bg-gray-300 transition-colors"> Cancel </button>
                            <button type="submit" className="px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors"> Save Changes </button>
                        </div>
                    </div>
                </form>
            </>
        )}
      </div>
    </div>
  );
};

export default EditLogItemModal;
