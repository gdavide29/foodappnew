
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
import { Camera, Barcode, Search, PlusCircle, Loader2, Info } from "lucide-react";
import { findFoodByName, FoodItem } from "@/utils/foodDatabase";
import { useToast } from "@/hooks/use-toast";

export function AddMealDialog({ trigger, type = "custom" }) {
  const [open, setOpen] = useState(false);
  const { addMeal, isAdding } = useMeals();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    meal_type: "snack" as "breakfast" | "lunch" | "dinner" | "snack",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
  });
  const [matchedFood, setMatchedFood] = useState<FoodItem | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  useEffect(() => {
    // Look up nutritional information when user types food name
    if (formData.title) {
      setIsLookingUp(true);
      
      // Small delay to avoid looking up on every keystroke
      const timer = setTimeout(() => {
        const foundFood = findFoodByName(formData.title);
        setMatchedFood(foundFood || null);
        
        if (foundFood) {
          // Auto-fill nutritional values
          setFormData(prev => ({
            ...prev,
            calories: foundFood.calories.toString(),
            protein: foundFood.protein.toString(),
            carbs: foundFood.carbs.toString(),
            fat: foundFood.fat.toString(),
            description: prev.description || `Standard serving: ${foundFood.serving_size}`
          }));
          
          toast({
            title: "Food found!",
            description: `Nutritional data filled for ${foundFood.name} (${foundFood.serving_size})`,
          });
        }
        
        setIsLookingUp(false);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [formData.title, toast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title) {
      alert("Please enter a meal title");
      return;
    }

    try {
      await addMeal({
        title: formData.title,
        description: formData.description || null,
        meal_type: formData.meal_type || "snack",
        calories: formData.calories ? parseInt(formData.calories) : null,
        protein: formData.protein ? parseFloat(formData.protein) : null,
        carbs: formData.carbs ? parseFloat(formData.carbs) : null,
        fat: formData.fat ? parseFloat(formData.fat) : null,
        image_url: null,
        barcode: null
      });
      
      setFormData({
        title: "",
        description: "",
        meal_type: "snack",
        calories: "",
        protein: "",
        carbs: "",
        fat: "",
      });
      
      setMatchedFood(null);
      setOpen(false);
    } catch (error) {
      console.error("Error adding meal:", error);
    }
  };

  const getIcon = () => {
    switch (type) {
      case "camera":
        return <Camera className="h-6 w-6" />;
      case "barcode":
        return <Barcode className="h-6 w-6" />;
      case "search":
        return <Search className="h-6 w-6" />;
      case "custom":
      default:
        return <PlusCircle className="h-6 w-6" />;
    }
  };

  const getTitle = () => {
    switch (type) {
      case "camera":
        return "Add Meal from Photo";
      case "barcode":
        return "Scan Barcode";
      case "search":
        return "Search Food";
      case "custom":
      default:
        return "Add Custom Meal";
    }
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
            Enter meal details to track your nutrition.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Meal Name</Label>
              <div className="relative">
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Banana, Apple, Chicken breast"
                  required
                  className={matchedFood ? "border-green-500" : ""}
                />
                {isLookingUp && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                )}
                {matchedFood && !isLookingUp && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-500">
                    <Info className="h-4 w-4" />
                  </div>
                )}
              </div>
              {matchedFood && (
                <p className="text-xs text-green-600">
                  Values for {matchedFood.name} ({matchedFood.serving_size})
                </p>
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
                  className={matchedFood ? "border-green-500" : ""}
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
                  className={matchedFood ? "border-green-500" : ""}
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
                  className={matchedFood ? "border-green-500" : ""}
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
                  className={matchedFood ? "border-green-500" : ""}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isAdding}>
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
