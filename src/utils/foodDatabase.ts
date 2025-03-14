
export interface FoodItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_size: string;
}

// Simple food database with common foods and their nutritional information per standard serving
export const foodDatabase: FoodItem[] = [
  {
    name: "banana",
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
    serving_size: "1 medium (118g)"
  },
  {
    name: "apple",
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    serving_size: "1 medium (182g)"
  },
  {
    name: "orange",
    calories: 62,
    protein: 1.2,
    carbs: 15.4,
    fat: 0.2,
    serving_size: "1 medium (131g)"
  },
  {
    name: "egg",
    calories: 72,
    protein: 6.3,
    carbs: 0.4,
    fat: 5,
    serving_size: "1 large (50g)"
  },
  {
    name: "chicken breast",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    serving_size: "100g, cooked"
  },
  {
    name: "salmon",
    calories: 206,
    protein: 22,
    carbs: 0,
    fat: 13,
    serving_size: "100g, cooked"
  },
  {
    name: "broccoli",
    calories: 31,
    protein: 2.5,
    carbs: 6,
    fat: 0.3,
    serving_size: "100g, raw"
  },
  {
    name: "rice",
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    serving_size: "100g, cooked"
  },
  {
    name: "bread",
    calories: 265,
    protein: 9,
    carbs: 49,
    fat: 3.2,
    serving_size: "100g (white bread)"
  },
  {
    name: "milk",
    calories: 42,
    protein: 3.4,
    carbs: 5,
    fat: 1,
    serving_size: "100ml (whole milk)"
  },
  {
    name: "yogurt",
    calories: 59,
    protein: 3.5,
    carbs: 5,
    fat: 3.3,
    serving_size: "100g (plain, whole milk)"
  },
  {
    name: "cheese",
    calories: 402,
    protein: 25,
    carbs: 1.3,
    fat: 33,
    serving_size: "100g (cheddar)"
  },
  {
    name: "potato",
    calories: 77,
    protein: 2,
    carbs: 17,
    fat: 0.1,
    serving_size: "100g, raw"
  },
  {
    name: "avocado",
    calories: 160,
    protein: 2,
    carbs: 8.5,
    fat: 14.7,
    serving_size: "100g"
  },
  {
    name: "chocolate",
    calories: 546,
    protein: 7.8,
    carbs: 61,
    fat: 31,
    serving_size: "100g (dark)"
  }
];

export const findFoodByName = (query: string): FoodItem | undefined => {
  if (!query) return undefined;
  
  const normalizedQuery = query.toLowerCase().trim();
  
  return foodDatabase.find(food => 
    food.name.toLowerCase().includes(normalizedQuery) ||
    normalizedQuery.includes(food.name.toLowerCase())
  );
};
