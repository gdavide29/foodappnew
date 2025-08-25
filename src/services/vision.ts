interface DetectedFood {
  name: string;
  confidence: number;
  estimated_calories: number;
  estimated_portion: string;
  macros: {
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
}

// Utility function to convert File to base64 string
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result); // Return the full data URL
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = error => reject(error);
  });
}

// Mock food detection data for demo mode
const MOCK_FOODS: DetectedFood[] = [
  {
    name: "Apple",
    confidence: 0.98,
    estimated_calories: 95,
    estimated_portion: "1 medium (182g)",
    macros: { protein_g: 0.5, carbs_g: 25, fat_g: 0.3 }
  },
  {
    name: "Banana",
    confidence: 0.97,
    estimated_calories: 105,
    estimated_portion: "1 medium (118g)",
    macros: { protein_g: 1.3, carbs_g: 27, fat_g: 0.4 }
  },
  {
    name: "Chicken Salad",
    confidence: 0.95,
    estimated_calories: 350,
    estimated_portion: "2 cups",
    macros: { protein_g: 25, carbs_g: 10, fat_g: 15 }
  },
  {
    name: "Pizza",
    confidence: 0.94,
    estimated_calories: 285,
    estimated_portion: "1 slice (100g)",
    macros: { protein_g: 12, carbs_g: 36, fat_g: 10 }
  },
  {
    name: "Pasta",
    confidence: 0.93,
    estimated_calories: 200,
    estimated_portion: "1 cup cooked",
    macros: { protein_g: 7, carbs_g: 42, fat_g: 1.2 }
  },
  {
    name: "Burger",
    confidence: 0.92,
    estimated_calories: 550,
    estimated_portion: "1 regular burger (170g)",
    macros: { protein_g: 25, carbs_g: 45, fat_g: 29 }
  },
  {
    name: "Steak",
    confidence: 0.91,
    estimated_calories: 450,
    estimated_portion: "6 oz (170g)",
    macros: { protein_g: 49, carbs_g: 0, fat_g: 28 }
  },
  {
    name: "Salmon",
    confidence: 0.90,
    estimated_calories: 367,
    estimated_portion: "6 oz (170g)",
    macros: { protein_g: 39, carbs_g: 0, fat_g: 22 }
  },
  {
    name: "Avocado Toast",
    confidence: 0.89,
    estimated_calories: 290,
    estimated_portion: "1 slice",
    macros: { protein_g: 8, carbs_g: 25, fat_g: 20 }
  },
  {
    name: "Oatmeal",
    confidence: 0.88,
    estimated_calories: 150,
    estimated_portion: "1 cup cooked",
    macros: { protein_g: 5, carbs_g: 27, fat_g: 3 }
  },
  {
    name: "Greek Yogurt",
    confidence: 0.87,
    estimated_calories: 130,
    estimated_portion: "1 cup",
    macros: { protein_g: 12, carbs_g: 9, fat_g: 4 }
  },
  {
    name: "Sandwich",
    confidence: 0.86,
    estimated_calories: 350,
    estimated_portion: "1 regular sandwich",
    macros: { protein_g: 15, carbs_g: 38, fat_g: 12 }
  },
  {
    name: "Sushi",
    confidence: 0.85,
    estimated_calories: 250,
    estimated_portion: "6 pieces",
    macros: { protein_g: 9, carbs_g: 40, fat_g: 4 }
  },
  {
    name: "Taco",
    confidence: 0.84,
    estimated_calories: 210,
    estimated_portion: "1 regular taco",
    macros: { protein_g: 11, carbs_g: 21, fat_g: 10 }
  },
  {
    name: "Salad",
    confidence: 0.83,
    estimated_calories: 120,
    estimated_portion: "2 cups",
    macros: { protein_g: 3, carbs_g: 12, fat_g: 8 }
  }
];

// Return 1-3 random foods from the mock list
function getMockFoodDetection(): DetectedFood[] {
  const shuffled = [...MOCK_FOODS].sort(() => 0.5 - Math.random());
  const count = Math.floor(Math.random() * 3) + 1; // 1-3 items
  return shuffled.slice(0, count);
}

export async function analyzeImage(imageFile: File): Promise<DetectedFood[]> {
  try {
    console.log("Analyzing food image...");
    
    const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
    
    if (OPENAI_API_KEY) {
      console.log("Using OpenAI Vision API with provided key...");
      const base64Image = await fileToBase64(imageFile);
      console.log(`Image size: ${Math.round(base64Image.length / 1024)} KB`);
      
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4-vision-preview",
          messages: [
            {
              role: "system",
              content: "You are a food recognition expert. Analyze the image and identify all food and drink items visible. For each item, estimate its portion size, calories, and macronutrients based on visual assessment. Return your response as a JSON array with the exact format specified."
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Analyze this food image and return a JSON array of objects. Each object should have: name (string), confidence (0-1), estimated_calories (number), estimated_portion (string), and macros object with protein_g, carbs_g, and fat_g (all numbers). Example format: [{\"name\": \"Pizza\", \"confidence\": 0.95, \"estimated_calories\": 285, \"estimated_portion\": \"1 slice\", \"macros\": {\"protein_g\": 12, \"carbs_g\": 36, \"fat_g\": 10}}]"
                },
                {
                  type: "image_url",
                  image_url: {
                    url: base64Image
                  }
                }
              ]
            }
          ],
          max_tokens: 500,
          temperature: 0.5
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("OpenAI API error:", response.status, errorText);
        throw new Error(`OpenAI API Error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("OpenAI Vision response received");
      const content = data.choices[0].message.content;
      console.log("Raw content:", content);
      
      let detectedFoods: DetectedFood[] = [];
      try {
        // First try to parse the entire content as JSON
        try {
          detectedFoods = JSON.parse(content);
          console.log("Successfully parsed full response as JSON:", detectedFoods);
        } catch {
          // If that fails, try to find a JSON array in the content
          const jsonMatch = content.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            detectedFoods = JSON.parse(jsonMatch[0]);
            console.log("Successfully parsed JSON array from response:", detectedFoods);
          } else {
            console.error("No JSON array found in the response");
            throw new Error("No JSON array found in the response");
          }
        }

        // Validate the structure of each food item
        detectedFoods = detectedFoods.map(food => ({
          name: String(food.name),
          confidence: Number(food.confidence) || 0.8,
          estimated_calories: Number(food.estimated_calories) || 0,
          estimated_portion: String(food.estimated_portion || "1 serving"),
          macros: {
            protein_g: Number(food.macros?.protein_g) || 0,
            carbs_g: Number(food.macros?.carbs_g) || 0,
            fat_g: Number(food.macros?.fat_g) || 0
          }
        }));

      } catch (error) {
        console.error("Error parsing OpenAI response:", error);
        console.log("Raw content:", content);
        throw new Error("Failed to parse food detection results");
      }

      return detectedFoods.slice(0, 5);
    } else {
      console.log("No API key found - running in demo mode with mock data");
      await new Promise(resolve => setTimeout(resolve, 1500));
      return getMockFoodDetection();
    }
  } catch (error) {
    console.error("Error in food detection:", error);
    if (!import.meta.env.VITE_OPENAI_API_KEY) {
      return getMockFoodDetection();
    }
    throw error;
  }
}

// Example of how the production code would look:
/*
export async function analyzeImage(imageFile: File): Promise<DetectedFood[]> {
  // Convert image to base64
  const base64Image = await fileToBase64(imageFile);
  
  // Make API request to your backend
  const response = await fetch('/api/analyze-food', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ image: base64Image }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to analyze image');
  }
  
  const data = await response.json();
  return data.detectedFoods;
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error('Failed to convert file to base64'));
      }
    };
    reader.onerror = error => reject(error);
  });
}
*/ 