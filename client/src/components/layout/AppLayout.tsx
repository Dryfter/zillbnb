import { Link, useLocation } from "wouter";
import { BarChart3, Search } from "lucide-react";

function ZillBNBLogo() {
  return (
    <span className="font-display font-black text-xl tracking-tight select-none" data-testid="text-app-name">
      <span className="text-[#E50914]" style={{ fontStyle: "italic", letterSpacing: "-0.05em" }}>Z</span>
      <span className="text-foreground">ill</span>
      <span className="text-[#E50914]" style={{ fontStyle: "italic" }}>BNB</span>
    </span>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-1.5 transition-opacity hover:opacity-80">
                <div className="bg-[#141414] text-white p-1 rounded-md flex items-center justify-center w-8 h-8">
                  <span className="font-black text-[#E50914] text-lg leading-none" style={{ fontStyle: "italic" }}>Z</span>
                </div>
                <ZillBNBLogo />
              </Link>
              <nav className="hidden sm:flex items-center gap-1">
                <Link href="/">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${location === "/" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`} data-testid="nav-dashboard">
                    Dashboard
                  </span>
                </Link>
                <Link href="/analyze">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${location === "/analyze" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`} data-testid="nav-analyze">
                    <BarChart3 className="h-3.5 w-3.5" />
                    Analyze
                  </span>
                </Link>
                <Link href="/search">
                  <span className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${location === "/search" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`} data-testid="nav-search">
                    <Search className="h-3.5 w-3.5" />
                    Search
                  </span>
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden md:inline" data-testid="text-tagline">
                Vermont STR Analysis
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
