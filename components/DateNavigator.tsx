import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

interface DateNavigatorProps {
  currentDate: Date;
  onDateChange: (newDate: Date) => void;
}

const formatDate = (date: Date): string => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};

const DateNavigator: React.FC<DateNavigatorProps> = ({ currentDate, onDateChange }) => {
  const changeDay = (amount: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + amount);
    onDateChange(newDate);
  };

  return (
    <div className="w-full max-w-2xl bg-white p-2 rounded-xl shadow-md mb-4 flex items-center justify-between">
      <button onClick={() => changeDay(-1)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors" aria-label="Previous day">
        <ChevronLeftIcon className="w-6 h-6" />
      </button>
      <div className="text-center">
        <p className="text-lg font-bold text-gray-800">{formatDate(currentDate)}</p>
        <p className="text-xs text-gray-500">{currentDate.toLocaleDateString('en-US', { weekday: 'long' })}</p>
      </div>
      <button onClick={() => changeDay(1)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors" aria-label="Next day">
        <ChevronRightIcon className="w-6 h-6" />
      </button>
    </div>
  );
};

export default DateNavigator;
