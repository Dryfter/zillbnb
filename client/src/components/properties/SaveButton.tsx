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
}

export function SaveButton({ property, source = "dashboard", className = "" }: SaveButtonProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: checkData } = useQuery({
    queryKey: ["/api/saved/check", property.id],
    queryFn: async () => {
      if (!property.id) return { saved: false };
      const res = await fetch(`/api/saved/check/${property.id}`, { credentials: "include" });
      if (!res.ok) return { saved: false };
      return res.json() as Promise<{ saved: boolean }>;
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

  const isSaved = checkData?.saved;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    if (!isSaved) {
      saveMutation.mutate();
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={saveMutation.isPending || isSaved}
      className={`transition-all duration-200 ${className}`}
      data-testid={`button-save-${property.id || "custom"}`}
      title={isSaved ? "Saved" : isAuthenticated ? "Save property" : "Sign in to save"}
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
