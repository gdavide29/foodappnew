import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, RefreshCw, Plus, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useMeals } from "@/hooks/use-meals";
import { useToast } from "@/hooks/use-toast";
import { AddMealDialog } from "./AddMealDialog";
import { getMealRecommendations } from "@/services/recommendations";

export function MealRecommendations() {
  const { toast } = useToast();
  const { meals } = useMeals();
  const [isGenerating, setIsGenerating] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [generalAdvice, setGeneralAdvice] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showAddMealDialog, setShowAddMealDialog] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<"breakfast" | "lunch" | "dinner" | "snack">("snack");
  const [selectedFood, setSelectedFood] = useState<any>(null);

  useEffect(() => {
    generateRecommendations();
  }, [meals]);

  const generateRecommendations = async () => {
    setIsGenerating(true);
    setErrorMessage("");

    try {
      // Get today's meals and calculate progress
      const today = format(new Date(), 'yyyy-MM-dd');
      const todaysMeals = meals.filter(meal => 
        format(new Date(meal.consumed_at), 'yyyy-MM-dd') === today
      );

      const currentProgress = todaysMeals.reduce((acc, meal) => ({
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fat: acc.fat + (meal.fat || 0)
      }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

      // Get user targets from profile
      const savedProfile = localStorage.getItem('userNutritionProfile');
      const goals = savedProfile 
        ? JSON.parse(savedProfile)
        : {
          dailyCalorieTarget: 2000,
          proteinTarget: 150,
          carbsTarget: 250,
          fatTarget: 70
        };

      // Get AI recommendations
      const result = await getMealRecommendations(todaysMeals, goals, currentProgress);
      
      setRecommendations(result.recommendations);
      setGeneralAdvice(result.general_advice);

    } catch (error) {
      console.error("Error generating recommendations:", error);
      setErrorMessage("Failed to generate recommendations. Please check console for details.");
      toast({
        title: "Error",
        description: "Failed to generate meal recommendations. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddMeal = (mealType: "breakfast" | "lunch" | "dinner" | "snack", suggestion: any) => {
    setSelectedMealType(mealType);
    setSelectedFood({
      title: suggestion.name,
      description: suggestion.description,
      calories: suggestion.estimated_calories,
      protein: suggestion.estimated_protein,
      carbs: suggestion.estimated_carbs,
      fat: suggestion.estimated_fat,
      portion: suggestion.portion_size
    });
    setShowAddMealDialog(true);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-medium">Meal Recommendations</CardTitle>
            <CardDescription>Smart suggestions based on your goals</CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={generateRecommendations}
            disabled={isGenerating}
          >
            <RefreshCw className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {errorMessage && (
          <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
            {errorMessage}
          </div>
        )}
        
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-brand-primary" />
            <p className="text-sm text-muted-foreground">Generating personalized recommendations...</p>
          </div>
        ) : recommendations.length > 0 ? (
          <div className="space-y-6">
            {generalAdvice && (
              <div className="text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg">
                <p className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-brand-primary" />
                  {generalAdvice}
                </p>
              </div>
            )}
            
            {recommendations.map((rec, index) => (
              <div key={index} className="space-y-3">
                <h3 className="font-medium capitalize">{rec.meal_type}</h3>
                <div className="space-y-4">
                  {rec.suggestions.map((suggestion, sIndex) => (
                    <div key={sIndex} className="bg-card border rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h4 className="font-medium">{suggestion.name}</h4>
                          <p className="text-sm text-muted-foreground">{suggestion.description}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={() => handleAddMeal(rec.meal_type, suggestion)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Calories:</span>{" "}
                          {suggestion.estimated_calories} kcal
                        </div>
                        <div>
                          <span className="text-muted-foreground">Protein:</span>{" "}
                          {suggestion.estimated_protein}g
                        </div>
                        <div>
                          <span className="text-muted-foreground">Carbs:</span>{" "}
                          {suggestion.estimated_carbs}g
                        </div>
                        <div>
                          <span className="text-muted-foreground">Fat:</span>{" "}
                          {suggestion.estimated_fat}g
                        </div>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Portion:</span>{" "}
                        {suggestion.portion_size}
                      </div>
                      <div className="text-sm text-muted-foreground bg-secondary/30 p-2 rounded">
                        {suggestion.reasoning}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">No recommendations available.</p>
            <p className="text-sm text-muted-foreground">Click refresh to generate new suggestions.</p>
          </div>
        )}
      </CardContent>

      {showAddMealDialog && (
        <AddMealDialog
          type="custom"
          trigger={<div style={{ display: 'none' }} />}
          initialData={{
            title: selectedFood?.title || "",
            description: selectedFood?.description || "",
            meal_type: selectedMealType,
            calories: selectedFood?.calories?.toString() || "",
            protein: selectedFood?.protein?.toString() || "",
            carbs: selectedFood?.carbs?.toString() || "",
            fat: selectedFood?.fat?.toString() || "",
            portion: selectedFood?.portion || ""
          }}
        />
      )}
    </Card>
  );
} 