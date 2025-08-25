import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Printer, Download } from "lucide-react";

interface FoodItem {
  name: string;
  category: string;
  isBasic: boolean; // true if it's a pantry staple
  benefits: string;
  checked: boolean;
}

const ShoppingList = () => {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [filter, setFilter] = useState<"all" | "basics" | "extras">("all");

  useEffect(() => {
    // Load saved items from localStorage
    const savedItems = localStorage.getItem('shoppingList');
    if (savedItems) {
      setFoodItems(JSON.parse(savedItems));
    } else {
      // Initialize with default items
      const defaultItems: FoodItem[] = [
        // Proteins
        { name: "Chicken breast", category: "Proteins", isBasic: true, benefits: "Lean protein source, versatile for many dishes", checked: false },
        { name: "Eggs", category: "Proteins", isBasic: true, benefits: "Complete protein, vitamin D, and healthy fats", checked: false },
        { name: "Greek yogurt", category: "Proteins", isBasic: true, benefits: "High protein, probiotics for gut health", checked: false },
        { name: "Salmon", category: "Proteins", isBasic: false, benefits: "Omega-3 fatty acids, high-quality protein", checked: false },
        { name: "Tofu", category: "Proteins", isBasic: false, benefits: "Plant-based protein, calcium-rich", checked: false },

        // Grains
        { name: "Oats", category: "Grains", isBasic: true, benefits: "Fiber, sustained energy, heart health", checked: false },
        { name: "Quinoa", category: "Grains", isBasic: true, benefits: "Complete protein, fiber, minerals", checked: false },
        { name: "Brown rice", category: "Grains", isBasic: true, benefits: "Fiber, minerals, sustained energy", checked: false },

        // Vegetables
        { name: "Spinach", category: "Vegetables", isBasic: true, benefits: "Iron, vitamins, antioxidants", checked: false },
        { name: "Sweet potatoes", category: "Vegetables", isBasic: true, benefits: "Vitamin A, fiber, complex carbs", checked: false },
        { name: "Broccoli", category: "Vegetables", isBasic: true, benefits: "Vitamin C, fiber, anti-inflammatory", checked: false },
        { name: "Bell peppers", category: "Vegetables", isBasic: true, benefits: "Vitamin C, antioxidants", checked: false },

        // Fruits
        { name: "Bananas", category: "Fruits", isBasic: true, benefits: "Potassium, quick energy, vitamin B6", checked: false },
        { name: "Berries", category: "Fruits", isBasic: false, benefits: "Antioxidants, fiber, low glycemic", checked: false },
        { name: "Apples", category: "Fruits", isBasic: true, benefits: "Fiber, antioxidants, convenient snack", checked: false },

        // Healthy Fats
        { name: "Avocados", category: "Healthy Fats", isBasic: false, benefits: "Healthy fats, fiber, potassium", checked: false },
        { name: "Olive oil", category: "Healthy Fats", isBasic: true, benefits: "Heart-healthy fats, antioxidants", checked: false },
        { name: "Nuts (mixed)", category: "Healthy Fats", isBasic: true, benefits: "Healthy fats, protein, minerals", checked: false },

        // Pantry Staples
        { name: "Chia seeds", category: "Pantry Staples", isBasic: false, benefits: "Omega-3s, fiber, protein", checked: false },
        { name: "Lentils", category: "Pantry Staples", isBasic: true, benefits: "Plant protein, fiber, iron", checked: false },
        { name: "Black beans", category: "Pantry Staples", isBasic: true, benefits: "Protein, fiber, minerals", checked: false },
      ];
      setFoodItems(defaultItems);
      localStorage.setItem('shoppingList', JSON.stringify(defaultItems));
    }
  }, []);

  const toggleItem = (index: number) => {
    const newItems = [...foodItems];
    newItems[index].checked = !newItems[index].checked;
    setFoodItems(newItems);
    localStorage.setItem('shoppingList', JSON.stringify(newItems));
  };

  const categories = Array.from(new Set(foodItems.map(item => item.category)));

  const filteredItems = foodItems.filter(item => {
    if (filter === "basics") return item.isBasic;
    if (filter === "extras") return !item.isBasic;
    return true;
  });

  const printList = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const checkedItems = foodItems.filter(item => item.checked);
    const html = `
      <html>
        <head>
          <title>Shopping List</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            .category { margin-top: 20px; }
            .category-title { color: #666; }
            .item { margin: 5px 0; }
          </style>
        </head>
        <body>
          <h1>Shopping List</h1>
          ${categories.map(category => `
            <div class="category">
              <h2 class="category-title">${category}</h2>
              ${checkedItems
                .filter(item => item.category === category)
                .map(item => `<div class="item">☐ ${item.name}</div>`)
                .join('')}
            </div>
          `).join('')}
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Healthy Shopping List</CardTitle>
            <CardDescription>
              Essential items to keep your kitchen stocked for healthy meals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-6">
              <div className="space-x-2">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  onClick={() => setFilter("all")}
                >
                  All Items
                </Button>
                <Button
                  variant={filter === "basics" ? "default" : "outline"}
                  onClick={() => setFilter("basics")}
                >
                  Pantry Basics
                </Button>
                <Button
                  variant={filter === "extras" ? "default" : "outline"}
                  onClick={() => setFilter("extras")}
                >
                  Extra Items
                </Button>
              </div>
              <div className="space-x-2">
                <Button variant="outline" onClick={printList}>
                  <Printer className="h-4 w-4 mr-2" />
                  Print List
                </Button>
              </div>
            </div>

            <div className="grid gap-6">
              {categories.map(category => {
                const categoryItems = filteredItems.filter(item => item.category === category);
                if (categoryItems.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="font-medium mb-3">{category}</h3>
                    <div className="grid gap-4">
                      {categoryItems.map((item, index) => (
                        <div key={item.name} className="flex items-start space-x-3">
                          <Checkbox
                            checked={item.checked}
                            onCheckedChange={() => toggleItem(foodItems.indexOf(item))}
                          />
                          <div className="space-y-1">
                            <label
                              htmlFor={item.name}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                            >
                              {item.name}
                              {item.isBasic && (
                                <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                  Basic
                                </span>
                              )}
                            </label>
                            <p className="text-sm text-muted-foreground">{item.benefits}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ShoppingList; 