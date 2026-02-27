import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { Link } from "wouter";
import type { SavedProperty } from "@shared/schema";
import {
  Heart, MapPin, BedDouble, Trash2, ExternalLink,
  TrendingUp, Loader2, LogIn
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SavedProperties() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: saved, isLoading } = useQuery<SavedProperty[]>({
    queryKey: ["/api/saved"],
    queryFn: async () => {
      const res = await fetch("/api/saved", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const removeMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/saved/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Removed", description: "Property removed from saved list." });
      queryClient.invalidateQueries({ queryKey: ["/api/saved"] });
    },
  });

  if (authLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!isAuthenticated) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
            <Heart className="h-10 w-10 text-primary/40" />
          </div>
          <h2 className="text-2xl font-display font-bold mb-2">Sign in to view saved properties</h2>
          <p className="text-muted-foreground max-w-md mb-6">
            Create an account or sign in to save properties and build your investment shortlist.
          </p>
          <a href="/api/login">
            <Button size="lg" className="rounded-full font-semibold gap-2" data-testid="button-login-cta">
              <LogIn className="h-5 w-5" />
              Sign In
            </Button>
          </a>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-foreground mb-2" data-testid="text-page-title">
          Saved Properties
        </h1>
        <p className="text-muted-foreground text-lg">
          Your shortlist of investment properties — {saved?.length || 0} saved.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
      ) : !saved || saved.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Heart className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <h3 className="text-lg font-display font-bold mb-1">No saved properties yet</h3>
          <p className="text-muted-foreground max-w-md mb-4">
            Browse the dashboard or search for properties and tap the heart icon to save them here.
          </p>
          <Link href="/">
            <Button variant="outline" className="rounded-full" data-testid="link-browse">
              Browse Properties
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((sp) => (
            <div
              key={sp.id}
              className="bg-card rounded-2xl border border-border/50 overflow-hidden flex flex-col"
              data-testid={`card-saved-${sp.id}`}
            >
              {sp.imageUrl ? (
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={sp.imageUrl}
                    alt={sp.address}
                    className="object-cover w-full h-full"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white font-display font-bold text-xl drop-shadow-md">
                      {formatCurrency(sp.listingPrice)}
                    </h3>
                  </div>
                </div>
              ) : (
                <div className="bg-muted/50 p-4">
                  <span className="text-xl font-bold font-display">{formatCurrency(sp.listingPrice)}</span>
                </div>
              )}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start gap-2 text-muted-foreground mb-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  <p className="text-sm font-medium leading-tight">
                    <span className="text-foreground block mb-0.5">{sp.address}</span>
                    {sp.city}, {sp.state} {sp.zip}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                  {sp.bedrooms != null && (
                    <span className="flex items-center gap-1">
                      <BedDouble className="h-3 w-3" /> {sp.bedrooms} bd
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 bg-muted rounded text-xs capitalize">
                    {sp.source}
                  </span>
                </div>

                <div className="mt-auto pt-4 border-t flex justify-between items-center text-sm">
                  <div className="flex flex-col">
                    <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Est. Rev</span>
                    <span className="font-semibold text-foreground">
                      {sp.estimatedAnnualRevenue ? formatCurrency(sp.estimatedAnnualRevenue) : "---"}
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">CoC</span>
                    <span className={`font-semibold ${sp.cashOnCashReturn && Number(sp.cashOnCashReturn) > 5 ? 'text-emerald-600' : 'text-foreground'}`}>
                      {sp.cashOnCashReturn ? formatPercent(sp.cashOnCashReturn) : "---"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {sp.propertyId && (
                      <Link href={`/properties/${sp.propertyId}`}>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`link-details-${sp.id}`}>
                          <TrendingUp className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    {sp.listingUrl && (
                      <a href={sp.listingUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" data-testid={`link-listing-${sp.id}`}>
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => removeMutation.mutate(sp.id)}
                      disabled={removeMutation.isPending}
                      data-testid={`button-remove-${sp.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
