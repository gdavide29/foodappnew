import React from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Construction } from "lucide-react";

interface FeatureNotAvailableProps {
  trigger: React.ReactElement;
  featureName?: string;
}

export function FeatureNotAvailable({ trigger, featureName = "This feature" }: FeatureNotAvailableProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const handleClick = () => {
    setIsOpen(true);
    // Auto-hide after 3 seconds
    setTimeout(() => setIsOpen(false), 3000);
  };

  return (
    <>
      {React.cloneElement(trigger, { onClick: handleClick })}
      
      {isOpen && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md px-4">
          <Alert className="bg-yellow-50 border-yellow-200 shadow-lg">
            <Construction className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              🚧 {featureName} is not available yet. We're working hard to bring this to you soon!
            </AlertDescription>
          </Alert>
        </div>
      )}
    </>
  );
}

