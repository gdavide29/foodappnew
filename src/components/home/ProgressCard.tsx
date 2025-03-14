
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { useMeals } from "@/hooks/use-meals";
import { startOfDay, endOfDay } from "date-fns";

export function ProgressCard() {
  const { meals, isLoading } = useMeals();
  const [caloriesProgress, setCaloriesProgress] = useState(0);
  const [proteinProgress, setProteinProgress] = useState(0);
  const [carbsProgress, setCarbsProgress] = useState(0);
  const [fatProgress, setFatProgress] = useState(0);
  
  const [todayStats, setTodayStats] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  // Default targets (could be fetched from user profile)
  const targets = {
    calories: 2000,
    protein: 100,
    carbs: 200,
    fat: 60
  };

  useEffect(() => {
    if (!isLoading && meals.length > 0) {
      const today = new Date();
      const startTime = startOfDay(today);
      const endTime = endOfDay(today);
      
      // Filter meals that were consumed today
      const todayMeals = meals.filter(meal => {
        const consumedTime = new Date(meal.consumed_at);
        return consumedTime >= startTime && consumedTime <= endTime;
      });
      
      // Calculate total nutrients
      const stats = todayMeals.reduce((acc, meal) => {
        return {
          calories: acc.calories + (meal.calories || 0),
          protein: acc.protein + (meal.protein || 0),
          carbs: acc.carbs + (meal.carbs || 0),
          fat: acc.fat + (meal.fat || 0)
        };
      }, {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      });
      
      setTodayStats(stats);
      
      // Calculate progress percentages
      setCaloriesProgress(Math.min(100, (stats.calories / targets.calories) * 100));
      setProteinProgress(Math.min(100, (stats.protein / targets.protein) * 100));
      setCarbsProgress(Math.min(100, (stats.carbs / targets.carbs) * 100));
      setFatProgress(Math.min(100, (stats.fat / targets.fat) * 100));
    }
  }, [meals, isLoading]);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Today's Progress</CardTitle>
        <CardDescription>Your daily nutrition goals</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Calories</span>
            <span className="text-sm text-muted-foreground">{todayStats.calories} / {targets.calories} kcal</span>
          </div>
          <Progress value={caloriesProgress} className="h-2" />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Protein</span>
            <span className="text-sm text-muted-foreground">{todayStats.protein} / {targets.protein} g</span>
          </div>
          <Progress value={proteinProgress} className="h-2 bg-muted [&>*]:bg-brand-secondary" />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Carbs</span>
            <span className="text-sm text-muted-foreground">{todayStats.carbs} / {targets.carbs} g</span>
          </div>
          <Progress value={carbsProgress} className="h-2 bg-muted [&>*]:bg-brand-primary" />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Fat</span>
            <span className="text-sm text-muted-foreground">{todayStats.fat} / {targets.fat} g</span>
          </div>
          <Progress value={fatProgress} className="h-2 bg-muted [&>*]:bg-brand-accent" />
        </div>
      </CardContent>
    </Card>
  );
}
