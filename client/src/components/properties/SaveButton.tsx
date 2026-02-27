import { Heart } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { computeFinancials } from "@/lib/financials";

interface SaveButtonProps {
  property: {
    id?: number;
    address: string;
    city: string;
    state: string;
    zip?: string | null;
    listingPrice: number;
    bedrooms?: number | null;
    bathrooms?: number | string | null;
    imageUrl?: string | null;
    listingUrl?: string | null;
    estimatedAnnualRevenue?: number | null;
    cashOnCashReturn?: number | string | null;
  };
  source?: string;
  className?: string;
  variant?: "icon" | "button" | "prominent";
}

export function SaveButton({ property, source = "dashboard", className = "", variant = "icon" }: SaveButtonProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: checkData } = useQuery({
    queryKey: ["/api/saved/check", property.id],
    queryFn: async () => {
      if (!property.id) return { saved: false, savedId: null };
      const res = await fetch(`/api/saved/check/${property.id}`, { credentials: "include" });
      if (!res.ok) return { saved: false, savedId: null };
      return res.json() as Promise<{ saved: boolean; savedId: number | null }>;
    },
    enabled: isAuthenticated && !!property.id,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const body = {
        propertyId: property.id || null,
        address: property.address,
        city: property.city,
        state: property.state,
        zip: property.zip || null,
        listingPrice: property.listingPrice,
        bedrooms: property.bedrooms || null,
        bathrooms: property.bathrooms ? Number(property.bathrooms) : null,
        imageUrl: property.imageUrl || null,
        listingUrl: property.listingUrl || null,
        estimatedAnnualRevenue: property.estimatedAnnualRevenue || null,
        cashOnCashReturn: property.estimatedAnnualRevenue ? computeFinancials(property as any).coc : null,
        source,
      };
      const res = await apiRequest("POST", "/api/saved", body);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Property saved", description: `${property.address} added to your saved list.` });
      queryClient.invalidateQueries({ queryKey: ["/api/saved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved/check", property.id] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save property.", variant: "destructive" });
    },
  });

  const unsaveMutation = useMutation({
    mutationFn: async (savedId: number) => {
      await apiRequest("DELETE", `/api/saved/${savedId}`);
    },
    onSuccess: () => {
      toast({ title: "Removed", description: `${property.address} removed from your saved list.` });
      queryClient.invalidateQueries({ queryKey: ["/api/saved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved/check", property.id] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to remove property.", variant: "destructive" });
    },
  });

  const isSaved = checkData?.saved;
  const isPending = saveMutation.isPending || unsaveMutation.isPending;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    if (isSaved && checkData?.savedId) {
      unsaveMutation.mutate(checkData.savedId);
    } else if (!isSaved) {
      saveMutation.mutate();
    }
  };

  if (variant === "prominent") {
    return (
      <button
        onClick={handleClick}
        disabled={isPending}
        className={`w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full font-semibold text-base transition-all duration-200 shadow-lg ${
          isSaved
            ? "bg-white/20 text-white border border-white/20 hover:bg-white/30"
            : "bg-white text-black hover:bg-white/90 active:scale-[0.98]"
        } ${className}`}
        data-testid={`button-save-${property.id || "custom"}`}
        title={isSaved ? "Remove from saved" : isAuthenticated ? "Save to your shortlist" : "Sign in to save"}
      >
        <Heart
          className={`h-5 w-5 transition-colors ${
            isSaved
              ? "fill-red-400 text-red-400"
              : "text-black/70"
          }`}
        />
        {isSaved ? "Saved to Shortlist" : "Save to Shortlist"}
      </button>
    );
  }

  if (variant === "button") {
    return (
      <button
        onClick={handleClick}
        disabled={isPending}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all duration-200 ${
          isSaved
            ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50"
            : "bg-card border-border text-foreground hover:bg-accent"
        } ${className}`}
        data-testid={`button-save-${property.id || "custom"}`}
        title={isSaved ? "Remove from saved" : isAuthenticated ? "Save property" : "Sign in to save"}
      >
        <Heart
          className={`h-4 w-4 transition-colors ${
            isSaved
              ? "fill-red-500 text-red-500"
              : "text-muted-foreground"
          }`}
        />
        {isSaved ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={`transition-all duration-200 ${className}`}
      data-testid={`button-save-${property.id || "custom"}`}
      title={isSaved ? "Remove from saved" : isAuthenticated ? "Save property" : "Sign in to save"}
    >
      <Heart
        className={`h-5 w-5 transition-colors ${
          isSaved
            ? "fill-red-500 text-red-500"
            : "text-white/80 hover:text-red-400"
        }`}
      />
    </button>
  );
}
