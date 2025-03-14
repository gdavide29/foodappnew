
import { Layout } from "@/components/Layout";
import { useState } from "react";
import { useMeals } from "@/hooks/use-meals";
import { useAuth } from "@/hooks/use-auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow, format } from "date-fns";
import { BookOpen, Loader2, Coffee, Utensils, Apple, Trash2 } from "lucide-react";

const MealLog = () => {
  const { meals, isLoading, error } = useMeals();
  const { user, loading } = useAuth();
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const getMealIcon = (mealType) => {
    switch (mealType) {
      case 'breakfast':
        return <Coffee className="h-5 w-5 text-blue-600 dark:text-blue-300" />;
      case 'lunch':
      case 'dinner':
        return <Utensils className="h-5 w-5 text-green-600 dark:text-green-300" />;
      case 'snack':
      default:
        return <Apple className="h-5 w-5 text-amber-600 dark:text-amber-300" />;
    }
  };

  if (loading || isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 animate-spin text-brand-primary" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
          <BookOpen className="h-16 w-16 text-destructive" />
          <h1 className="text-2xl font-bold">Error Loading Meals</h1>
          <p className="text-muted-foreground max-w-md">
            There was a problem loading your meal history. Please try again later.
          </p>
        </div>
      </Layout>
    );
  }

  if (meals.length === 0) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
          <BookOpen className="h-16 w-16 text-brand-primary" />
          <h1 className="text-2xl font-bold">Your Meal Log is Empty</h1>
          <p className="text-muted-foreground max-w-md">
            Start adding meals from the home page to build your log.
          </p>
          <Button 
            className="bg-brand-primary hover:bg-brand-primary/90"
            onClick={() => window.location.href = "/"}
          >
            Go to Home
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Meal Log</h2>
          <p className="text-muted-foreground">
            View and manage your meal history
          </p>
        </div>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Your Meals</CardTitle>
            <CardDescription>
              A complete history of your logged meals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Meal</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden md:table-cell">Description</TableHead>
                    <TableHead className="text-right">Calories</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Protein</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Carbs</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Fat</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meals.map((meal) => (
                    <TableRow key={meal.id}>
                      <TableCell className="font-medium">{meal.title}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getMealIcon(meal.meal_type)}
                          <span className="capitalize">{meal.meal_type || "Snack"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell max-w-[200px] truncate">
                        {meal.description || "-"}
                      </TableCell>
                      <TableCell className="text-right">{meal.calories || 0} kcal</TableCell>
                      <TableCell className="hidden md:table-cell text-right">{meal.protein || 0}g</TableCell>
                      <TableCell className="hidden md:table-cell text-right">{meal.carbs || 0}g</TableCell>
                      <TableCell className="hidden md:table-cell text-right">{meal.fat || 0}g</TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xs whitespace-nowrap">
                            {format(new Date(meal.consumed_at), "MMM d, yyyy")}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(meal.consumed_at), "h:mm a")}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default MealLog;
