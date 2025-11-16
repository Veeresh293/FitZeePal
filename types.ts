export type Meal = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
export type SubscriptionTier = 'free' | 'premium' | 'premium+';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  isCustom?: boolean;
  meal?: Meal;
  date: string;
}

export interface ExerciseItem {
  id: string;
  name: string;
  caloriesBurned: number;
  date: string;
}

export interface GeminiFoodItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
}

export interface GeminiAnalysisResponse {
  foods: GeminiFoodItem[];
}

export interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mode: 'grams' | 'percentage';
  proteinPercent: number;
  carbsPercent: number;
  fatPercent: number;
  netCarbsMode: boolean;
}

export interface DailyGoals {
  [day: string]: Goals;
}

export interface UserProfile {
  name: string;
  age: number | '';
  bloodGroup: string;
  allergies: string;
  subscriptionTier: SubscriptionTier;
  isFastingEnabled?: boolean;
  eatingWindowStart?: string;
  eatingWindowEnd?: string;
}