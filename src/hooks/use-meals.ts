
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Meal } from '@/types';
import { useToast } from './use-toast';
import { v4 as uuidv4 } from 'uuid';

export const useMeals = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const localStorageKey = 'nutrisnap_meals';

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
      const session = await supabase.auth.getSession();
      
      // If user is signed in, fetch from Supabase
      if (session.data.session?.user) {
        const { data, error } = await supabase
          .from('meals')
          .select('*')
          .eq('user_id', session.data.session.user.id)
          .order('consumed_at', { ascending: false });

        if (error) {
          throw error;
        }

        return data as Meal[];
      } else {
        // If user is not signed in, get meals from localStorage
        return getLocalMeals();
      }
    } catch (error) {
      console.error('Error fetching meals:', error);
      // Fallback to localStorage if there's an error
      return getLocalMeals();
    }
  };

  const addMeal = async (newMeal: Omit<Meal, 'id' | 'user_id' | 'created_at' | 'consumed_at'>) => {
    try {
      const session = await supabase.auth.getSession();
      
      // If user is signed in, save to Supabase
      if (session.data.session?.user) {
        const { data, error } = await supabase
          .from('meals')
          .insert({
            ...newMeal,
            user_id: session.data.session.user.id,
          })
          .select()
          .single();

        if (error) {
          throw error;
        }

        return data as Meal;
      } else {
        // If user is not signed in, save to localStorage
        const newLocalMeal: Meal = {
          id: uuidv4(),
          user_id: 'local',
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
      }
    } catch (error) {
      console.error('Error adding meal:', error);
      throw error;
    }
  };

  const mealsQuery = useQuery({
    queryKey: ['meals'],
    queryFn: fetchMeals,
  });

  const addMealMutation = useMutation({
    mutationFn: addMeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals'] });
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

  return {
    meals: mealsQuery.data || [],
    isLoading: mealsQuery.isLoading,
    error: mealsQuery.error,
    addMeal: addMealMutation.mutate,
    isAdding: addMealMutation.isPending,
  };
};
