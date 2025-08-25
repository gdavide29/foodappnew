import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useMeals } from "@/hooks/use-meals";
import { Camera, PlusCircle, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ImageFoodRecognition } from "./ImageFoodRecognition";
import { getNutritionInfo } from "@/services/openai";

export function AddMealDialog({ 
  trigger, 
  type = "custom",
  initialData = {
    title: "",
    description: "",
    meal_type: "breakfast" as "breakfast" | "lunch" | "dinner" | "snack",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    portion: ""
  }
}) {
  const [open, setOpen] = useState(false);
  const { addMeal, isAdding } = useMeals();
  const { toast } = useToast();
  const [formData, setFormData] = useState(initialData);
  const [selectedFoodName, setSelectedFoodName] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [isGettingAISuggestion, setIsGettingAISuggestion] = useState(false);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      meal_type: "breakfast",
      calories: "",
      protein: "",
      carbs: "",
      fat: "",
      portion: ""
    });
  };

  const handleAISuggestion = async () => {
    if (!formData.title) {
      toast({
        title: "Enter food name",
        description: "Please enter a food name to get AI suggestions.",
        variant: "destructive"
      });
      return;
    }

    setIsGettingAISuggestion(true);
    try {
      const aiFood = await getNutritionInfo(formData.title);
      if (aiFood) {
        setSelectedFoodName(formData.title);
        // Only update nutritional values, keep user's inputs as-is
        setFormData((prev) => ({
          ...prev,
          calories: aiFood.calories.toString(),
          protein: aiFood.protein.toString(),
          carbs: aiFood.carbs.toString(),
          fat: aiFood.fat.toString(),
          // If the user left description empty, fill with AI assumptions listing grams per ingredient
          description: prev.description?.trim()
            ? prev.description
            : aiFood.assumptions
        }));
        
        toast({
          title: "AI Nutrition Data",
          description: `Calculated nutritional values for "${formData.title}"`,
        });
      } else {
        toast({
          title: "AI Suggestion Failed",
          description: "Could not get AI suggestions. Please try again or enter values manually.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error getting AI nutrition data:", error);
      toast({
        title: "AI Suggestion Failed",
        description: "Could not get AI suggestions. Please try again or enter values manually.",
        variant: "destructive"
      });
    } finally {
      setIsGettingAISuggestion(false);
    }
  };

  // Removed local sample lookup - rely on AI suggestion or manual input

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Only check for title if we're not in camera mode
    if (type !== "camera" && !formData.title) {
      toast({
        title: "Missing Information",
        description: "Please enter a meal title.",
        variant: "destructive"
      });
      return;
    }

    // For camera mode, ensure we have nutritional data
    if (type === "camera" && !formData.calories) {
      toast({
        title: "Missing Information",
        description: "Please wait for the image analysis to complete or enter nutritional values manually.",
        variant: "destructive"
      });
      return;
    }

    try {
      await addMeal({
        title: formData.title || "Uploaded Meal", // Fallback title for camera uploads
        description: formData.description || null,
        meal_type: formData.meal_type || "snack",
        calories: formData.calories ? parseInt(formData.calories) : null,
        protein: formData.protein ? parseFloat(formData.protein) : null,
        carbs: formData.carbs ? parseFloat(formData.carbs) : null,
        fat: formData.fat ? parseFloat(formData.fat) : null,
        image_url: null,
        barcode: null
      });
      
      resetForm();
      setSelectedFoodName(null);
      setOpen(false);

      toast({
        title: "Success",
        description: "Meal added successfully!",
      });
    } catch (error) {
      console.error("Error adding meal:", error);
      toast({
        title: "Error",
        description: "Failed to add meal. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getIcon = () => (type === "camera" ? <Camera className="h-6 w-6" /> : <PlusCircle className="h-6 w-6" />);

  const getTitle = () => (type === "camera" ? "Add Meal from Photo" : "Add Meal Manually");

  const handleFoodDetected = (detectedFoods: Array<{
    name: string;
    confidence: number;
    estimated_calories: number;
    estimated_portion: string;
    macros: {
      protein_g: number;
      carbs_g: number;
      fat_g: number;
    };
  }>) => {
    if (detectedFoods.length > 0) {
      const selectedFood = detectedFoods[0]; // Use the first detected food
      setFormData(prev => ({
        ...prev,
        title: selectedFood.name,
        calories: selectedFood.estimated_calories.toString(),
        protein: selectedFood.macros.protein_g.toString(),
        carbs: selectedFood.macros.carbs_g.toString(),
        fat: selectedFood.macros.fat_g.toString(),
        portion: selectedFood.estimated_portion
      }));

      // If there are multiple foods detected, show them in the description
      if (detectedFoods.length > 1) {
        const otherFoods = detectedFoods.slice(1)
          .map(food => `${food.name} (${food.estimated_portion})`)
          .join(', ');
        setFormData(prev => ({
          ...prev,
          description: `Also contains: ${otherFoods}`
        }));
      }
    }
    setIsAnalyzingImage(false);
  };

  // Removed local selection flow – AI or manual entry only

  const renderContent = () => {
    if (type === "camera") {
      return (
        <div className="space-y-4">
          <ImageFoodRecognition
            onFoodDetected={handleFoodDetected}
            isLoading={isAnalyzingImage}
          />
          <div className="grid gap-2">
            <Label htmlFor="meal_type">Meal Type</Label>
            <Select
              value={formData.meal_type}
              onValueChange={(value) => handleSelectChange("meal_type", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select meal type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="breakfast">Breakfast</SelectItem>
                <SelectItem value="lunch">Lunch</SelectItem>
                <SelectItem value="dinner">Dinner</SelectItem>
                <SelectItem value="snack">Snack</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {formData.calories && (
            <div className="space-y-4">
              <div className="text-sm space-y-2 p-3 bg-secondary rounded-lg">
                <h4 className="font-medium">Detected Nutritional Info:</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>Calories: {formData.calories} kcal</div>
                  <div>Protein: {formData.protein}g</div>
                  <div>Carbs: {formData.carbs}g</div>
                  <div>Fat: {formData.fat}g</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="text-sm font-medium">Edit Values:</div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="calories">Calories (kcal)</Label>
                    <Input
                      id="calories"
                      name="calories"
                      type="number"
                      value={formData.calories}
                      onChange={handleChange}
                      placeholder="e.g. 350"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="protein">Protein (g)</Label>
                    <Input
                      id="protein"
                      name="protein"
                      type="number"
                      step="0.1"
                      value={formData.protein}
                      onChange={handleChange}
                      placeholder="e.g. 25"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="carbs">Carbs (g)</Label>
                    <Input
                      id="carbs"
                      name="carbs"
                      type="number"
                      step="0.1"
                      value={formData.carbs}
                      onChange={handleChange}
                      placeholder="e.g. 40"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="fat">Fat (g)</Label>
                    <Input
                      id="fat"
                      name="fat"
                      type="number"
                      step="0.1"
                      value={formData.fat}
                      onChange={handleChange}
                      placeholder="e.g. 15"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="title">Meal Name</Label>
          <div className="relative flex gap-2">
            <div className="flex-1 relative">
              <Input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Banana, Apple, Chicken breast"
                required
                className={selectedFoodName ? "border-green-500" : ""}
              />
              {/* Subtle badge will appear after calculation */}
              {selectedFoodName && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500 text-xs">AI</div>
              )}
            </div>
          </div>
          {selectedFoodName && (
            <p className="text-xs text-green-600">AI values applied for {selectedFoodName}</p>
          )}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="meal_type">Meal Type</Label>
          <Select
            value={formData.meal_type}
            onValueChange={(value) => handleSelectChange("meal_type", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select meal type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="breakfast">Breakfast</SelectItem>
              <SelectItem value="lunch">Lunch</SelectItem>
              <SelectItem value="dinner">Dinner</SelectItem>
              <SelectItem value="snack">Snack</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="description">Description (Optional)</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add notes about your meal"
            className="resize-none"
          />
        </div>
        <div className="flex justify-end">
          <Button 
            type="button" 
            variant="secondary" 
            onClick={handleAISuggestion}
            disabled={isGettingAISuggestion}
          >
            {isGettingAISuggestion ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Calculate nutritional values
              </>
            )}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="calories">Calories (kcal)</Label>
            <Input
              id="calories"
              name="calories"
              type="number"
              value={formData.calories}
              onChange={handleChange}
              placeholder="e.g. 350"
              className={selectedFoodName ? "border-green-500" : ""}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="protein">Protein (g)</Label>
            <Input
              id="protein"
              name="protein"
              type="number"
              step="0.1"
              value={formData.protein}
              onChange={handleChange}
              placeholder="e.g. 25"
              className={selectedFoodName ? "border-green-500" : ""}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="carbs">Carbs (g)</Label>
            <Input
              id="carbs"
              name="carbs"
              type="number"
              step="0.1"
              value={formData.carbs}
              onChange={handleChange}
              placeholder="e.g. 40"
              className={selectedFoodName ? "border-green-500" : ""}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fat">Fat (g)</Label>
            <Input
              id="fat"
              name="fat"
              type="number"
              step="0.1"
              value={formData.fat}
              onChange={handleChange}
              placeholder="e.g. 15"
              className={selectedFoodName ? "border-green-500" : ""}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getIcon()}
            <span>{getTitle()}</span>
          </DialogTitle>
          <DialogDescription>
            {type === "camera" 
              ? "Take a photo of your food to automatically identify it."
              : "Enter meal details to track your nutrition."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          {renderContent()}
          <DialogFooter>
            <Button type="submit" disabled={isAdding || isAnalyzingImage}>
              {isAdding ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding Meal...
                </>
              ) : (
                "Add Meal"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
