import { AppLayout } from "@/components/layout/AppLayout";
import { useProperty, useAnalyzeProperty, useDeleteProperty } from "@/hooks/use-properties";
import { useRoute, useLocation, Link } from "wouter";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, MapPin, Building, Sparkles, AlertCircle, 
  Trash2, Pencil, BarChart3, TrendingUp, DollarSign, Activity,
  BedDouble, Bath, Ruler, Calendar, Home
} from "lucide-react";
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

export default function PropertyDetails() {
  const [, params] = useRoute("/properties/:id");
  const [, setLocation] = useLocation();
  const id = Number(params?.id);
  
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

  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Properties
        </Link>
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
        
        <div className="flex items-center gap-3">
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
                  className="space-y-8 relative z-10"
                >
                  <div className="space-y-5">
                    <div className="flex justify-between items-end border-b border-white/10 pb-4">
                      <div>
                        <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-wider mb-1">Est. Annual Revenue</p>
                        <p className="text-3xl font-bold text-white" data-testid="text-annual-revenue">{formatCurrency(property.estimatedAnnualRevenue)}</p>
                      </div>
                      <TrendingUp className="h-6 w-6 text-emerald-400 mb-1" />
                    </div>
                    
                    <div className="flex justify-between items-end border-b border-white/10 pb-4">
                      <div>
                        <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-wider mb-1">Est. Operating Expenses</p>
                        <p className="text-2xl font-semibold text-white" data-testid="text-expenses">{formatCurrency(property.estimatedOperatingExpenses)}</p>
                      </div>
                      <DollarSign className="h-5 w-5 text-white/40 mb-1" />
                    </div>

                    {property.averageDailyRate && Number(property.averageDailyRate) > 0 && (
                      <div className="grid grid-cols-2 gap-4 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-1">Avg Daily Rate</p>
                          <p className="text-xl font-semibold text-white" data-testid="text-adr">{formatCurrency(Number(property.averageDailyRate))}</p>
                        </div>
                        {property.occupancyRate && Number(property.occupancyRate) > 0 && (
                          <div>
                            <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-1">Occupancy</p>
                            <p className="text-xl font-semibold text-white" data-testid="text-occupancy">{formatPercent(property.occupancyRate)}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="bg-white/10 rounded-2xl p-5 backdrop-blur-sm border border-white/5">
                      <p className="text-primary-foreground/80 text-sm font-medium uppercase tracking-wider mb-2">Cash on Cash Return</p>
                      <div className="flex items-baseline gap-2">
                        <p className={`text-4xl font-display font-bold ${Number(property.cashOnCashReturn) > 5 ? 'text-emerald-400' : 'text-white'}`} data-testid="text-coc-return">
                          {formatPercent(property.cashOnCashReturn)}
                        </p>
                        <span className="text-white/50 text-sm font-medium mb-1">estimated</span>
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
