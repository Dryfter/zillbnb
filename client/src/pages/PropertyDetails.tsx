import { AppLayout } from "@/components/layout/AppLayout";
import { useProperty, useAnalyzeProperty, useDeleteProperty } from "@/hooks/use-properties";
import { useAuth } from "@/hooks/use-auth";
import { useRoute, useLocation, Link } from "wouter";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { computeFinancials } from "@/lib/financials";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, MapPin, Building, Sparkles, AlertCircle, 
  Trash2, Pencil, BarChart3, TrendingUp, DollarSign, Activity,
  BedDouble, Bath, Ruler, Calendar, Home, ExternalLink, Info, Trees, ScrollText
} from "lucide-react";
import { SaveButton } from "@/components/properties/SaveButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const STR_ORDINANCES: Record<string, { label: string; url: string; note?: string }> = {
  "Rutland": {
    label: "City of Rutland — Planning & Zoning (STR Regulations)",
    url: "https://www.rutlandcity.org/departments/planning-zoning-department/",
    note: "The City of Rutland manages STRs through its planning and zoning department.",
  },
  "Rutland Town": {
    label: "Town of Rutland — Short-Term Rental Ordinance (PDF)",
    url: "https://www.rutlandtown.com/wp-content/uploads/2024/02/2.2024-Short-Term-Rental-Ordinance.pdf",
    note: "Adopted Feb 2024. Registration required, $400 fine for operating without one.",
  },
  "Mendon": {
    label: "Town of Mendon — Short-Term Rental Ordinance (PDF)",
    url: "https://www.mendonvt.gov/wp-content/uploads/2025/12/Mendon-Short-Term-Rental-Ordinance-FINAL-12-15-25.pdf",
    note: "Effective April 2026. Registration and designated local manager required.",
  },
};

function StrOrdinanceLink({ city }: { city: string }) {
  const ordinance = STR_ORDINANCES[city];
  if (!ordinance) return null;

  return (
    <div className="space-y-1" data-testid="section-str-ordinance">
      <a
        href={ordinance.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 text-primary hover:underline font-medium text-sm"
        data-testid="link-str-ordinance"
      >
        <ScrollText className="h-4 w-4" />
        {ordinance.label}
      </a>
      {ordinance.note && (
        <p className="text-xs text-muted-foreground ml-6">{ordinance.note}</p>
      )}
    </div>
  );
}

export default function PropertyDetails() {
  const [, params] = useRoute("/properties/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  const { isAdmin } = useAuth();
  
  const { data: property, isLoading, error } = useProperty(id);
  const analyze = useAnalyzeProperty();
  const deleteMutation = useDeleteProperty();

  const fallbackImage = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&h=800&fit=crop";

  if (isLoading) {
    return (
      <AppLayout>
        <div className="animate-pulse space-y-8">
          <div className="h-8 w-24 bg-muted rounded"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="h-[400px] bg-muted rounded-3xl"></div>
              <div className="h-12 bg-muted rounded w-2/3"></div>
            </div>
            <div className="h-[400px] bg-muted rounded-3xl"></div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !property) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
          <p className="text-muted-foreground mb-6">The property you're looking for doesn't exist or has been removed.</p>
          <Link href="/">
            <Button variant="outline">Return to Dashboard</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(id);
    setLocation("/");
  };

  const listingUrl = property.listingUrl || null;
  const acreage = property.lotSize ? (property.lotSize / 43560) : null;
  const formattedAcreage = acreage != null && acreage > 0.01
    ? (acreage < 1 ? `${acreage.toFixed(2)} acres` : `${acreage.toFixed(1)} acres`)
    : null;

  const fin = computeFinancials(property);

  return (
    <AppLayout>
      <div className="mb-6">
        <button
          onClick={() => window.history.length > 1 ? window.history.back() : setLocation("/")}
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </button>
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-bold font-display text-foreground tracking-tight mb-2" data-testid="text-property-address">
            {property.address}
          </h1>
          <div className="flex items-center text-muted-foreground font-medium">
            <MapPin className="h-4 w-4 mr-1.5" />
            {property.city}, {property.state} {property.zip}
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <SaveButton property={property} source="detail" variant="button" />
          {listingUrl && (
            <a href={listingUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="rounded-full gap-2" data-testid="button-view-listing">
                <ExternalLink className="h-4 w-4" />
                View Listing
              </Button>
            </a>
          )}
          {isAdmin && (
            <>
              <Link href={`/properties/${id}/edit`}>
                <Button variant="outline" className="rounded-full gap-2" data-testid="button-edit">
                  <Pencil className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="rounded-full text-destructive border-destructive/20 gap-2" data-testid="button-delete">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Property?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the property and its analysis data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-full">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 items-start">
        <div className="lg:col-span-2 space-y-8">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl overflow-hidden shadow-xl shadow-black/5 border border-border/50 aspect-video md:aspect-[16/9]"
          >
            <img 
              src={property.imageUrl || fallbackImage} 
              alt={property.address}
              className="w-full h-full object-cover"
            />
          </motion.div>

          <div className="bg-card border border-border/60 rounded-3xl p-6 md:p-8 shadow-sm">
            <h2 className="text-2xl font-bold font-display mb-6 flex items-center gap-2">
              <Building className="h-6 w-6 text-primary" />
              Property Details
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Listing Price</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-listing-price">{formatCurrency(property.listingPrice)}</p>
              </div>
              {property.bedrooms != null && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" /> Bedrooms
                  </p>
                  <p className="text-lg font-medium" data-testid="text-bedrooms">{property.bedrooms}</p>
                </div>
              )}
              {property.bathrooms != null && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5" /> Bathrooms
                  </p>
                  <p className="text-lg font-medium" data-testid="text-bathrooms">{Number(property.bathrooms)}</p>
                </div>
              )}
              {property.livingArea != null && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Ruler className="h-3.5 w-3.5" /> Sqft
                  </p>
                  <p className="text-lg font-medium" data-testid="text-sqft">{property.livingArea.toLocaleString()}</p>
                </div>
              )}
              {formattedAcreage && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Trees className="h-3.5 w-3.5" /> Lot Size
                  </p>
                  <p className="text-lg font-medium" data-testid="text-lot-acreage">{formattedAcreage}</p>
                </div>
              )}
              {property.yearBuilt != null && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Year Built
                  </p>
                  <p className="text-lg font-medium">{property.yearBuilt}</p>
                </div>
              )}
              {property.homeType && (
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Home className="h-3.5 w-3.5" /> Type
                  </p>
                  <p className="text-lg font-medium">{property.homeType.replace(/_/g, " ")}</p>
                </div>
              )}
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">City</p>
                <p className="text-lg font-medium">{property.city}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">ZIP</p>
                <p className="text-lg font-medium">{property.zip}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border/50 space-y-3">
              {listingUrl && (
                <a
                  href={listingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary hover:underline font-medium text-sm"
                  data-testid="link-listing"
                >
                  <ExternalLink className="h-4 w-4" />
                  View full listing on Realtor.com
                </a>
              )}
              <StrOrdinanceLink city={property.city} />
            </div>

            {(property.zestimate || property.rentZestimate) && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3">Zillow Estimates</p>
                <div className="grid grid-cols-2 gap-6">
                  {property.zestimate != null && property.zestimate > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Zestimate</p>
                      <p className="text-lg font-semibold">{formatCurrency(property.zestimate)}</p>
                    </div>
                  )}
                  {property.rentZestimate != null && property.rentZestimate > 0 && (
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Rent Zestimate</p>
                      <p className="text-lg font-semibold">{formatCurrency(property.rentZestimate)}/mo</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="bg-primary text-primary-foreground rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
            
            <h2 className="text-2xl font-bold font-display mb-6 flex items-center gap-2 relative z-10">
              <BarChart3 className="h-6 w-6 text-primary-foreground/80" />
              Financial Analysis
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className="ml-auto h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    data-testid="button-info-methodology"
                  >
                    <Info className="h-4 w-4 text-white/70" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 text-sm" side="left" align="start">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">How estimates are calculated</h4>
                    <div className="space-y-2 text-muted-foreground leading-relaxed">
                      <p>
                        <strong className="text-foreground">Annual Revenue:</strong> Estimated using AirDNA Rentalizer data when available. When unavailable, a location-aware heuristic model is used that factors in bedroom count, lot size, listing price quality, and vacation market proximity (e.g., proximity to ski resorts like Killington adds a revenue boost; non-vacation markets receive a reduction).
                      </p>
                      <p>
                        <strong className="text-foreground">Variable Costs:</strong> Property management at 15% of revenue, plus cleaning & local management at $350/mo.
                      </p>
                      <p>
                        <strong className="text-foreground">Fixed Costs:</strong> WiFi ($85/mo), utilities ($600/mo), lawn & driveway ($350/mo), property taxes at 1.83% of listing price annually, and homeowner's insurance at 0.35% of listing price annually.
                      </p>
                      <p>
                        <strong className="text-foreground">Mortgage:</strong> 75% loan-to-value at current market rate (7.0%), 30-year fixed. Monthly payment calculated using standard amortization.
                      </p>
                      <p>
                        <strong className="text-foreground">Cash on Cash Return:</strong> NOI post-financing divided by down payment (25% of listing price).
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground/70 border-t pt-2">
                      These are estimates only and should not be used as the sole basis for investment decisions. Actual results may vary.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </h2>

            <AnimatePresence mode="wait">
              {!property.isAnalyzed ? (
                <motion.div 
                  key="unanalyzed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6 relative z-10"
                >
                  <p className="text-primary-foreground/80 leading-relaxed">
                    Run analysis using AirDNA data to estimate short-term rental revenue, occupancy, and cash-on-cash return for this property.
                  </p>
                  
                  <Button 
                    size="lg" 
                    className="w-full bg-white text-black hover:bg-white/90 rounded-full font-semibold h-14 text-base shadow-lg transition-transform active:scale-[0.98]"
                    onClick={() => analyze.mutate(id)}
                    disabled={analyze.isPending}
                    data-testid="button-analyze"
                  >
                    {analyze.isPending ? (
                      <span className="flex items-center gap-2">
                        <Activity className="h-5 w-5 animate-pulse" />
                        Analyzing...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        Analyze with AirDNA
                      </span>
                    )}
                  </Button>
                </motion.div>
              ) : (
                <motion.div 
                  key="analyzed"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 relative z-10"
                >
                  <div className="space-y-4">
                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between items-end">
                        <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-wider">Rental Revenue</p>
                        <TrendingUp className="h-4 w-4 text-emerald-400" />
                      </div>
                      <p className="text-2xl font-bold text-white mt-1" data-testid="text-annual-revenue">{formatCurrency(property.estimatedAnnualRevenue)}</p>
                      {property.averageDailyRate && Number(property.averageDailyRate) > 0 && (
                        <div className="flex gap-4 mt-1.5">
                          <span className="text-xs text-white/50" data-testid="text-adr">ADR: {formatCurrency(Number(property.averageDailyRate))}</span>
                          {property.occupancyRate && Number(property.occupancyRate) > 0 && (
                            <span className="text-xs text-white/50" data-testid="text-occupancy">Occ: {formatPercent(property.occupancyRate)}</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Variable Costs</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">Property Mgmt (15%)</span>
                          <span className="text-white font-medium" data-testid="text-pm-fees">-{formatCurrency(fin.pmFees)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Cleaning & Local Mgmt</span>
                          <span className="text-white font-medium" data-testid="text-cleaning">-{formatCurrency(fin.cleaning)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Fixed Costs</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">WiFi</span>
                          <span className="text-white font-medium">-{formatCurrency(fin.wifi)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Utilities</span>
                          <span className="text-white font-medium">-{formatCurrency(fin.utilities)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Lawn & Driveway</span>
                          <span className="text-white font-medium">-{formatCurrency(fin.lawn)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Property Taxes</span>
                          <span className="text-white font-medium" data-testid="text-prop-taxes">-{formatCurrency(fin.taxes)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70 inline-flex items-center gap-1">
                            Insurance
                            <Popover>
                              <PopoverTrigger asChild>
                                <button className="h-4 w-4 rounded-full bg-white/10 hover:bg-white/25 inline-flex items-center justify-center transition-colors" data-testid="button-info-insurance">
                                  <Info className="h-2.5 w-2.5 text-white/60" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-72 text-sm" side="top" align="start">
                                <div className="space-y-2">
                                  <h4 className="font-semibold text-foreground">Insurance Estimate</h4>
                                  <p className="text-muted-foreground leading-relaxed">
                                    Estimated at <strong className="text-foreground">0.35%</strong> of the listing price annually, which is the Vermont state average for homeowner's insurance.
                                  </p>
                                  <div className="bg-muted/50 rounded-lg p-2.5 text-xs space-y-1">
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Listing Price</span>
                                      <span className="font-medium">{formatCurrency(property.listingPrice)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Rate</span>
                                      <span className="font-medium">× 0.35%</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1">
                                      <span className="text-muted-foreground">Annual Premium</span>
                                      <span className="font-semibold">{formatCurrency(fin.insurance)}/yr</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Monthly</span>
                                      <span className="font-medium">{formatCurrency(Math.round(fin.insurance / 12))}/mo</span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-muted-foreground/70">
                                    Based on national and VT-specific averages from industry data. Actual premiums vary by coverage level, deductible, and property characteristics.
                                  </p>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </span>
                          <span className="text-white font-medium" data-testid="text-insurance">-{formatCurrency(fin.insurance)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-white/90">NOI (Pre-Financing)</span>
                        <span className={`${fin.noiPre >= 0 ? 'text-emerald-400' : 'text-red-400'}`} data-testid="text-noi-pre">
                          {formatCurrency(fin.noiPre)}
                        </span>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Financing</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">Mortgage ({fin.mortgageRate}% / 30yr)</span>
                          <span className="text-white font-medium" data-testid="text-mortgage">-{formatCurrency(fin.mortgage)}/yr</span>
                        </div>
                        <div className="flex justify-between text-xs text-white/40">
                          <span>75% LTV of {formatCurrency(property.listingPrice)}</span>
                          <span>{formatCurrency(fin.loanAmount)} loan</span>
                        </div>
                        <div className="flex justify-between text-xs text-white/40">
                          <span>Monthly Payment</span>
                          <span data-testid="text-monthly-mortgage">{formatCurrency(fin.monthlyMortgage)}/mo</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-white/90">NOI (Post-Financing)</span>
                        <span className={`${fin.noiPost >= 0 ? 'text-emerald-400' : 'text-red-400'}`} data-testid="text-noi-post">
                          {formatCurrency(fin.noiPost)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/5">
                      <div className="flex justify-between text-xs text-white/50 mb-2">
                        <span>Down Payment (25%)</span>
                        <span data-testid="text-down-payment">{formatCurrency(fin.down)}</span>
                      </div>
                      <p className="text-primary-foreground/80 text-sm font-medium uppercase tracking-wider mb-1">Cash on Cash Return</p>
                      <div className="flex items-baseline gap-2">
                        <p className={`text-3xl font-display font-bold ${fin.coc > 0 ? 'text-emerald-400' : 'text-red-400'}`} data-testid="text-coc-return">
                          {formatPercent(fin.coc)}
                        </p>
                        <span className="text-white/50 text-sm font-medium">estimated</span>
                      </div>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full bg-transparent text-white border-white/20 hover:bg-white/10 hover:text-white rounded-full"
                    onClick={() => analyze.mutate(id)}
                    disabled={analyze.isPending}
                    data-testid="button-refresh-analysis"
                  >
                    {analyze.isPending ? "Re-analyzing..." : "Refresh Analysis"}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
