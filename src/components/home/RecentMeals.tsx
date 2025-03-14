
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Utensils, Coffee, Apple, Loader2 } from "lucide-react";
import { useMeals } from "@/hooks/use-meals";
import { formatDistanceToNow } from "date-fns";

export function RecentMeals() {
  const { meals, isLoading, error } = useMeals();

  const getMealIcon = (mealType) => {
    switch (mealType) {
      case 'breakfast':
        return <Coffee className="w-10 h-10 p-2 bg-blue-100 dark:bg-blue-900 rounded-full text-blue-600 dark:text-blue-300" />;
      case 'lunch':
      case 'dinner':
        return <Utensils className="w-10 h-10 p-2 bg-green-100 dark:bg-green-900 rounded-full text-green-600 dark:text-green-300" />;
      case 'snack':
      default:
        return <Apple className="w-10 h-10 p-2 bg-amber-100 dark:bg-amber-900 rounded-full text-amber-600 dark:text-amber-300" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Recent Meals</CardTitle>
          <CardDescription>Loading your meal data...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-6">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">Recent Meals</CardTitle>
          <CardDescription className="text-destructive">Error loading meals</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Please try again later or check your connection.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Recent Meals</CardTitle>
        <CardDescription>Your logged meals</CardDescription>
      </CardHeader>
      <CardContent>
        {meals.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No meals logged yet. Start tracking your nutrition by adding a meal.
          </p>
        ) : (
          <div className="space-y-4">
            {meals.slice(0, 3).map((meal) => (
              <div key={meal.id} className="flex items-start space-x-4">
                {getMealIcon(meal.meal_type)}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium leading-none">{meal.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(meal.consumed_at), { addSuffix: true })}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">{meal.description || "No description"}</p>
                  <p className="text-sm font-medium">{meal.calories || "0"} kcal</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
