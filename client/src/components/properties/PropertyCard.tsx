import { Link } from "wouter";
import { MapPin, TrendingUp, BedDouble, Bath, Ruler, Trees } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { computeFinancials } from "@/lib/financials";
import type { PropertyResponse } from "@shared/routes";
import { Badge } from "@/components/ui/badge";
import { SaveButton } from "./SaveButton";

interface PropertyCardProps {
  property: PropertyResponse;
}

function formatAcres(lotSizeSqft: number | null | undefined): string | null {
  if (lotSizeSqft == null || lotSizeSqft <= 0) return null;
  const acres = lotSizeSqft / 43560;
  if (acres < 0.01) return null;
  return acres < 1 ? `${acres.toFixed(2)} ac` : `${acres.toFixed(1)} ac`;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const fallbackImage = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop";
  const acreage = formatAcres(property.lotSize);
  const fin = property.isAnalyzed ? computeFinancials(property) : null;

  return (
    <Link href={`/properties/${property.id}`} className="group block" data-testid={`card-property-${property.id}`}>
      <div className="h-full bg-card rounded-2xl border border-border/50 overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-black/5 hover:-translate-y-1 flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={property.imageUrl || fallbackImage}
            alt={property.address}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
          
          <div className="absolute top-4 left-4">
            <SaveButton property={property} source="dashboard" />
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            {property.isAnalyzed && fin ? (
              <Badge className="bg-white/90 text-black hover:bg-white backdrop-blur-sm border-none shadow-sm font-semibold">
                <TrendingUp className="w-3 h-3 mr-1 text-emerald-600" />
                {formatPercent(fin.coc)}
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-white/90 text-black hover:bg-white backdrop-blur-sm border-none shadow-sm">
                Unanalyzed
              </Badge>
            )}
          </div>
          
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="text-white font-display font-bold text-xl drop-shadow-md" data-testid={`text-price-${property.id}`}>
              {formatCurrency(property.listingPrice)}
            </h3>
          </div>
        </div>
        
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-start gap-2 text-muted-foreground mb-2">
            <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="text-sm font-medium leading-tight">
              <span className="text-foreground block mb-0.5">{property.address}</span>
              {property.city}, {property.state} {property.zip}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
            {property.bedrooms != null && (
              <span className="flex items-center gap-1" data-testid={`text-beds-${property.id}`}>
                <BedDouble className="h-3 w-3" /> {property.bedrooms} bd
              </span>
            )}
            {property.bathrooms != null && (
              <span className="flex items-center gap-1" data-testid={`text-baths-${property.id}`}>
                <Bath className="h-3 w-3" /> {Number(property.bathrooms)} ba
              </span>
            )}
            {property.livingArea != null && (
              <span className="flex items-center gap-1">
                <Ruler className="h-3 w-3" /> {property.livingArea.toLocaleString()} sqft
              </span>
            )}
            {acreage && (
              <span className="flex items-center gap-1" data-testid={`text-acreage-${property.id}`}>
                <Trees className="h-3 w-3" /> {acreage}
              </span>
            )}
          </div>
          
          <div className="mt-auto pt-4 border-t flex justify-between items-center text-sm">
            <div className="flex flex-col">
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Est. Rev</span>
              <span className="font-semibold text-foreground" data-testid={`text-revenue-${property.id}`}>
                {property.isAnalyzed ? formatCurrency(property.estimatedAnnualRevenue) : "---"}
              </span>
            </div>
            <div className="h-8 w-px bg-border"></div>
            <div className="flex flex-col items-end">
              <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">CoC Return</span>
              <span className={`font-semibold ${fin && fin.coc > 5 ? 'text-emerald-600' : 'text-foreground'}`} data-testid={`text-coc-${property.id}`}>
                {fin ? formatPercent(fin.coc) : "---"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
