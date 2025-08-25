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
import { BookOpen, Loader2, Coffee, Utensils, Apple, Trash2, Edit, Save, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const MealLog = () => {
  const { meals, isLoading, error, editMeal, deleteMeal } = useMeals();
  const { user, loading } = useAuth();
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [editingMeal, setEditingMeal] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    meal_type: "breakfast" as "breakfast" | "lunch" | "dinner" | "snack",
    description: "",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });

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

  const startEditing = (meal) => {
    setEditingMeal(meal.id);
    setEditForm({
      title: meal.title,
      meal_type: meal.meal_type,
      description: meal.description || "",
      calories: meal.calories?.toString() || "",
      protein: meal.protein?.toString() || "",
      carbs: meal.carbs?.toString() || "",
      fat: meal.fat?.toString() || "",
    });
  };

  const cancelEditing = () => {
    setEditingMeal(null);
    setEditForm({
      title: "",
      meal_type: "breakfast" as "breakfast" | "lunch" | "dinner" | "snack",
      description: "",
      calories: "",
      protein: "",
      carbs: "",
      fat: "",
    });
  };

  const handleSave = async (mealId) => {
    try {
      await editMeal({
        id: mealId,
        meal: {
          title: editForm.title,
          meal_type: editForm.meal_type,
          description: editForm.description,
          calories: editForm.calories ? parseInt(editForm.calories) : null,
          protein: editForm.protein ? parseFloat(editForm.protein) : null,
          carbs: editForm.carbs ? parseFloat(editForm.carbs) : null,
          fat: editForm.fat ? parseFloat(editForm.fat) : null,
        },
      });
      setEditingMeal(null);
    } catch (error) {
      console.error("Error saving meal:", error);
    }
  };

  const handleDelete = async (mealId: string) => {
    try {
      await deleteMeal(mealId);
      setDeleteConfirm(null);
    } catch (error) {
      console.error("Error deleting meal:", error);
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
            <div className="relative overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="hidden md:table-cell">Description</TableHead>
                    <TableHead className="text-right">Calories</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Protein</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Carbs</TableHead>
                    <TableHead className="hidden md:table-cell text-right">Fat</TableHead>
                    <TableHead className="text-right">Time</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meals.map((meal) => (
                    <TableRow key={meal.id}>
                      <TableCell>
                        {editingMeal === meal.id ? (
                          <Input
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            className="w-full"
                          />
                        ) : (
                          <span className="font-medium">{meal.title}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editingMeal === meal.id ? (
                          <Select
                            value={editForm.meal_type}
                            onValueChange={(value) => setEditForm({ ...editForm, meal_type: value as "breakfast" | "lunch" | "dinner" | "snack" })}
                          >
                            <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="breakfast">Breakfast</SelectItem>
                              <SelectItem value="lunch">Lunch</SelectItem>
                              <SelectItem value="dinner">Dinner</SelectItem>
                              <SelectItem value="snack">Snack</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="flex items-center gap-2">
                            {getMealIcon(meal.meal_type)}
                            <span className="capitalize">{meal.meal_type || "Snack"}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell max-w-[200px] truncate">
                        {editingMeal === meal.id ? (
                          <Input
                            value={editForm.description}
                            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                            className="w-full"
                          />
                        ) : (
                          meal.description || "-"
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingMeal === meal.id ? (
                          <Input
                            type="number"
                            value={editForm.calories}
                            onChange={(e) => setEditForm({ ...editForm, calories: e.target.value })}
                            className="w-20 text-right"
                          />
                        ) : (
                          `${meal.calories || 0} kcal`
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-right">
                        {editingMeal === meal.id ? (
                          <Input
                            type="number"
                            value={editForm.protein}
                            onChange={(e) => setEditForm({ ...editForm, protein: e.target.value })}
                            className="w-20 text-right"
                          />
                        ) : (
                          `${meal.protein || 0}g`
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-right">
                        {editingMeal === meal.id ? (
                          <Input
                            type="number"
                            value={editForm.carbs}
                            onChange={(e) => setEditForm({ ...editForm, carbs: e.target.value })}
                            className="w-20 text-right"
                          />
                        ) : (
                          `${meal.carbs || 0}g`
                        )}
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-right">
                        {editingMeal === meal.id ? (
                          <Input
                            type="number"
                            value={editForm.fat}
                            onChange={(e) => setEditForm({ ...editForm, fat: e.target.value })}
                            className="w-20 text-right"
                          />
                        ) : (
                          `${meal.fat || 0}g`
                        )}
                      </TableCell>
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
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {editingMeal === meal.id ? (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleSave(meal.id)}
                                className="h-8 w-8"
                              >
                                <Save className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={cancelEditing}
                                className="h-8 w-8"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => startEditing(meal)}
                                className="h-8 w-8"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {deleteConfirm === meal.id ? (
                                <>
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleDelete(meal.id)}
                                    className="h-8 w-8"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setDeleteConfirm(null)}
                                    className="h-8 w-8"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeleteConfirm(meal.id)}
                                  className="h-8 w-8"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </>
                          )}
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
