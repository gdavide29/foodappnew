
import { Layout } from "@/components/Layout";
import { PieChart } from "lucide-react";

const Nutrition = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
        <PieChart className="h-16 w-16 text-brand-primary" />
        <h1 className="text-2xl font-bold">Nutrition Summary</h1>
        <p className="text-muted-foreground max-w-md">
          Your nutrition analytics will appear here. Log your meals to see your nutritional breakdown.
        </p>
      </div>
    </Layout>
  );
};

export default Nutrition;
