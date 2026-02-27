import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Search, BarChart3, TrendingUp, DollarSign,
  MapPin, BedDouble, Ruler, Trees, Loader2, Mountain, AlertTriangle,
  ExternalLink, Home, Info, ScrollText
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SaveButton } from "@/components/properties/SaveButton";
import { getStrRegulation } from "@/lib/str-regulations";

interface AnalysisResult {
  annualRevenue: number;
  averageDailyRate: number;
  occupancyRate: number;
  propertyMgmtFees: number;
  cleaningFees: number;
  wifiBill: number;
  utilitiesBill: number;
  lawnDriveway: number;
  propertyTaxes: number;
  insuranceBill: number;
  totalVariableCosts: number;
  totalFixedCosts: number;
  noiPreFinancing: number;
  annualMortgage: number;
  downPayment: number;
  noiPostFinancing: number;
  cashOnCashReturn: number;
  mortgageRate: number;
  loanAmount: number;
  listingPrice: number;
  vacationMarket: {
    modifier: number;
    nearestAttraction: string | null;
    isVacationMarket: boolean;
  };
  imageUrl: string | null;
  listingUrl: string | null;
}

export default function AnalyzeProperty() {
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("VT");
  const [zip, setZip] = useState("");
  const [listingPrice, setListingPrice] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [lotAcres, setLotAcres] = useState("");

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const body = {
        address,
        city,
        state,
        zip: zip || "00000",
        listingPrice: Number(listingPrice),
        bedrooms: Number(bedrooms),
        bathrooms: bathrooms ? Number(bathrooms) : undefined,
        lotSizeSqft: lotAcres ? Math.round(Number(lotAcres) * 43560) : null,
      };
      const res = await apiRequest("POST", "/api/quick-analyze", body);
      return res.json() as Promise<AnalysisResult>;
    },
  });

  const result = analyzeMutation.data;
  const priceNum = Number(listingPrice);
  const bedsNum = Number(bedrooms);
  const canSubmit = address.trim() && city.trim() && priceNum > 0 && bedsNum > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) analyzeMutation.mutate();
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>

      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-foreground mb-2" data-testid="text-page-title">
          Analyze Any Property
        </h1>
        <p className="text-muted-foreground text-lg">
          Enter property details to get an instant STR revenue estimate and full P&L breakdown.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12 items-start">
        <div className="lg:col-span-1">
          <form onSubmit={handleSubmit} className="bg-card border border-border/60 rounded-3xl p-6 md:p-8 shadow-sm space-y-5" data-testid="form-analyze">
            <h2 className="text-xl font-bold font-display flex items-center gap-2 mb-2">
              <Search className="h-5 w-5 text-primary" />
              Property Details
            </h2>

            <div className="space-y-2">
              <Label htmlFor="address">Street Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="address" value={address} onChange={e => setAddress(e.target.value)}
                  placeholder="243 Fernwood Dr"
                  className="pl-10"
                  data-testid="input-address"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city" value={city} onChange={e => setCity(e.target.value)}
                  placeholder="Mendon"
                  data-testid="input-city"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input
                  id="state" value={state} onChange={e => setState(e.target.value)}
                  placeholder="VT"
                  data-testid="input-state"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="zip">ZIP Code</Label>
              <Input
                id="zip" value={zip} onChange={e => setZip(e.target.value)}
                placeholder="05701"
                data-testid="input-zip"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Listing Price ($)</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="price" type="number" min="1" value={listingPrice} onChange={e => setListingPrice(e.target.value)}
                  placeholder="750000"
                  className="pl-10"
                  data-testid="input-price"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="beds">Bedrooms</Label>
                <div className="relative">
                  <BedDouble className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="beds" type="number" min="1" value={bedrooms} onChange={e => setBedrooms(e.target.value)}
                    placeholder="3"
                    className="pl-10"
                    data-testid="input-bedrooms"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="baths">Bathrooms</Label>
                <Input
                  id="baths" type="number" step="0.5" value={bathrooms} onChange={e => setBathrooms(e.target.value)}
                  placeholder="2"
                  data-testid="input-bathrooms"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lot">Lot Size (acres)</Label>
              <div className="relative">
                <Trees className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="lot" type="number" step="0.01" value={lotAcres} onChange={e => setLotAcres(e.target.value)}
                  placeholder="1.5"
                  className="pl-10"
                  data-testid="input-lot-acres"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full rounded-full font-semibold h-12"
              disabled={!canSubmit || analyzeMutation.isPending}
              data-testid="button-analyze"
            >
              {analyzeMutation.isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Run Analysis
                </span>
              )}
            </Button>

            {analyzeMutation.isError && (
              <p className="text-destructive text-sm text-center" data-testid="text-error">
                {(analyzeMutation.error as Error).message || "Analysis failed"}
              </p>
            )}
          </form>
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {!result && !analyzeMutation.isPending && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
                  <BarChart3 className="h-10 w-10 text-primary/40" />
                </div>
                <h3 className="text-xl font-display font-bold mb-2">Enter property details</h3>
                <p className="text-muted-foreground max-w-md">
                  Fill in the address, price, and bedroom count to get an instant revenue estimate and full P&L analysis.
                </p>
              </motion.div>
            )}

            {analyzeMutation.isPending && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">Running analysis...</p>
              </motion.div>
            )}

            {result && !analyzeMutation.isPending && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="bg-card border border-border/60 rounded-3xl overflow-hidden shadow-sm">
                  {result.imageUrl && (
                    <div className="relative w-full h-48 md:h-56 bg-muted" data-testid="img-property-cover">
                      <img
                        src={result.imageUrl}
                        alt={`${address}, ${city}`}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      {result.listingUrl && (
                        <a
                          href={result.listingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 backdrop-blur-sm transition-colors"
                          data-testid="link-listing"
                        >
                          View Listing <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}
                  {!result.imageUrl && result.listingUrl && (
                    <div className="px-6 pt-6 md:px-8 md:pt-8">
                      <a
                        href={result.listingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                        data-testid="link-listing"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> View Listing on Realtor.com
                      </a>
                    </div>
                  )}
                  <div className="p-6 md:p-8">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold font-display" data-testid="text-result-address">{address}</h2>
                        <p className="text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="h-4 w-4" />
                          {city}, {state} {zip}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Listing Price</p>
                        <p className="text-2xl font-bold" data-testid="text-result-price">{formatCurrency(result.listingPrice)}</p>
                      </div>
                    </div>
                  {result.vacationMarket.isVacationMarket ? (
                    <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 px-4 py-2.5 rounded-xl text-sm mb-6" data-testid="badge-vacation-market">
                      <Mountain className="h-4 w-4 shrink-0" />
                      <span>
                        <strong>Vacation Market</strong>
                        {result.vacationMarket.nearestAttraction && (
                          <> — Near {result.vacationMarket.nearestAttraction}</>
                        )}
                        <span className="text-emerald-600/70 dark:text-emerald-400/70"> (+{Math.round((result.vacationMarket.modifier - 1) * 100)}% revenue boost)</span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 px-4 py-2.5 rounded-xl text-sm mb-6" data-testid="badge-non-vacation">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>
                        <strong>Non-Vacation Market</strong>
                        <span className="text-amber-600/70 dark:text-amber-400/70"> ({Math.round((1 - result.vacationMarket.modifier) * 100)}% revenue reduction applied)</span>
                      </span>
                    </div>
                  )}
                  {(() => {
                    const reg = getStrRegulation(city, state);
                    if (!reg) return null;
                    return (
                      <div className="px-6 md:px-8 pb-2">
                        <a
                          href={reg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary hover:underline font-medium text-sm"
                          data-testid="link-str-ordinance"
                        >
                          <ScrollText className="h-4 w-4" />
                          {reg.label}
                        </a>
                        {reg.note && (
                          <p className="text-xs text-muted-foreground ml-6">{reg.note}</p>
                        )}
                      </div>
                    );
                  })()}
                  </div>
                </div>

                <div className="bg-primary text-primary-foreground rounded-3xl p-6 md:p-8 shadow-2xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>

                  <h2 className="text-2xl font-bold font-display mb-6 flex items-center gap-2 relative z-10">
                    <BarChart3 className="h-6 w-6 text-primary-foreground/80" />
                    Financial Analysis
                  </h2>

                  <div className="space-y-4 relative z-10">
                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between items-end">
                        <p className="text-primary-foreground/60 text-sm font-medium uppercase tracking-wider">Rental Revenue</p>
                        <TrendingUp className="h-4 w-4 text-emerald-400" />
                      </div>
                      <p className="text-2xl font-bold text-white mt-1" data-testid="text-result-revenue">{formatCurrency(result.annualRevenue)}</p>
                      <div className="flex gap-4 mt-1.5">
                        <span className="text-xs text-white/50" data-testid="text-result-adr">ADR: {formatCurrency(result.averageDailyRate)}</span>
                        <span className="text-xs text-white/50" data-testid="text-result-occ">Occ: {formatPercent(result.occupancyRate)}</span>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Variable Costs</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">Property Mgmt (15%)</span>
                          <span className="text-white font-medium">-{formatCurrency(result.propertyMgmtFees)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Cleaning & Local Mgmt</span>
                          <span className="text-white font-medium">-{formatCurrency(result.cleaningFees)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Fixed Costs</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">WiFi</span>
                          <span className="text-white font-medium">-{formatCurrency(result.wifiBill)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Utilities</span>
                          <span className="text-white font-medium">-{formatCurrency(result.utilitiesBill)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Lawn & Driveway</span>
                          <span className="text-white font-medium">-{formatCurrency(result.lawnDriveway)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/70">Property Taxes</span>
                          <span className="text-white font-medium">-{formatCurrency(result.propertyTaxes)}</span>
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
                                      <span className="font-medium">{formatCurrency(result.listingPrice)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Rate</span>
                                      <span className="font-medium">× 0.35%</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-1">
                                      <span className="text-muted-foreground">Annual Premium</span>
                                      <span className="font-semibold">{formatCurrency(result.insuranceBill)}/yr</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-muted-foreground">Monthly</span>
                                      <span className="font-medium">{formatCurrency(Math.round(result.insuranceBill / 12))}/mo</span>
                                    </div>
                                  </div>
                                  <p className="text-xs text-muted-foreground/70">
                                    Based on national and VT-specific averages from industry data. Actual premiums vary by coverage level, deductible, and property characteristics.
                                  </p>
                                </div>
                              </PopoverContent>
                            </Popover>
                          </span>
                          <span className="text-white font-medium">-{formatCurrency(result.insuranceBill)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-white/90">NOI (Pre-Financing)</span>
                        <span className={result.noiPreFinancing >= 0 ? "text-emerald-400" : "text-red-400"} data-testid="text-result-noi-pre">
                          {formatCurrency(result.noiPreFinancing)}
                        </span>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider mb-2">Financing</p>
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-white/70">Mortgage ({result.mortgageRate}% / 30yr)</span>
                          <span className="text-white font-medium">-{formatCurrency(result.annualMortgage)}/yr</span>
                        </div>
                        <div className="flex justify-between text-xs text-white/40">
                          <span>75% LTV of {formatCurrency(result.listingPrice)}</span>
                          <span>{formatCurrency(result.loanAmount)} loan</span>
                        </div>
                        <div className="flex justify-between text-xs text-white/40">
                          <span>Monthly Payment</span>
                          <span>{formatCurrency(Math.round(result.annualMortgage / 12))}/mo</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-b border-white/10 pb-3">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="text-white/90">NOI (Post-Financing)</span>
                        <span className={result.noiPostFinancing >= 0 ? "text-emerald-400" : "text-red-400"} data-testid="text-result-noi-post">
                          {formatCurrency(result.noiPostFinancing)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/5">
                      <div className="flex justify-between text-xs text-white/50 mb-2">
                        <span>Down Payment (25%)</span>
                        <span>{formatCurrency(result.downPayment)}</span>
                      </div>
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-primary-foreground/60 text-xs font-medium uppercase tracking-wider">Cash-on-Cash Return</p>
                        </div>
                        <p className={`text-3xl font-bold ${result.cashOnCashReturn >= 0 ? "text-emerald-400" : "text-red-400"}`} data-testid="text-result-coc">
                          {result.cashOnCashReturn.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <SaveButton
                      property={{
                        address,
                        city,
                        state,
                        zip: zip || null,
                        listingPrice: result.listingPrice,
                        bedrooms: bedsNum || null,
                        bathrooms: bathrooms ? Number(bathrooms) : null,
                        imageUrl: result.imageUrl,
                        listingUrl: result.listingUrl,
                        estimatedAnnualRevenue: result.annualRevenue,
                        cashOnCashReturn: result.cashOnCashReturn,
                      }}
                      source="analyze"
                      variant="prominent"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </AppLayout>
  );
}
