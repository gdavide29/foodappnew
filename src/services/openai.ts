import { FoodItem } from "@/utils/foodDatabase";

export type AINutrition = FoodItem & { assumptions?: string };

// Common food categories
const FOOD_CATEGORIES = [
  "Fruits", "Vegetables", "Grains", "Protein Foods", "Dairy", 
  "Snacks", "Beverages", "Desserts", "Fast Food", "Condiments"
];

// Food databases for common serving sizes and nutrition profiles
const FOOD_PROFILES = {
  "Fruits": { 
    serving: "1 medium piece or 1 cup",
    calories: [60, 120], protein: [0.5, 2], carbs: [15, 30], fat: [0, 1]
  },
  "Vegetables": { 
    serving: "1 cup raw or 1/2 cup cooked",
    calories: [25, 80], protein: [1, 5], carbs: [5, 15], fat: [0, 1]
  },
  "Grains": { 
    serving: "1/2 cup cooked or 1 slice",
    calories: [80, 200], protein: [2, 7], carbs: [15, 40], fat: [0.5, 4]
  },
  "Protein Foods": { 
    serving: "3 oz cooked or 1/4 cup",
    calories: [120, 250], protein: [15, 30], carbs: [0, 10], fat: [3, 15]
  },
  "Dairy": { 
    serving: "1 cup or 1.5 oz cheese",
    calories: [80, 180], protein: [7, 12], carbs: [5, 15], fat: [0, 10]
  },
  "Snacks": { 
    serving: "1 oz or 1 small package",
    calories: [100, 200], protein: [1, 5], carbs: [10, 25], fat: [3, 12]
  },
  "Beverages": { 
    serving: "8 fl oz or 1 cup",
    calories: [0, 150], protein: [0, 2], carbs: [0, 20], fat: [0, 2]
  },
  "Desserts": { 
    serving: "1 piece or 1/2 cup",
    calories: [150, 400], protein: [1, 6], carbs: [20, 60], fat: [5, 20]
  },
  "Fast Food": { 
    serving: "1 regular serving",
    calories: [250, 700], protein: [10, 30], carbs: [20, 80], fat: [10, 40]
  },
  "Condiments": { 
    serving: "1 tbsp or 1 packet",
    calories: [5, 50], protein: [0, 1], carbs: [0, 10], fat: [0, 5]
  }
};

// Helper function to generate random number within range
function randomInRange(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}

// Function to determine most likely category based on food name
function guessCategory(foodName: string): string {
  const foodLower = foodName.toLowerCase();
  
  // Common foods in each category for better matching
  const categoryKeywords = {
    "Fruits": ["apple", "banana", "orange", "grape", "berry", "peach", "pear", "melon", "fruit"],
    "Vegetables": ["carrot", "broccoli", "spinach", "lettuce", "potato", "onion", "tomato", "veg", "salad", "veggie"],
    "Grains": ["bread", "rice", "pasta", "cereal", "oat", "grain", "wheat", "toast", "bagel", "cracker"],
    "Protein Foods": ["chicken", "beef", "pork", "fish", "salmon", "tuna", "egg", "bean", "lentil", "tofu", "meat", "protein"],
    "Dairy": ["milk", "yogurt", "cheese", "cream", "dairy", "butter"],
    "Snacks": ["chip", "crisp", "pretzel", "popcorn", "snack", "nut", "seed"],
    "Beverages": ["water", "coffee", "tea", "juice", "soda", "drink", "smoothie", "beverage"],
    "Desserts": ["cake", "cookie", "ice cream", "chocolate", "pudding", "dessert", "sweet", "candy", "pie"],
    "Fast Food": ["burger", "pizza", "fries", "sandwich", "taco", "burrito", "nugget", "fast food"],
    "Condiments": ["sauce", "dressing", "ketchup", "mustard", "mayo", "condiment", "oil", "syrup"]
  };
  
  // Find category with most keyword matches
  let bestCategory = "Snacks"; // Default
  let highestMatches = 0;
  
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    let matches = 0;
    for (const keyword of keywords) {
      if (foodLower.includes(keyword)) {
        matches++;
      }
    }
    
    if (matches > highestMatches) {
      highestMatches = matches;
      bestCategory = category;
    }
  }
  
  return bestCategory;
}

// Function to standardize food name (capitalize properly)
function standardizeName(name: string): string {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// Helper function to get user profile
function getUserProfile() {
  try {
    const profileData = localStorage.getItem('userNutritionProfile');
    if (profileData) {
      return JSON.parse(profileData);
    }
  } catch (error) {
    console.error("Error retrieving user profile:", error);
  }
  return null;
}

// Generate nutrition info using local algorithm as fallback
function generateLocalNutritionInfo(foodName: string): AINutrition {
  // Get user profile for personalization if available
  const userProfile = getUserProfile();
  
  // Guess the most appropriate category
  const category = guessCategory(foodName);
  
  // Get profile ranges for this category
  const profile = FOOD_PROFILES[category];
  
  // Base values
  let calories = randomInRange(profile.calories[0], profile.calories[1]);
  let protein = randomInRange(profile.protein[0], profile.protein[1]);
  let carbs = randomInRange(profile.carbs[0], profile.carbs[1]);
  let fat = randomInRange(profile.fat[0], profile.fat[1]);
  
  // Personalize based on user profile if available
  if (userProfile && userProfile.goal) {
    // Adjust macros based on user goals
    if (userProfile.goal === 'weightLoss') {
      calories = calories * 0.85; // Reduce calories for weight loss
      protein = protein * 1.2; // Increase protein for satiety
      fat = fat * 0.8; // Reduce fat
    } else if (userProfile.goal === 'muscleGain') {
      calories = calories * 1.15; // Increase calories for muscle gain
      protein = protein * 1.5; // Significantly increase protein
    }
    
    // Round to 1 decimal place
    calories = Math.round(calories);
    protein = Math.round(protein * 10) / 10;
    carbs = Math.round(carbs * 10) / 10;
    fat = Math.round(fat * 10) / 10;
  }
  
  // Very simple ingredient assumptions based on common patterns
  const assumptions = (() => {
    const lower = foodName.toLowerCase();
    const parts = lower
      .replace(/\+/g, ' and ')
      .split(/,| with | and /g)
      .map(s => s.trim())
      .filter(Boolean);

    const guessGram = (token: string) => {
      if (/(rice|pasta|noodle|bread|potato)/.test(token)) return 150;
      if (/(chicken|beef|pork|fish|tuna|salmon|egg|tofu|lentil|bean)/.test(token)) return 120;
      if (/(salad|lettuce|spinach|broccoli|carrot|veg|vegetable|tomato|onion)/.test(token)) return 80;
      if (/(sauce|oil|dressing|cheese|butter)/.test(token)) return 20;
      return 100;
    };

    if (parts.length >= 2) {
      const phr = parts.slice(0, 4)
        .map(p => `${p} ${guessGram(p)}g`)
        .join(', ');
      return `Assumptions: ${phr}.`;
    }
    return `Assumptions: single item estimate for "${lower}".`;
  })();

  return {
    name: standardizeName(foodName),
    category: category,
    calories: calories,
    protein: protein,
    carbs: carbs,
    fat: fat,
    serving_size: profile.serving,
    assumptions
  };
}

export async function getNutritionInfo(foodName: string): Promise<AINutrition | null> {
  if (!foodName.trim()) {
    console.error("Food name cannot be empty");
    return null;
  }
  
  // First try to use OpenAI API
  try {
    const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
    
    // If no valid API key, fall back to local generation immediately
    if (!OPENAI_API_KEY || OPENAI_API_KEY === 'your-api-key-here') {
      console.log("No valid OpenAI API key found, using local generation");
      return generateLocalNutritionInfo(foodName);
    }
    
    console.log("Starting OpenAI API request for:", foodName);
    
    // Set timeout for API call (8 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    
    // Get user profile data to personalize the response
    const userProfile = getUserProfile();
    let userContext = "";
    
    if (userProfile) {
      userContext = `
      Consider these details about the user when suggesting nutritional information:
      - Weight: ${userProfile.weight} kg
      - Height: ${userProfile.height} cm
      - Age: ${userProfile.age}
      - Gender: ${userProfile.gender}
      - Activity level: ${userProfile.activityLevel}
      - Fitness goal: ${userProfile.goal}
      - Daily calorie target: ${userProfile.dailyCalorieTarget} kcal
      - Daily protein target: ${userProfile.proteinTarget}g
      - Daily carbs target: ${userProfile.carbsTarget}g
      - Daily fat target: ${userProfile.fatTarget}g
      
      Suggest appropriate serving sizes and nutrition values aligned with this profile.
      `;
    }
    
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-2024-07-18",
        messages: [
          {
            role: "system",
            content: `You are a nutrition expert. Format your response ONLY as valid JSON with no additional text. ${userContext}`
          },
          {
            role: "user",
            content: `Provide accurate nutritional information for 1 standard serving of ${foodName}. The food name can be a complete meal and include different ingredients, so please keep that in mind. 
            Include ONLY a JSON object with these exact fields:
            {
              "name": "standardized food name",
              "category": "food category",
              "calories": number,
              "protein": number,
              "carbs": number,
              "fat": number,
              "serving_size": "standard serving description",
              "assumptions": "short sentence listing estimated grams per main ingredients, e.g., 'rice 150g, tuna 120g'"
            }`
          }
        ],
        temperature: 0.3
      }),
      signal: controller.signal
    });
    
    // Clear the timeout
    clearTimeout(timeoutId);

    // Log response status for debugging
    console.log(`OpenAI API response status: ${response.status}`);
    
    if (!response.ok) {
      let errorBody = "";
      try {
        const errorData = await response.json();
        errorBody = JSON.stringify(errorData);
      } catch (e) {
        errorBody = "Could not parse error response";
      }
      
      console.error(`OpenAI API error (${response.status}):`, errorBody);
      // Fall back to local generation
      console.log("Falling back to local generation due to API error");
      return generateLocalNutritionInfo(foodName);
    }

    const data = await response.json();
    console.log("OpenAI API response received:", data);
    
    if (!data.choices?.[0]?.message?.content) {
      console.error("Unexpected API response format:", data);
      // Fall back to local generation
      console.log("Falling back to local generation due to unexpected response format");
      return generateLocalNutritionInfo(foodName);
    }

    let contentText = data.choices[0].message.content.trim();
    console.log("Raw response content:", contentText);
    
    // Try to extract JSON if it's wrapped in code blocks or has extra text
    if (contentText.includes("```json")) {
      const jsonMatch = contentText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch && jsonMatch[1]) {
        contentText = jsonMatch[1].trim();
      }
    } else if (contentText.includes("```")) {
      const jsonMatch = contentText.match(/```\n?([\s\S]*?)\n?```/);
      if (jsonMatch && jsonMatch[1]) {
        contentText = jsonMatch[1].trim();
      }
    }
    
    // Try to find JSON object if there's extra text
    const jsonMatch = contentText.match(/(\{[\s\S]*\})/);
    if (jsonMatch && jsonMatch[1]) {
      contentText = jsonMatch[1].trim();
    }
    
    let nutritionData;
    try {
      nutritionData = JSON.parse(contentText);
      console.log("Parsed nutrition data:", nutritionData);
    } catch (parseError) {
      console.error("Failed to parse OpenAI response as JSON:", contentText);
      // Fall back to local generation
      console.log("Falling back to local generation due to JSON parsing error");
      return generateLocalNutritionInfo(foodName);
    }

    // Validate and convert the data
    const requiredFields = ["name", "category", "calories", "protein", "carbs", "fat", "serving_size"]; // assumptions is optional
    for (const field of requiredFields) {
      if (!(field in nutritionData)) {
        console.error(`Missing required field '${field}' in response:`, nutritionData);
        // Fall back to local generation
        console.log(`Falling back to local generation due to missing field: ${field}`);
        return generateLocalNutritionInfo(foodName);
      }
    }

    // Ensure numerical values are actually numbers
    nutritionData.calories = Number(nutritionData.calories);
    nutritionData.protein = Number(nutritionData.protein);
    nutritionData.carbs = Number(nutritionData.carbs);
    nutritionData.fat = Number(nutritionData.fat);

    if (isNaN(nutritionData.calories) || isNaN(nutritionData.protein) || 
        isNaN(nutritionData.carbs) || isNaN(nutritionData.fat)) {
      console.error("Invalid numerical values in response:", nutritionData);
      // Fall back to local generation
      console.log("Falling back to local generation due to invalid numerical values");
      return generateLocalNutritionInfo(foodName);
    }

    // Final data that will be returned from OpenAI
    const result: AINutrition = {
      name: nutritionData.name,
      category: nutritionData.category,
      calories: nutritionData.calories,
      protein: nutritionData.protein,
      carbs: nutritionData.carbs,
      fat: nutritionData.fat,
      serving_size: nutritionData.serving_size,
      assumptions: typeof nutritionData.assumptions === 'string' ? nutritionData.assumptions : undefined
    };
    
    console.log("Final OpenAI nutrition info:", result);
    return result;
  } catch (error) {
    console.error("Error in OpenAI nutrition process:", error);
    // Fall back to local generation for any error
    console.log("Falling back to local generation due to exception");
    return generateLocalNutritionInfo(foodName);
  }
} 