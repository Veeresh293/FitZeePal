import React, { useState, useEffect } from 'react';
import { ClockIcon } from './icons';

interface FastingTrackerProps {
  settings: {
    eatingWindowStart?: string;
    eatingWindowEnd?: string;
  };
}

const parseTime = (timeStr: string): Date => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
};

const formatDuration = (ms: number) => {
    if (ms < 0) ms = 0;
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const FastingTracker: React.FC<FastingTrackerProps> = ({ settings }) => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timerId = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timerId);
    }, []);

    const { eatingWindowStart, eatingWindowEnd } = settings;

    if (!eatingWindowStart || !eatingWindowEnd) {
        return null;
    }

    const startEatingTime = parseTime(eatingWindowStart);
    const endEatingTime = parseTime(eatingWindowEnd);

    // Handle overnight eating windows later if needed. Assume same-day for now.
    if (endEatingTime <= startEatingTime) {
        // Simple fallback for invalid time range
        return (
            <div className="mt-6 bg-white p-4 rounded-xl shadow-md text-red-500 text-center">
                Invalid eating window: End time must be after start time.
            </div>
        );
    }
    
    const startEatingTomorrow = new Date(startEatingTime.getTime() + 24 * 60 * 60 * 1000);

    let status = '';
    let timeRemaining = 0;
    let totalDuration = 0;
    let timeElapsed = 0;

    if (currentTime >= startEatingTime && currentTime < endEatingTime) {
        status = 'Eating Window';
        const targetTime = endEatingTime;
        timeRemaining = targetTime.getTime() - currentTime.getTime();
        totalDuration = endEatingTime.getTime() - startEatingTime.getTime();
        timeElapsed = currentTime.getTime() - startEatingTime.getTime();
    } else {
        status = 'Fasting';
        if (currentTime < startEatingTime) { // Fasting period before today's eating window
            const targetTime = startEatingTime;
            timeRemaining = targetTime.getTime() - currentTime.getTime();
            
            const fastStartTime = new Date(endEatingTime.getTime() - 24 * 60 * 60 * 1000); // end of eating yesterday
            totalDuration = startEatingTime.getTime() - fastStartTime.getTime();
            timeElapsed = currentTime.getTime() - fastStartTime.getTime();
        } else { // currentTime > endEatingTime, fasting period after today's eating window
            const targetTime = startEatingTomorrow;
            timeRemaining = targetTime.getTime() - currentTime.getTime();

            const fastStartTime = endEatingTime; // end of eating today
            totalDuration = startEatingTomorrow.getTime() - fastStartTime.getTime();
            timeElapsed = currentTime.getTime() - fastStartTime.getTime();
        }
    }

    const progressPercent = totalDuration > 0 ? (timeElapsed / totalDuration) * 100 : 0;

    return (
        <div className="mt-6 bg-white p-4 sm:p-6 rounded-xl shadow-md">
            <div className="flex items-center mb-4">
                <ClockIcon className="w-6 h-6 text-indigo-500 mr-3" />
                <h2 className="text-lg font-bold text-gray-700">Intermittent Fasting</h2>
            </div>
            <div className="text-center">
                <p className={`text-2xl font-bold ${status === 'Fasting' ? 'text-indigo-600' : 'text-green-600'}`}>{status}</p>
                <p className="text-sm text-gray-500 mb-4">
                    {status === 'Fasting' ? 'Time left in your fast:' : 'Time left in your eating window:'}
                </p>
                <p className="text-5xl font-mono font-extrabold text-gray-800 tracking-tighter mb-6">
                    {formatDuration(timeRemaining)}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                        className={`h-4 rounded-full transition-all duration-500 ${status === 'Fasting' ? 'bg-indigo-500' : 'bg-green-500'}`}
                        style={{ width: `${progressPercent}%` }}
                    ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>{status === 'Fasting' ? 'Fast Started' : 'Window Opened'}</span>
                    <span>{status === 'Fasting' ? 'Fast Ends' : 'Window Closes'}</span>
                </div>
            </div>
        </div>
    );
};

export default FastingTracker;
