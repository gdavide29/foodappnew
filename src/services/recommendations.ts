import { Meal } from "@/types";
import OpenAI from 'openai';

interface NutritionGoals {
  dailyCalorieTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
}

interface MealProgress {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface RecommendationResponse {
  recommendations: Array<{
    meal_type: "breakfast" | "lunch" | "dinner" | "snack";
    suggestions: Array<{
      name: string;
      description: string;
      estimated_calories: number;
      estimated_protein: number;
      estimated_carbs: number;
      estimated_fat: number;
      portion_size: string;
      reasoning: string;
    }>;
  }>;
  general_advice: string;
}

// Sample recommendations for when API is not available
const getSampleRecommendations = (
  remainingTargets: MealProgress,
  currentHour: number
): RecommendationResponse => {
  const mealType = currentHour < 11 ? "breakfast" : 
                   currentHour < 15 ? "lunch" :
                   currentHour < 21 ? "dinner" : "snack";

  return {
    recommendations: [
      {
        meal_type: mealType,
        suggestions: [
          {
            name: "Balanced Protein Bowl",
            description: "A nutritious mix of lean protein, whole grains, and vegetables",
            estimated_calories: Math.min(500, remainingTargets.calories),
            estimated_protein: Math.min(30, remainingTargets.protein),
            estimated_carbs: Math.min(50, remainingTargets.carbs),
            estimated_fat: Math.min(15, remainingTargets.fat),
            portion_size: "1 bowl (400g)",
            reasoning: "This balanced meal helps meet your remaining nutritional targets while providing a good mix of nutrients."
          }
        ]
      }
    ],
    general_advice: "Try to spread your remaining calories and nutrients across your remaining meals. Focus on protein-rich foods and include plenty of vegetables."
  };
};

// Hard-coded recommendations for testing
const getHardcodedRecommendations = (
  remainingTargets: MealProgress,
  currentHour: number
): RecommendationResponse => {
  const recommendations = [];
  
  // Calculate target distribution based on remaining meals
  let mealsLeft = 0;
  if (currentHour < 11) mealsLeft += 3; // breakfast, lunch, dinner
  else if (currentHour < 15) mealsLeft += 2; // lunch, dinner
  else if (currentHour < 21) mealsLeft += 1; // dinner

  // Add snacks based on remaining calories
  const snacksNeeded = Math.ceil(remainingTargets.calories / 400); // Roughly estimate needed snacks
  const totalMeals = mealsLeft + Math.min(snacksNeeded, 3); // Cap at 3 snacks max

  // Calculate per-meal targets
  const perMealTargets = {
    calories: Math.round(remainingTargets.calories / totalMeals),
    protein: Math.round(remainingTargets.protein / totalMeals),
    carbs: Math.round(remainingTargets.carbs / totalMeals),
    fat: Math.round(remainingTargets.fat / totalMeals)
  };

  // Helper function to adjust meal portions based on targets
  const adjustPortions = (meal: any, multiplier: number = 1) => {
    const adjusted = {...meal};
    adjusted.estimated_calories = Math.round(meal.estimated_calories * multiplier);
    adjusted.estimated_protein = Math.round(meal.estimated_protein * multiplier);
    adjusted.estimated_carbs = Math.round(meal.estimated_carbs * multiplier);
    adjusted.estimated_fat = Math.round(meal.estimated_fat * multiplier);
    
    // Adjust portion size text
    const portions = meal.portion_size.split(', ').map((portion: string) => {
      const [amount, unit] = portion.split(' ');
      const newAmount = Math.round(parseFloat(amount) * multiplier * 10) / 10;
      return `${newAmount} ${unit}`;
    });
    adjusted.portion_size = portions.join(', ');
    
    return adjusted;
  };

  // Add main meals based on time
  if (currentHour < 11 && remainingTargets.calories > 300) {
    const breakfastMultiplier = perMealTargets.calories / 300; // Base breakfast is 300 cal
    recommendations.push({
      meal_type: "breakfast",
      suggestions: [
        adjustPortions({
          name: "Power Breakfast Bowl",
          description: "Oatmeal with protein powder, banana, and mixed nuts",
          estimated_calories: 300,
          estimated_protein: 20,
          estimated_carbs: 40,
          estimated_fat: 10,
          portion_size: "1 cup oats, 1 scoop protein, 1 banana, 0.5 oz nuts",
          reasoning: `Balanced breakfast scaled to provide ${Math.round(perMealTargets.calories)} calories and ${Math.round(perMealTargets.protein)}g protein towards your daily targets.`
        }, breakfastMultiplier)
      ]
    });
  }

  if (currentHour < 15 && remainingTargets.calories > 400) {
    const lunchMultiplier = perMealTargets.calories / 400;
    recommendations.push({
      meal_type: "lunch",
      suggestions: [
        adjustPortions({
          name: "Protein-Packed Lunch Bowl",
          description: "Grilled chicken or tofu with quinoa, roasted vegetables, and tahini dressing",
          estimated_calories: 400,
          estimated_protein: 35,
          estimated_carbs: 45,
          estimated_fat: 15,
          portion_size: "5 oz protein, 1 cup quinoa, 2 cups vegetables, 2 tbsp dressing",
          reasoning: `High-protein lunch adjusted to provide ${Math.round(perMealTargets.calories)} calories towards your remaining ${remainingTargets.calories} calorie target.`
        }, lunchMultiplier)
      ]
    });
  }

  if (currentHour < 21 && remainingTargets.calories > 400) {
    const dinnerMultiplier = perMealTargets.calories / 450;
    recommendations.push({
      meal_type: "dinner",
      suggestions: [
        adjustPortions({
          name: "Balanced Dinner Plate",
          description: "Baked salmon or lean meat with sweet potato and green vegetables",
          estimated_calories: 450,
          estimated_protein: 40,
          estimated_carbs: 35,
          estimated_fat: 20,
          portion_size: "6 oz protein, 1 medium sweet potato, 2 cups vegetables",
          reasoning: `Nutrient-rich dinner scaled to provide ${Math.round(perMealTargets.calories)} calories and ${Math.round(perMealTargets.protein)}g protein to help meet your daily targets.`
        }, dinnerMultiplier)
      ]
    });
  }

  // Add appropriate number of snacks based on remaining calories
  if (remainingTargets.calories > 200) {
    const snackOptions = [
      {
        name: "Protein-Rich Snack",
        description: "Greek yogurt with berries and a drizzle of honey",
        estimated_calories: 200,
        estimated_protein: 15,
        estimated_carbs: 25,
        estimated_fat: 5,
        portion_size: "1 cup yogurt, 0.5 cup berries, 1 tsp honey",
        reasoning: "Protein-rich snack to help meet your protein target while providing steady energy."
      },
      {
        name: "Energy-Boosting Snack",
        description: "Apple slices with almond butter and a small handful of granola",
        estimated_calories: 250,
        estimated_protein: 8,
        estimated_carbs: 30,
        estimated_fat: 12,
        portion_size: "1 medium apple, 2 tbsp almond butter, 2 tbsp granola",
        reasoning: "Balanced snack with healthy fats and carbs for sustained energy."
      },
      {
        name: "Recovery Smoothie",
        description: "Protein smoothie with banana, berries, and spinach",
        estimated_calories: 220,
        estimated_protein: 20,
        estimated_carbs: 25,
        estimated_fat: 5,
        portion_size: "1 scoop protein, 1 banana, 1 cup mixed berries, 1 cup spinach",
        reasoning: "Quick protein boost with nutrients from fruits and vegetables."
      }
    ];

    // Add multiple snacks if needed
    for (let i = 0; i < Math.min(snacksNeeded, 3); i++) {
      const snackMultiplier = perMealTargets.calories / 200;
      recommendations.push({
        meal_type: "snack",
        suggestions: [adjustPortions(snackOptions[i % snackOptions.length], snackMultiplier)]
      });
    }
  }

  return {
    recommendations,
    general_advice: `To meet your remaining targets (${Math.round(remainingTargets.calories)} calories, ${Math.round(remainingTargets.protein)}g protein, ${Math.round(remainingTargets.carbs)}g carbs, ${Math.round(remainingTargets.fat)}g fat), I've distributed them across ${totalMeals} meal${totalMeals > 1 ? 's' : ''}. Each meal is portioned to provide approximately ${Math.round(perMealTargets.calories)} calories. Focus on consuming these meals at regular intervals for optimal energy levels and nutrient absorption.`
  };
};

// Get user profile data for personalization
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

// Analyze meal history to identify preferences and patterns
function analyzeMealHistory(meals: Meal[]) {
  const today = new Date();
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  // Get meals from the last week
  const recentMeals = meals.filter(meal => 
    new Date(meal.consumed_at) >= lastWeek
  );

  // Analyze meal patterns
  const mealTypes = new Map<string, number>();
  const foodPreferences = new Map<string, number>();
  
  recentMeals.forEach(meal => {
    // Track meal types
    if (meal.meal_type) {
      mealTypes.set(meal.meal_type, (mealTypes.get(meal.meal_type) || 0) + 1);
    }
    
    // Track food preferences
    if (meal.title) {
      foodPreferences.set(meal.title, (foodPreferences.get(meal.title) || 0) + 1);
    }
  });

  return {
    favoriteTypes: Array.from(mealTypes.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([type]) => type),
    favoriteFoods: Array.from(foodPreferences.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([food]) => food)
  };
}

export const getMealRecommendations = async (
  todaysMeals: Meal[],
  goals: NutritionGoals,
  currentProgress: MealProgress
): Promise<RecommendationResponse> => {
  try {
    const remainingTargets = {
      calories: Math.max(0, goals.dailyCalorieTarget - currentProgress.calories),
      protein: Math.max(0, goals.proteinTarget - currentProgress.protein),
      carbs: Math.max(0, goals.carbsTarget - currentProgress.carbs),
      fat: Math.max(0, goals.fatTarget - currentProgress.fat),
    };

    const currentHour = new Date().getHours();
    const userProfile = getUserProfile();
    const mealHistory = analyzeMealHistory(todaysMeals);

    // Check for OpenAI API key
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    console.log("API Key status:", apiKey ? "Present" : "Missing");
    
    if (!apiKey) {
      console.log("No OpenAI API key found in environment variables");
      return getHardcodedRecommendations(remainingTargets, currentHour);
    }

    if (apiKey === 'your-openai-api-key-here' || apiKey === 'your-api-key-here') {
      console.log("OpenAI API key is still set to placeholder value");
      return getHardcodedRecommendations(remainingTargets, currentHour);
    }

    console.log("Attempting to use OpenAI API for recommendations...");

    const openai = new OpenAI({
      apiKey: apiKey,
      dangerouslyAllowBrowser: true
    });

    // Create a detailed prompt for the AI
    const messages = [
      {
        role: "system" as const,
        content: "You are a professional nutritionist and meal planning expert. You will generate personalized meal recommendations for all remaining meals of the day, helping the user meet their nutritional targets while respecting their dietary restrictions. Your response must be in valid JSON format with the exact structure specified in the user's message."
      },
      {
        role: "user" as const,
        content: `Please provide meal recommendations for the rest of today based on this data:

User Profile:
${userProfile ? `
- Weight: ${userProfile.weight} kg
- Height: ${userProfile.height} cm
- Age: ${userProfile.age}
- Gender: ${userProfile.gender}
- Activity Level: ${userProfile.activityLevel}
- Fitness Goal: ${userProfile.goal}
- Dietary Restrictions: ${userProfile.dietaryRestrictions?.length ? userProfile.dietaryRestrictions.join(', ') : 'None'}` : 'No profile data available'}

Current Status:
- Time of Day: ${currentHour}:00
- Remaining Nutritional Targets:
  * Calories: ${remainingTargets.calories} kcal
  * Protein: ${remainingTargets.protein}g
  * Carbs: ${remainingTargets.carbs}g
  * Fat: ${remainingTargets.fat}g

Meal History Insights:
- Favorite Meal Types: ${mealHistory.favoriteTypes.join(', ')}
- Frequently Consumed Foods: ${mealHistory.favoriteFoods.join(', ')}

Today's Meals So Far:
${todaysMeals.map(meal => `- ${meal.meal_type}: ${meal.title} (${meal.calories} kcal)`).join('\n')}

Requirements:
1. Provide recommendations for ALL remaining meals today (not just the next meal)
2. If it's afternoon/evening, include dinner recommendations
3. Include appropriate snacks between meals
4. Distribute remaining nutritional targets across all suggested meals
5. Consider timing between meals
6. Include detailed nutritional information and portion sizes
7. Provide reasoning for each suggestion that aligns with the user's goals
8. STRICTLY ADHERE to any dietary restrictions specified in the user's profile
9. For restricted diets, ensure adequate nutrient intake through appropriate alternatives

Your response MUST be in this exact JSON format:
{
  "recommendations": [
    {
      "meal_type": "breakfast" | "lunch" | "dinner" | "snack",
      "suggestions": [
        {
          "name": "string",
          "description": "string",
          "estimated_calories": number,
          "estimated_protein": number,
          "estimated_carbs": number,
          "estimated_fat": number,
          "portion_size": "string",
          "reasoning": "string"
        }
      ]
    }
  ],
  "general_advice": "string explaining how these meals will help meet daily targets and achieve fitness goals while respecting dietary restrictions"
}`
      }
    ];

    console.log("Sending request to OpenAI...");
    
    // Get AI recommendations
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo-1106",
      messages: messages,
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    console.log("Received response from OpenAI");
    
    if (!completion.choices[0].message.content) {
      throw new Error("Empty response from OpenAI");
    }

    const response = JSON.parse(completion.choices[0].message.content);
    
    // Validate and clean the response
    if (!response.recommendations || !Array.isArray(response.recommendations)) {
      console.error("Invalid response format:", response);
      throw new Error("Invalid AI response format");
    }

    console.log("Successfully generated AI recommendations");
    return response;

  } catch (error) {
    console.error("Error getting meal recommendations:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
    // Fallback to hardcoded recommendations if AI fails
    const remainingTargets = {
      calories: Math.max(0, goals.dailyCalorieTarget - currentProgress.calories),
      protein: Math.max(0, goals.proteinTarget - currentProgress.protein),
      carbs: Math.max(0, goals.carbsTarget - currentProgress.carbs),
      fat: Math.max(0, goals.fatTarget - currentProgress.fat),
    };
    const currentHour = new Date().getHours();
    return getHardcodedRecommendations(remainingTargets, currentHour);
  }
}; 