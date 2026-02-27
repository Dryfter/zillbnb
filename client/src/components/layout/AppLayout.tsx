import { Link, useLocation } from "wouter";
import { BarChart3, Search, Heart, LogIn, LogOut, User, Home } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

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
  const { user, isLoading, isAuthenticated } = useAuth();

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
                {isAuthenticated && (
                  <Link href="/saved">
                    <span className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${location === "/saved" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"}`} data-testid="nav-saved">
                      <Heart className="h-3.5 w-3.5" />
                      Saved
                    </span>
                  </Link>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              {isLoading ? (
                <div className="h-8 w-20 bg-muted rounded animate-pulse" />
              ) : isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  <div className="hidden md:flex items-center gap-2">
                    {user.profileImageUrl ? (
                      <img
                        src={user.profileImageUrl}
                        alt=""
                        className="h-7 w-7 rounded-full object-cover"
                        data-testid="img-profile"
                      />
                    ) : (
                      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <span className="text-sm font-medium text-foreground" data-testid="text-username">
                      {user.firstName || user.email?.split("@")[0] || "User"}
                    </span>
                  </div>
                  <a href="/api/logout" data-testid="button-logout">
                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              ) : (
                <a href="/api/login" data-testid="button-login">
                  <Button size="sm" className="rounded-full font-medium gap-1.5">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pb-24 sm:pb-8">
        {children}
      </main>
      
      <footer className="border-t py-8 mt-auto hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>ZillBNB - Short-term rental investment analysis.</p>
        </div>
      </footer>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-t border-border/40" data-testid="nav-mobile">
        <div className="flex items-center justify-around h-16 px-2">
          <Link href="/">
            <span className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${location === "/" ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-mobile-dashboard">
              <Home className="h-5 w-5" />
              <span className="text-[10px] font-medium">Dashboard</span>
            </span>
          </Link>
          <Link href="/analyze">
            <span className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${location === "/analyze" ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-mobile-analyze">
              <BarChart3 className="h-5 w-5" />
              <span className="text-[10px] font-medium">Analyze</span>
            </span>
          </Link>
          <Link href="/search">
            <span className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${location === "/search" ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-mobile-search">
              <Search className="h-5 w-5" />
              <span className="text-[10px] font-medium">Search</span>
            </span>
          </Link>
          {isAuthenticated && (
            <Link href="/saved">
              <span className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${location === "/saved" ? "text-primary" : "text-muted-foreground"}`} data-testid="nav-mobile-saved">
                <Heart className="h-5 w-5" />
                <span className="text-[10px] font-medium">Saved</span>
              </span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
