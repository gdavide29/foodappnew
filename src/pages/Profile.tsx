import React, { useState, useEffect } from 'react';
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

const Profile = () => {
  const [profile, setProfile] = useState({
    weight: "",
    height: "",
    age: "",
    gender: "male",
    activityLevel: "moderate",
    goal: "maintenance",
    dailyCalorieTarget: 0,
    proteinTarget: 0,
    carbsTarget: 0,
    fatTarget: 0,
    dietaryRestrictions: [] as string[]
  });

  // Calculate recommended values based on user input
  const calculateNutritionTargets = () => {
    try {
      const weight = parseFloat(profile.weight);
      const height = parseFloat(profile.height);
      const age = parseFloat(profile.age);

      if (!weight || !height || !age) {
        alert("Please fill in all required fields.");
        return;
      }

      // Basic BMR calculation using Mifflin-St Jeor Equation
      let bmr = profile.gender === "male"
        ? (10 * weight) + (6.25 * height) - (5 * age) + 5
        : (10 * weight) + (6.25 * height) - (5 * age) - 161;

      // Activity level multiplier
      const activityMultipliers: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        veryActive: 1.9
      };

      let maintenanceCalories = bmr * activityMultipliers[profile.activityLevel];

      // Adjust calories based on goal
      let dailyCalorieTarget = maintenanceCalories;
      switch (profile.goal) {
        case "weightLoss":
          dailyCalorieTarget = maintenanceCalories - 500; // 500 calorie deficit
          break;
        case "muscleGain":
          dailyCalorieTarget = maintenanceCalories + 300; // 300 calorie surplus
          break;
      }

      // Calculate macronutrient targets
      const proteinTarget = weight * (profile.goal === "muscleGain" ? 2.2 : 1.8); // g/kg bodyweight
      const fatTarget = (dailyCalorieTarget * 0.25) / 9; // 25% of calories from fat
      const carbsTarget = (dailyCalorieTarget - (proteinTarget * 4) - (fatTarget * 9)) / 4;

      const updatedProfile = {
        ...profile,
        dailyCalorieTarget: Math.round(dailyCalorieTarget),
        proteinTarget: Math.round(proteinTarget),
        carbsTarget: Math.round(carbsTarget),
        fatTarget: Math.round(fatTarget)
      };

      setProfile(updatedProfile);

      // Save to localStorage
      localStorage.setItem('userNutritionProfile', JSON.stringify(updatedProfile));
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error calculating nutrition targets:", error);
      alert("An error occurred while calculating your nutrition targets.");
    }
  };

  // Load saved profile on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('userNutritionProfile');
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        const defaults = {
          weight: "",
          height: "",
          age: "",
          gender: "male",
          activityLevel: "moderate",
          goal: "maintenance",
          dailyCalorieTarget: 0,
          proteinTarget: 0,
          carbsTarget: 0,
          fatTarget: 0,
          dietaryRestrictions: [] as string[],
        };
        const normalized = {
          ...defaults,
          ...parsedProfile,
          dietaryRestrictions: Array.isArray(parsedProfile?.dietaryRestrictions)
            ? parsedProfile.dietaryRestrictions
            : [],
        };
        setProfile(normalized);
      }
    } catch (error) {
      console.error("Error loading profile from localStorage:", error);
    }
  }, []);

  return (
    <Layout>
      <div className="space-y-8" aria-live="polite">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Set your personal information to get customized nutrition recommendations</CardDescription>
          </CardHeader>
          <CardContent>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label htmlFor="weight">Weight (kg)</Label>
              <Input
                id="weight"
                type="number" 
                placeholder="70"
                value={profile.weight}
                onChange={(e) => setProfile(prev => ({ ...prev, weight: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number" 
                placeholder="175"
                value={profile.height}
                onChange={(e) => setProfile(prev => ({ ...prev, height: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                type="number" 
                placeholder="30"
                value={profile.age}
                onChange={(e) => setProfile(prev => ({ ...prev, age: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={profile.gender} onValueChange={(value) => setProfile(prev => ({ ...prev, gender: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="mb-6">
            <Label>Activity Level</Label>
            <Select value={profile.activityLevel} onValueChange={(value) => setProfile(prev => ({ ...prev, activityLevel: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select activity level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sedentary">Sedentary (little or no exercise)</SelectItem>
                <SelectItem value="light">Light (exercise 1-3 times/week)</SelectItem>
                <SelectItem value="moderate">Moderate (exercise 3-5 times/week)</SelectItem>
                <SelectItem value="active">Active (exercise 6-7 times/week)</SelectItem>
                <SelectItem value="veryActive">Very Active (intense exercise daily)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="mb-6">
            <Label>Fitness Goal</Label>
            <Select value={profile.goal} onValueChange={(value) => setProfile(prev => ({ ...prev, goal: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select fitness goal" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weightLoss">Weight Loss</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="muscleGain">Muscle Gain</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="mb-6">
            <Label className="text-base font-medium mb-2 block">Dietary Restrictions</Label>
            <div className="grid grid-cols-2 gap-2">
              {[
                "Vegetarian",
                "Vegan",
                "Gluten-Free",
                "Dairy-Free",
                "Nut-Free",
                "Halal",
                "Kosher",
                "Low-FODMAP"
              ].map((restriction) => (
                <div key={restriction} className="flex items-center space-x-2">
                  <Checkbox
                    id={restriction}
                    checked={profile.dietaryRestrictions.includes(restriction)}
                    onCheckedChange={(checked) => {
                      const isChecked = checked === true;
                      setProfile(prev => ({
                        ...prev,
                        dietaryRestrictions: isChecked
                          ? [...prev.dietaryRestrictions, restriction]
                          : prev.dietaryRestrictions.filter(r => r !== restriction)
                      }));
                    }}
                  />
                  <Label htmlFor={restriction} className="text-sm">
                    {restriction}
                  </Label>
                </div>
              ))}
            </div>
          </div>
          
          <Button 
            className="w-full"
            onClick={calculateNutritionTargets}
          >
            Calculate Nutrition Targets
          </Button>

          {profile.dailyCalorieTarget > 0 && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Your Nutrition Targets</CardTitle>
                <CardDescription>Recommended daily intake based on your profile</CardDescription>
              </CardHeader>
              <CardContent>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Daily Calories</label>
                  <p className="text-2xl font-bold">{profile.dailyCalorieTarget} kcal</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Protein</label>
                  <p className="text-2xl font-bold">{profile.proteinTarget}g</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Carbohydrates</label>
                  <p className="text-2xl font-bold">{profile.carbsTarget}g</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Fat</label>
                  <p className="text-2xl font-bold">{profile.fatTarget}g</p>
                </div>
              </div>
              </CardContent>
            </Card>
          )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Profile;
