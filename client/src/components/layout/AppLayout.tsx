import { Link, useLocation } from "wouter";
import { Building, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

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
                <span className="font-display font-bold text-lg hidden sm:inline-block">
                  ZillBNB
                </span>
              </Link>
              
              <nav className="hidden md:flex items-center gap-1">
                <Link 
                  href="/" 
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    location === "/" 
                      ? "bg-secondary text-secondary-foreground" 
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  }`}
                  data-testid="link-dashboard"
                >
                  Dashboard
                </Link>
                <Link 
                  href="/search" 
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    location === "/search" 
                      ? "bg-secondary text-secondary-foreground" 
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  }`}
                  data-testid="link-search"
                >
                  Search Zillow
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/search">
                <Button variant="outline" size="sm" className="gap-2 rounded-full px-4 md:hidden" data-testid="button-search-mobile">
                  <Search className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/new">
                <Button variant="default" size="sm" className="gap-2 rounded-full px-4 shadow-sm" data-testid="button-add-property">
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add Property</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {children}
      </main>
      
      <footer className="border-t py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ZillBNB. Short-term rental investment analysis.</p>
        </div>
      </footer>
    </div>
  );
}
