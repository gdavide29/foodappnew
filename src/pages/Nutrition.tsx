import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressCard } from "@/components/home/ProgressCard";
import { useMeals } from "@/hooks/use-meals";
import { useState, useEffect } from "react";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const Nutrition = () => {
  const { meals } = useMeals();
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [weeklyAverages, setWeeklyAverages] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  });

  useEffect(() => {
    // Get the start and end of the current week
    const start = startOfWeek(new Date());
    const end = endOfWeek(new Date());
    
    // Initialize data for each day of the week
    const dailyData = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(end, 6 - i);
      return {
        date: format(date, 'EEE'),
        fullDate: format(date, 'yyyy-MM-dd'),
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0
      };
    });

    // Calculate totals for each day
    meals.forEach(meal => {
      const mealDate = format(new Date(meal.consumed_at), 'yyyy-MM-dd');
      const dayData = dailyData.find(d => d.fullDate === mealDate);
      if (dayData) {
        dayData.calories += meal.calories || 0;
        dayData.protein += meal.protein || 0;
        dayData.carbs += meal.carbs || 0;
        dayData.fat += meal.fat || 0;
      }
    });

    // Calculate weekly averages
    const totals = dailyData.reduce((acc, day) => ({
      calories: acc.calories + day.calories,
      protein: acc.protein + day.protein,
      carbs: acc.carbs + day.carbs,
      fat: acc.fat + day.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    setWeeklyAverages({
      calories: Math.round(totals.calories / 7),
      protein: Math.round(totals.protein / 7),
      carbs: Math.round(totals.carbs / 7),
      fat: Math.round(totals.fat / 7)
    });

    setWeeklyData(dailyData);
  }, [meals]);

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Nutrition Analytics</h2>
          <p className="text-muted-foreground">
            Track your nutrition progress and analyze your eating habits
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <ProgressCard />
          
          <Card>
            <CardHeader>
              <CardTitle>Weekly Overview</CardTitle>
              <CardDescription>Your nutrition trends for the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="calories" fill="#f97316" name="Calories" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Summary</CardTitle>
            <CardDescription>Average daily intake for the past week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg. Calories</p>
                <p className="text-2xl font-bold text-orange-500">{weeklyAverages.calories}</p>
                <p className="text-xs text-muted-foreground">kcal/day</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg. Protein</p>
                <p className="text-2xl font-bold text-blue-500">{weeklyAverages.protein}</p>
                <p className="text-xs text-muted-foreground">g/day</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg. Carbs</p>
                <p className="text-2xl font-bold text-green-500">{weeklyAverages.carbs}</p>
                <p className="text-xs text-muted-foreground">g/day</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Avg. Fat</p>
                <p className="text-2xl font-bold text-purple-500">{weeklyAverages.fat}</p>
                <p className="text-xs text-muted-foreground">g/day</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Nutrition;
