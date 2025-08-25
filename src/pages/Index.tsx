import { Layout } from "@/components/Layout";
import { QuickAdd } from "@/components/home/QuickAdd";
import { ProgressCard } from "@/components/home/ProgressCard";
import { RecentMeals } from "@/components/home/RecentMeals";
import { MealRecommendations } from "@/components/home/MealRecommendations";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Camera } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { FeatureNotAvailable } from "@/components/FeatureNotAvailable";

const Index = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    // Simulate loading for demo purposes
    const timer = setTimeout(() => {
      setPageLoading(false);
      toast({
        title: "Welcome to NutriSnap!",
        description: "Track your meals and nutrition goals with ease.",
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (pageLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary animate-pulse">
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
            <p className="text-lg font-medium">Loading NutriSnap...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome to NutriSnap</h2>
            <p className="text-muted-foreground">
              Track your nutrition and reach your health goals
            </p>
          </div>
          
          {isMobile && (
            <FeatureNotAvailable
              featureName="Quick photo capture"
              trigger={
                <Button size="icon" className="rounded-full bg-brand-primary hover:bg-brand-primary/90">
                  <Camera className="h-5 w-5" />
                </Button>
              }
            />
          )}
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="col-span-1">
            <QuickAdd />
          </div>
          <div className="col-span-1">
            <ProgressCard />
          </div>
          <div className="col-span-1">
            <RecentMeals />
          </div>
        </div>
        
        <div className="mt-8">
          <MealRecommendations />
        </div>
      </div>
    </Layout>
  );
};

export default Index;
