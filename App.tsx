
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { analyzeImageWithGemini, searchFoodWithGemini, searchBarcodeWithGemini } from './services/geminiService';
import { FoodItem, Goals, UserProfile, ExerciseItem, GeminiFoodItem, DailyGoals, Meal, SubscriptionTier } from './types';
import CameraFeed from './components/CameraFeed';
import ResultsDisplay from './components/ResultsDisplay';
import DailyTotal from './components/DailyTotal';
import GoalSetter from './components/GoalSetter';
import ManualSearch from './components/ManualSearch';
import EditLogItemModal from './components/EditLogItemModal';
import UserProfileModal from './components/UserProfileModal';
import LogExerciseModal from './components/LogExerciseModal';
import CustomFoodModal from './components/CustomFoodModal';
import VoiceLogModal from './components/VoiceLogModal';
import MealPlannerModal from './components/MealPlannerModal';
import AdBanner from './components/AdBanner';
import FastingTracker from './components/FastingTracker';
import DateNavigator from './components/DateNavigator';
import PaymentModal from './components/PaymentModal';
import { SparklesIcon, LeafIcon, UserIcon, MicrophoneIcon } from './components/icons';

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DEFAULT_SINGLE_GOAL: Goals = { calories: 2000, protein: 150, carbs: 200, fat: 70, mode: 'grams', proteinPercent: 30, carbsPercent: 40, fatPercent: 30, netCarbsMode: false };
const DEFAULT_DAILY_GOALS: DailyGoals = weekDays.reduce((acc, day) => ({ ...acc, [day]: DEFAULT_SINGLE_GOAL }), {});
const DEFAULT_USER_PROFILE: UserProfile = { name: '', age: '', bloodGroup: '', allergies: '', subscriptionTier: 'free', isFastingEnabled: false, eatingWindowStart: '12:00', eatingWindowEnd: '20:00' };

const usePersistentState = <T,>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [state, setState] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return defaultValue;
      const parsed = JSON.parse(saved);

      if (Array.isArray(defaultValue)) {
        return Array.isArray(parsed) ? parsed : defaultValue;
      }
      if (typeof parsed === 'object' && parsed !== null && typeof defaultValue === 'object' && defaultValue !== null) {
        return { ...defaultValue, ...parsed };
      }
      return parsed ?? defaultValue;
    } catch (error) {
      console.error(`Error parsing localStorage key "${key}":`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`Error saving localStorage key "${key}":`, error);
    }
  }, [key, state]);

  return [state, setState];
};

const formatDateKey = (date: Date): string => date.toISOString().split('T')[0];

const App: React.FC = () => {
  const [resultItems, setResultItems] = useState<FoodItem[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dailyLog, setDailyLog] = usePersistentState<FoodItem[]>('fitzeepal-log', []);
  const [dailyExercises, setDailyExercises] = usePersistentState<ExerciseItem[]>('fitzeepal-exercises', []);
  const [customFoods, setCustomFoods] = usePersistentState<FoodItem[]>('fitzeepal-custom-foods', []);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [allDailyGoals, setAllDailyGoals] = usePersistentState<DailyGoals>('fitzeepal-daily-goals', DEFAULT_DAILY_GOALS);
  const [isGoalSetterOpen, setIsGoalSetterOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [userProfile, setUserProfile] = usePersistentState<UserProfile>('fitzeepal-user-profile', DEFAULT_USER_PROFILE);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLogExerciseModalOpen, setIsLogExerciseModalOpen] = useState(false);
  const [isCustomFoodModalOpen, setIsCustomFoodModalOpen] = useState(false);
  const [isVoiceLogOpen, setIsVoiceLogOpen] = useState(false);
  const [isMealPlannerOpen, setIsMealPlannerOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [profileForUpgrade, setProfileForUpgrade] = useState<UserProfile | null>(null);

  const isPremium = useMemo(() => userProfile.subscriptionTier === 'premium' || userProfile.subscriptionTier === 'premium+', [userProfile.subscriptionTier]);
  const currentDayOfWeek = useMemo(() => currentDate.toLocaleString('en-us', { weekday: 'long' }), [currentDate]);
  const currentGoals = useMemo(() => allDailyGoals[currentDayOfWeek] || DEFAULT_SINGLE_GOAL, [allDailyGoals, currentDayOfWeek]);
  
  const dateKey = useMemo(() => formatDateKey(currentDate), [currentDate]);

  const logForCurrentDate = useMemo(() => 
    dailyLog.filter(item => (item.date || formatDateKey(new Date())) === dateKey), 
    [dailyLog, dateKey]
  );

  const exercisesForCurrentDate = useMemo(() =>
    dailyExercises.filter(ex => (ex.date || formatDateKey(new Date())) === dateKey),
    [dailyExercises, dateKey]
  );
  
  const processGeminiItems = (items: GeminiFoodItem[]): FoodItem[] => items.map(item => ({ ...item, id: crypto.randomUUID(), date: dateKey }));
  
  const performAnalysis = useCallback(async (analysisFn: () => Promise<{foods: GeminiFoodItem[]}>, successMessage?: string, errorMessage?: string) => {
    setIsCameraActive(false); setIsLoading(true); setError(null); setResultItems(null);
    try {
      const result = await analysisFn();
      if (result?.foods?.length > 0) { setResultItems(processGeminiItems(result.foods)); } 
      else { setError(successMessage || 'No items found.'); }
    } catch (err) { setError(errorMessage || 'Analysis failed.'); console.error(err); } 
    finally { setIsLoading(false); }
  }, [dateKey]);

  const handleCapture = useCallback((imageDataUrl: string) => performAnalysis(() => analyzeImageWithGemini(imageDataUrl), 'Could not identify food.', 'Failed to analyze image.'), [performAnalysis]);
  const handleBarcodeScanned = useCallback((barcode: string) => performAnalysis(() => searchBarcodeWithGemini(barcode), `No product for barcode ${barcode}.`, 'Barcode search failed.'), [performAnalysis]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) return;
    const custom = customFoods.filter(f => f.name.toLowerCase().includes(query.toLowerCase()));
    await performAnalysis(() => searchFoodWithGemini(query), `No info for "${query}".`);
    setResultItems(prev => [...custom.map(c => ({...c, date: dateKey})), ...(prev || [])]);
  }, [customFoods, performAnalysis, dateKey]);

  const handleVoiceLog = useCallback(async (transcript: string) => {
    setIsVoiceLogOpen(false);
    await handleSearch(transcript);
  }, [handleSearch]);

  const handleAddToLog = (item: FoodItem, meal: Meal) => setDailyLog(prev => [...prev, {...item, id: crypto.randomUUID(), meal: isPremium ? meal : undefined, date: dateKey }]);
  const handleRetake = () => { setResultItems(null); setError(null); setIsCameraActive(true); };
  const handleSaveGoals = (newGoals: DailyGoals) => { setAllDailyGoals(newGoals); setIsGoalSetterOpen(false); };
  const handleSaveProfile = (newProfile: UserProfile) => { setUserProfile(newProfile); setIsProfileModalOpen(false); };

  const handleInitiateUpgrade = (profileToUpgrade: UserProfile) => {
    setProfileForUpgrade(profileToUpgrade);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    if (profileForUpgrade) {
        setUserProfile(profileForUpgrade);
        setIsProfileModalOpen(false);
    }
    setIsPaymentModalOpen(false);
    setProfileForUpgrade(null);
  };

  const handleOpenEditModal = (id: string) => { setEditingItemId(id); setIsEditModalOpen(true); };
  const handleCloseEditModal = () => { setEditingItemId(null); setIsEditModalOpen(false); };
  const handleUpdateLogItem = (updatedItem: FoodItem) => {
    if (editingItemId !== null) setDailyLog(prev => prev.map((item) => item.id === editingItemId ? updatedItem : item));
    handleCloseEditModal();
  };
  const handleDeleteLogItem = () => {
    if (editingItemId !== null) setDailyLog(prev => prev.filter((item) => item.id !== editingItemId));
    handleCloseEditModal();
  };
  
  const handleAddExercise = (exercise: Omit<ExerciseItem, 'id' | 'date'>) => { setDailyExercises(prev => [...prev, { ...exercise, id: crypto.randomUUID(), date: dateKey }]); setIsLogExerciseModalOpen(false); };
  const handleDeleteExercise = (id: string) => setDailyExercises(prev => prev.filter(ex => ex.id !== id));
  
  const handleAddCustomFood = (food: Omit<FoodItem, 'id' | 'isCustom' | 'date'>) => {
    const newFood = { ...food, id: crypto.randomUUID(), isCustom: true, meal: 'Snacks' as Meal, date: dateKey };
    setCustomFoods(prev => [...prev, newFood]);
    setDailyLog(p => [...p, newFood]);
    setIsCustomFoodModalOpen(false);
  };

  const dailyTotals = useMemo(() => {
    const totals = logForCurrentDate.reduce((acc, item) => ({
      calories: acc.calories + item.calories, protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs, fat: acc.fat + item.fat, fiber: acc.fiber + (item.fiber || 0),
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
    const caloriesBurned = exercisesForCurrentDate.reduce((total, ex) => total + ex.caloriesBurned, 0);
    return { ...totals, caloriesBurned, netCalories: totals.calories - caloriesBurned };
  }, [logForCurrentDate, exercisesForCurrentDate]);
  
  const editingItem = useMemo(() => dailyLog.find(item => item.id === editingItemId), [dailyLog, editingItemId]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col">
      {isGoalSetterOpen && <GoalSetter currentDailyGoals={allDailyGoals} onSave={handleSaveGoals} onClose={() => setIsGoalSetterOpen(false)} isPremium={isPremium}/>}
      {isProfileModalOpen && <UserProfileModal currentUserProfile={userProfile} onSave={handleSaveProfile} onClose={() => setIsProfileModalOpen(false)} onInitiateUpgrade={handleInitiateUpgrade} />}
      {isLogExerciseModalOpen && <LogExerciseModal onSave={handleAddExercise} onClose={() => setIsLogExerciseModalOpen(false)}/>}
      {isCustomFoodModalOpen && <CustomFoodModal onSave={handleAddCustomFood} onClose={() => setIsCustomFoodModalOpen(false)}/>}
      {isVoiceLogOpen && <VoiceLogModal onClose={() => setIsVoiceLogOpen(false)} onTranscript={handleVoiceLog} isPremium={isPremium}/>}
      {isMealPlannerOpen && <MealPlannerModal onClose={() => setIsMealPlannerOpen(false)} subscriptionTier={userProfile.subscriptionTier}/>}
      {isEditModalOpen && editingItem && <EditLogItemModal item={editingItem} onSave={handleUpdateLogItem} onDelete={handleDeleteLogItem} onClose={handleCloseEditModal} isPremium={isPremium}/>}
      {isPaymentModalOpen && profileForUpgrade && <PaymentModal tier={profileForUpgrade.subscriptionTier} onClose={() => setIsPaymentModalOpen(false)} onSuccess={handlePaymentSuccess} />}
      
      <header className="w-full bg-white shadow-md p-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center"> <LeafIcon className="h-8 w-8 text-green-500 mr-3" /> <h1 className="text-2xl font-bold text-gray-700 tracking-tight">FitZeePal</h1> </div>
        <button onClick={() => setIsProfileModalOpen(true)} className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors" aria-label="Open user profile"> <UserIcon className="w-6 h-6" /> </button>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-6 flex flex-col items-center">
        <div className="w-full max-w-2xl">
          <DateNavigator currentDate={currentDate} onDateChange={setCurrentDate} />
          <DailyTotal totals={dailyTotals} goals={currentGoals} log={logForCurrentDate} exercises={exercisesForCurrentDate} subscriptionTier={userProfile.subscriptionTier} onEditGoals={() => setIsGoalSetterOpen(true)} onEditItem={handleOpenEditModal} onLogExercise={() => setIsLogExerciseModalOpen(true)} onCreateFood={() => setIsCustomFoodModalOpen(true)} onDeleteExercise={handleDeleteExercise} onOpenMealPlanner={() => setIsMealPlannerOpen(true)} />
          {isPremium && userProfile.isFastingEnabled && (
            <FastingTracker settings={{
                eatingWindowStart: userProfile.eatingWindowStart,
                eatingWindowEnd: userProfile.eatingWindowEnd
            }} />
          )}
          <div className="mt-6">
            <ManualSearch onSearch={handleSearch} />
          </div>
          <button onClick={() => setIsVoiceLogOpen(true)} className="fixed bottom-6 right-6 h-16 w-16 bg-purple-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-purple-600 transition-transform transform hover:scale-110 z-20" aria-label="Log with voice"><MicrophoneIcon className="w-8 h-8"/></button>
          
          <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
            {isCameraActive ? <CameraFeed onCapture={handleCapture} onBarcodeScanned={handleBarcodeScanned} /> : (
              <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
                {isLoading && <div className="flex flex-col items-center text-center"> <SparklesIcon className="h-12 w-12 text-green-500 animate-pulse" /> <p className="mt-4 text-lg font-semibold text-gray-600">Working on it...</p> <p className="text-sm text-gray-500">Our AI is crunching the numbers!</p> </div>}
                {error && <div className="text-center text-red-500"> <p className="font-bold">Oops! Something went wrong.</p> <p>{error}</p> <button onClick={handleRetake} className="mt-4 px-6 py-2 bg-green-500 text-white font-semibold rounded-full hover:bg-green-600 transition-colors">Try Again</button> </div>}
                {resultItems && <ResultsDisplay items={resultItems} onAddToLog={handleAddToLog} onRetake={handleRetake}/>}
              </div>
            )}
          </div>
          {userProfile.subscriptionTier === 'free' && <AdBanner />}
          <div className="mt-6 text-center text-xs text-gray-400"> <p>Nutritional information is an AI-powered estimate. For medical advice, please consult a professional.</p> </div>
        </div>
      </main>
    </div>
  );
};

export default App;
