
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, PlusCircle } from "lucide-react";
import { AddMealDialog } from "./AddMealDialog";
import { FeatureNotAvailable } from "@/components/FeatureNotAvailable";

export function QuickAdd() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Add Meal</CardTitle>
        <CardDescription>Quickly log your food</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2">
          <FeatureNotAvailable 
            featureName="Photo recognition"
            trigger={
              <Button className="w-full bg-brand-primary hover:bg-brand-primary/90 h-auto py-6 flex flex-col items-center gap-2">
                <Camera className="h-6 w-6" />
                <span>Take Photo</span>
              </Button>
            }
          />

          <AddMealDialog 
            type="custom"
            trigger={
              <Button variant="outline" className="w-full h-auto py-6 flex flex-col items-center gap-2">
                <PlusCircle className="h-6 w-6" />
                <span>Add Manually</span>
              </Button>
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
