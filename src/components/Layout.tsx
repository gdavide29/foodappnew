import { Header } from "@/components/Header";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 container py-6 md:py-8 mb-16 md:mb-0">
        {children}
      </main>
      <div className="h-16 md:h-0" />
    </div>
  );
}
