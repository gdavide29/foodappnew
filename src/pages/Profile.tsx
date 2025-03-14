
import { Layout } from "@/components/Layout";
import { User } from "lucide-react";

const Profile = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
        <User className="h-16 w-16 text-brand-primary" />
        <h1 className="text-2xl font-bold">Profile & Settings</h1>
        <p className="text-muted-foreground max-w-md">
          Your profile and app settings will appear here. Customize your experience and set your nutrition goals.
        </p>
      </div>
    </Layout>
  );
};

export default Profile;
