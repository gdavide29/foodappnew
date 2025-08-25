import { Link } from "react-router-dom";
import { Home, BookOpen, PieChart, User, ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLocation } from "react-router-dom";

export function MainNav() {
  const isMobile = useIsMobile();
  const location = useLocation();
  
  const navItems = [
    {
      title: "Home",
      href: "/",
      icon: <Home className="h-5 w-5" />,
      active: location.pathname === "/"
    },
    {
      title: "Meal Log",
      href: "/meal-log",
      icon: <BookOpen className="h-5 w-5" />,
      active: location.pathname === "/meal-log"
    },
    {
      title: "Nutrition",
      href: "/nutrition",
      icon: <PieChart className="h-5 w-5" />,
      active: location.pathname === "/nutrition"
    },
    {
      title: "Shopping List",
      href: "/shopping-list",
      icon: <ShoppingCart className="h-5 w-5" />,
      active: location.pathname === "/shopping-list"
    },
    {
      title: "Profile",
      href: "/profile",
      icon: <User className="h-5 w-5" />,
      active: location.pathname === "/profile"
    }
  ];

  if (isMobile) {
    return (
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t z-50">
        <div className="flex items-center justify-around">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-2 px-4",
                item.active 
                  ? "text-brand-primary" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.icon}
              <span className="text-xs mt-1">{item.title}</span>
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav className="hidden md:flex items-center space-x-4 lg:space-x-6">
      {navItems.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          className={cn(
            "flex items-center text-sm font-medium transition-colors",
            item.active 
              ? "text-brand-primary" 
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {item.icon}
          <span className="ml-2">{item.title}</span>
        </Link>
      ))}
    </nav>
  );
}
