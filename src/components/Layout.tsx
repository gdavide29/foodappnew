
import { Header } from "@/components/Header";
import { MainNav } from "@/components/MainNav";
import { useIsMobile } from "@/hooks/use-mobile";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const isMobile = useIsMobile();
  
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container py-6 md:py-8 mb-16 md:mb-0">
        {children}
      </main>
      {isMobile && <div className="h-16" />}
    </div>
  );
}
