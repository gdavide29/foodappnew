
export type Profile = {
  id: string;
  display_name: string | null;
  weight: number | null;
  height: number | null;
  goal: 'weight_loss' | 'maintenance' | 'muscle_gain' | null;
  daily_calorie_target: number | null;
  created_at: string;
  updated_at: string;
};

export type Meal = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  image_url: string | null;
  barcode: string | null;
  consumed_at: string;
  created_at: string;
};
