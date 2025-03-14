export interface FoodItem {
  name: string;
  category: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_size: string;
}

// Comprehensive food database with common foods and their nutritional information per standard serving
export const foodDatabase: FoodItem[] = [
  // Fruits
  {
    name: "banana",
    category: "fruits",
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
    serving_size: "1 medium (118g)"
  },
  {
    name: "apple",
    category: "fruits",
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    serving_size: "1 medium (182g)"
  },
  {
    name: "orange",
    category: "fruits",
    calories: 62,
    protein: 1.2,
    carbs: 15.4,
    fat: 0.2,
    serving_size: "1 medium (131g)"
  },
  {
    name: "strawberries",
    category: "fruits",
    calories: 32,
    protein: 0.7,
    carbs: 7.7,
    fat: 0.3,
    serving_size: "100g"
  },
  {
    name: "blueberries",
    category: "fruits",
    calories: 57,
    protein: 0.7,
    carbs: 14.5,
    fat: 0.3,
    serving_size: "100g"
  },
  {
    name: "mango",
    category: "fruits",
    calories: 60,
    protein: 0.8,
    carbs: 15,
    fat: 0.4,
    serving_size: "100g"
  },

  // Vegetables
  {
    name: "broccoli",
    category: "vegetables",
    calories: 31,
    protein: 2.5,
    carbs: 6,
    fat: 0.3,
    serving_size: "100g, raw"
  },
  {
    name: "spinach",
    category: "vegetables",
    calories: 23,
    protein: 2.9,
    carbs: 3.6,
    fat: 0.4,
    serving_size: "100g, raw"
  },
  {
    name: "kale",
    category: "vegetables",
    calories: 49,
    protein: 4.3,
    carbs: 8.8,
    fat: 0.9,
    serving_size: "100g, raw"
  },
  {
    name: "carrot",
    category: "vegetables",
    calories: 41,
    protein: 0.9,
    carbs: 9.6,
    fat: 0.2,
    serving_size: "100g, raw"
  },
  {
    name: "sweet potato",
    category: "vegetables",
    calories: 86,
    protein: 1.6,
    carbs: 20.1,
    fat: 0.1,
    serving_size: "100g, raw"
  },

  // Proteins
  {
    name: "chicken breast",
    category: "proteins",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    serving_size: "100g, cooked"
  },
  {
    name: "salmon",
    category: "proteins",
    calories: 206,
    protein: 22,
    carbs: 0,
    fat: 13,
    serving_size: "100g, cooked"
  },
  {
    name: "egg",
    category: "proteins",
    calories: 72,
    protein: 6.3,
    carbs: 0.4,
    fat: 5,
    serving_size: "1 large (50g)"
  },
  {
    name: "tofu",
    category: "proteins",
    calories: 76,
    protein: 8,
    carbs: 1.9,
    fat: 4.8,
    serving_size: "100g"
  },
  {
    name: "tempeh",
    category: "proteins",
    calories: 192,
    protein: 20.3,
    carbs: 7.6,
    fat: 11.3,
    serving_size: "100g"
  },
  {
    name: "black beans",
    category: "proteins",
    calories: 132,
    protein: 8.9,
    carbs: 23.7,
    fat: 0.5,
    serving_size: "100g, cooked"
  },

  // Grains
  {
    name: "white rice",
    category: "grains",
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    serving_size: "100g, cooked"
  },
  {
    name: "brown rice",
    category: "grains",
    calories: 112,
    protein: 2.6,
    carbs: 23.5,
    fat: 0.9,
    serving_size: "100g, cooked"
  },
  {
    name: "quinoa",
    category: "grains",
    calories: 120,
    protein: 4.4,
    carbs: 21.3,
    fat: 1.9,
    serving_size: "100g, cooked"
  },
  {
    name: "oatmeal",
    category: "grains",
    calories: 68,
    protein: 2.4,
    carbs: 12,
    fat: 1.4,
    serving_size: "100g, cooked"
  },

  // Dairy & Alternatives
  {
    name: "whole milk",
    category: "dairy",
    calories: 42,
    protein: 3.4,
    carbs: 5,
    fat: 1,
    serving_size: "100ml"
  },
  {
    name: "almond milk",
    category: "dairy",
    calories: 13,
    protein: 0.4,
    carbs: 0.3,
    fat: 1.1,
    serving_size: "100ml"
  },
  {
    name: "greek yogurt",
    category: "dairy",
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    serving_size: "100g"
  },
  {
    name: "cheddar cheese",
    category: "dairy",
    calories: 402,
    protein: 25,
    carbs: 1.3,
    fat: 33,
    serving_size: "100g"
  },

  // Snacks & Desserts
  {
    name: "dark chocolate",
    category: "snacks",
    calories: 546,
    protein: 7.8,
    carbs: 61,
    fat: 31,
    serving_size: "100g"
  },
  {
    name: "almonds",
    category: "snacks",
    calories: 579,
    protein: 21.2,
    carbs: 21.7,
    fat: 49.9,
    serving_size: "100g"
  },
  {
    name: "potato chips",
    category: "snacks",
    calories: 536,
    protein: 7,
    carbs: 53,
    fat: 35,
    serving_size: "100g"
  },

  // Prepared Meals
  {
    name: "pizza slice",
    category: "prepared",
    calories: 285,
    protein: 12.2,
    carbs: 35.7,
    fat: 10.4,
    serving_size: "1 slice (107g)"
  },
  {
    name: "hamburger",
    category: "prepared",
    calories: 254,
    protein: 14.2,
    carbs: 27.8,
    fat: 9.7,
    serving_size: "1 burger (110g)"
  },
  {
    name: "caesar salad",
    category: "prepared",
    calories: 184,
    protein: 7.9,
    carbs: 8.2,
    fat: 14.3,
    serving_size: "100g"
  }
];

// Helper function to get all food categories
export const getFoodCategories = (): string[] => {
  return [...new Set(foodDatabase.map(food => food.category))];
};

// Helper function to get foods by category
export const getFoodsByCategory = (category: string): FoodItem[] => {
  return foodDatabase.filter(food => food.category.toLowerCase() === category.toLowerCase());
};

// Enhanced search function with fuzzy matching
export const findFoodByName = (query: string): FoodItem[] => {
  if (!query) return [];
  
  const normalizedQuery = query.toLowerCase().trim();
  
  return foodDatabase.filter(food => {
    const normalizedName = food.name.toLowerCase();
    return normalizedName.includes(normalizedQuery) ||
           normalizedQuery.includes(normalizedName) ||
           // Add fuzzy matching by checking if all query characters appear in sequence
           [...normalizedQuery].every((char, i) => 
             normalizedName.indexOf(char, i) !== -1
           );
  });
};
