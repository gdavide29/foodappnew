import { MainNav } from "@/components/MainNav";
import { ModeToggle } from "@/components/ModeToggle";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import { UserMenu } from "./UserMenu";
import { AddMealDialog } from "./home/AddMealDialog";
import { Camera } from "lucide-react";
import { Link } from "react-router-dom";

export function Header() {
  const isMobile = useIsMobile();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="flex items-center mr-4 space-x-2">
          <Link to="/" className="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-primary">
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
            <h1 className="font-bold text-xl">NutriSnap</h1>
          </Link>
        </div>
        
        {!isMobile && <MainNav />}
        
        <div className="flex flex-1 items-center justify-end space-x-2">
          {!isMobile && (
            <AddMealDialog
              trigger={
                <Button variant="default" size="sm" className="bg-brand-primary hover:bg-brand-primary/80">
                  Add Meal
                </Button>
              }
            />
          )}
          <UserMenu />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
