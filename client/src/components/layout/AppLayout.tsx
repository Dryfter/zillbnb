import { Link, useLocation } from "wouter";
import { Building } from "lucide-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
                <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                  <Building className="h-5 w-5" />
                </div>
                <span className="font-display font-bold text-lg" data-testid="text-app-name">
                  ZillBNB
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:inline" data-testid="text-tagline">
                Rutland, VT STR Analysis
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {children}
      </main>
      
      <footer className="border-t py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>ZillBNB - Short-term rental investment analysis.</p>
        </div>
      </footer>
    </div>
  );
}
