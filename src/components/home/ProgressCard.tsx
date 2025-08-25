import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useMeals } from "@/hooks/use-meals";
import { useState, useEffect } from "react";
import { format, subDays, isToday } from "date-fns";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DailyStats {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  targetMet: {
    calories: boolean;
    protein: boolean;
    carbs: boolean;
    fat: boolean;
  };
}

export function ProgressCard() {
  const { meals } = useMeals();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [targets, setTargets] = useState({
    dailyCalorieTarget: 2000,
    proteinTarget: 150,
    carbsTarget: 250,
    fatTarget: 70
  });

  const [progress, setProgress] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  const [history, setHistory] = useState<DailyStats[]>([]);
  const [lastCheckedDate, setLastCheckedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    // Load user's custom targets
    const savedProfile = localStorage.getItem('userNutritionProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setTargets({
        dailyCalorieTarget: profile.dailyCalorieTarget || 2000,
        proteinTarget: profile.proteinTarget || 150,
        carbsTarget: profile.carbsTarget || 250,
        fatTarget: profile.fatTarget || 70
      });
    }

    // Load history
    const savedHistory = localStorage.getItem('nutritionHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    // If it's a new day, save yesterday's progress to history
    if (today !== lastCheckedDate && progress.calories > 0) {
      const yesterdayStats: DailyStats = {
        date: lastCheckedDate,
        ...progress,
        targetMet: {
          calories: progress.calories >= targets.dailyCalorieTarget,
          protein: progress.protein >= targets.proteinTarget,
          carbs: progress.carbs >= targets.carbsTarget,
          fat: progress.fat >= targets.fatTarget
        }
      };

      const newHistory = [yesterdayStats, ...history].slice(0, 7); // Keep last 7 days
      setHistory(newHistory);
      localStorage.setItem('nutritionHistory', JSON.stringify(newHistory));
      
      // Reset progress for the new day
      setProgress({
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      });
    }
    
    setLastCheckedDate(today);
  }, [lastCheckedDate, progress, targets, history]);

  useEffect(() => {
    // Calculate progress for selected date
    const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
    const dayMeals = meals.filter(meal => 
      format(new Date(meal.consumed_at), 'yyyy-MM-dd') === selectedDateStr
    );

    const dailyProgress = dayMeals.reduce((acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      carbs: acc.carbs + (meal.carbs || 0),
      fat: acc.fat + (meal.fat || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    setProgress(dailyProgress);
  }, [meals, selectedDate]);

  const calculatePercentage = (current: number, target: number) => {
    return Math.min(Math.round((current / target) * 100), 100);
  };

  const formatNumber = (value: number) => {
    return Number(value.toFixed(1));
  };

  const goToPreviousDay = () => {
    setSelectedDate(prev => subDays(prev, 1));
  };

  const goToNextDay = () => {
    const tomorrow = subDays(new Date(), -1);
    if (selectedDate < tomorrow) {
      setSelectedDate(prev => subDays(prev, -1));
    }
  };

  const isNextDayDisabled = () => {
    const tomorrow = subDays(new Date(), -1);
    return selectedDate >= tomorrow;
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-medium">
              {isToday(selectedDate) ? "Today's Progress" : format(selectedDate, 'MMM d, yyyy')}
            </CardTitle>
            <CardDescription>Track your daily nutrition goals</CardDescription>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={goToPreviousDay}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={goToNextDay}
              disabled={isNextDayDisabled()}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Calories</span>
            <span className="text-muted-foreground">
              {formatNumber(progress.calories)} / {targets.dailyCalorieTarget} kcal
            </span>
          </div>
          <Progress 
            value={calculatePercentage(progress.calories, targets.dailyCalorieTarget)} 
            className="[&>div]:bg-orange-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Protein</span>
            <span className="text-muted-foreground">
              {formatNumber(progress.protein)} / {targets.proteinTarget}g
            </span>
          </div>
          <Progress 
            value={calculatePercentage(progress.protein, targets.proteinTarget)} 
            className="[&>div]:bg-blue-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Carbs</span>
            <span className="text-muted-foreground">
              {formatNumber(progress.carbs)} / {targets.carbsTarget}g
            </span>
          </div>
          <Progress 
            value={calculatePercentage(progress.carbs, targets.carbsTarget)} 
            className="[&>div]:bg-green-500"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Fat</span>
            <span className="text-muted-foreground">
              {formatNumber(progress.fat)} / {targets.fatTarget}g
            </span>
          </div>
          <Progress 
            value={calculatePercentage(progress.fat, targets.fatTarget)} 
            className="[&>div]:bg-purple-500"
          />
        </div>

        {!isToday(selectedDate) && (
          <div className="pt-2 text-sm text-muted-foreground text-center">
            {progress.calories > 0 ? (
              <div className="space-y-1">
                <p>Summary for {format(selectedDate, 'MMMM d, yyyy')}</p>
                <p className={progress.calories >= targets.dailyCalorieTarget ? 'text-green-500' : 'text-orange-500'}>
                  {progress.calories >= targets.dailyCalorieTarget ? 'Target Met' : 'Target Not Met'}
                </p>
              </div>
            ) : (
              <p>No meals logged for this date</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
