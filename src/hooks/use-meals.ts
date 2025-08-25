import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Meal } from '@/types';
import { useToast } from './use-toast';
import { useAuth } from './use-auth';
import { v4 as uuidv4 } from 'uuid';

export const useMeals = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user, loading: authLoading } = useAuth();
  const localStorageKey = user ? `nutrisnap_meals_${user.uid}` : 'nutrisnap_meals_guest';

  // Function to get meals from localStorage
  const getLocalMeals = (): Meal[] => {
    const localMeals = localStorage.getItem(localStorageKey);
    return localMeals ? JSON.parse(localMeals) : [];
  };

  // Function to save meals to localStorage
  const saveLocalMeals = (meals: Meal[]) => {
    localStorage.setItem(localStorageKey, JSON.stringify(meals));
  };

  const fetchMeals = async () => {
    try {
      // Get meals from localStorage (user-specific if logged in)
      const meals = getLocalMeals();
      // Sort by consumed_at desc for consistent display
      return meals.sort((a, b) => new Date(b.consumed_at).getTime() - new Date(a.consumed_at).getTime());
    } catch (error) {
      console.error('Error fetching meals:', error);
      return [];
    }
  };

  const addMeal = async (newMeal: Omit<Meal, 'id' | 'user_id' | 'created_at' | 'consumed_at'>) => {
    try {
      // Save to localStorage (user-specific if logged in)
      const newLocalMeal: Meal = {
        id: uuidv4(),
        user_id: user?.uid || 'local',
        title: newMeal.title,
        description: newMeal.description,
        meal_type: newMeal.meal_type,
        calories: newMeal.calories,
        protein: newMeal.protein,
        carbs: newMeal.carbs,
        fat: newMeal.fat,
        image_url: newMeal.image_url,
        barcode: newMeal.barcode,
        consumed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };

      const localMeals = getLocalMeals();
      const updatedMeals = [newLocalMeal, ...localMeals];
      saveLocalMeals(updatedMeals);
      
      return newLocalMeal;
    } catch (error) {
      console.error('Error adding meal:', error);
      throw error;
    }
  };

  const editMeal = async (mealId: string, updatedMeal: Partial<Omit<Meal, 'id' | 'user_id' | 'created_at' | 'consumed_at'>>) => {
    try {
      // Update in localStorage
      const localMeals = getLocalMeals();
      const updatedMeals = localMeals.map(meal => {
        if (meal.id === mealId) {
          return {
            ...meal,
            ...updatedMeal,
          };
        }
        return meal;
      });
      
      saveLocalMeals(updatedMeals);
      return updatedMeals.find(meal => meal.id === mealId)!;
    } catch (error) {
      console.error('Error editing meal:', error);
      throw error;
    }
  };

  const deleteMeal = async (mealId: string) => {
    try {
      // Delete from localStorage
      const localMeals = getLocalMeals();
      const updatedMeals = localMeals.filter(meal => meal.id !== mealId);
      saveLocalMeals(updatedMeals);
    } catch (error) {
      console.error('Error deleting meal:', error);
      throw error;
    }
  };

  const mealsQuery = useQuery({
    queryKey: ['meals', user ? user.uid : 'guest'],
    queryFn: fetchMeals,
    enabled: !authLoading,
  });

  const addMealMutation = useMutation({
    mutationFn: addMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', user ? user.uid : 'guest'] });
      toast({
        title: "Meal added",
        description: "Your meal has been successfully logged",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to add meal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const editMealMutation = useMutation({
    mutationFn: ({ id, meal }: { id: string; meal: Partial<Omit<Meal, 'id' | 'user_id' | 'created_at' | 'consumed_at'>> }) => 
      editMeal(id, meal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', user ? user.uid : 'guest'] });
      toast({
        title: "Meal updated",
        description: "Your meal has been successfully updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to update meal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMealMutation = useMutation({
    mutationFn: deleteMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', user ? user.uid : 'guest'] });
      toast({
        title: "Meal deleted",
        description: "Your meal has been successfully deleted",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete meal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    meals: mealsQuery.data || [],
    isLoading: mealsQuery.isLoading,
    error: mealsQuery.error,
    addMeal: addMealMutation.mutate,
    editMeal: editMealMutation.mutate,
    deleteMeal: deleteMealMutation.mutate,
    isAdding: addMealMutation.isPending,
    isEditing: editMealMutation.isPending,
    isDeleting: deleteMealMutation.isPending,
  };
};
