import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function ModeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    // Get saved theme from localStorage or use system preference
    const savedTheme = localStorage.getItem('theme');
    const initialTheme = savedTheme || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(initialTheme as "light" | "dark");
    
    if (initialTheme === "dark") {
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = () => {
    setTheme(prevTheme => {
      const newTheme = prevTheme === "light" ? "dark" : "light";
      
      // Update DOM
      if (newTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      
      // Save to localStorage
      localStorage.setItem('theme', newTheme);
      
      return newTheme;
    });
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme}>
      <Sun className={`h-5 w-5 transition-all ${theme === 'light' ? 'opacity-100' : 'opacity-0 rotate-90 scale-0 absolute'}`} />
      <Moon className={`h-5 w-5 transition-all ${theme === 'dark' ? 'opacity-100' : 'opacity-0 -rotate-90 scale-0 absolute'}`} />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
