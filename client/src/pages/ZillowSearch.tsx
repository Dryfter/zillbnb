import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useZillowSearch, useImportZillowProperty } from "@/hooks/use-properties";
import { formatCurrency } from "@/lib/formatters";
import { quickCoc, estimateRevenue } from "@/lib/financials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search, MapPin, BedDouble, Bath, Ruler, Import, Check,
  ChevronLeft, ChevronRight, Loader2, Building2, ArrowLeft, TrendingUp, DollarSign, ScrollText
} from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import type { ZillowSearchResult } from "@shared/schema";
import { SaveButton } from "@/components/properties/SaveButton";
import { getStrRegulation } from "@/lib/str-regulations";

export default function ZillowSearch() {
  const [searchInput, setSearchInput] = useState("Rutland, VT");
  const [activeSearch, setActiveSearch] = useState("");
  const [page, setPage] = useState(1);
  const [importedZpids, setImportedZpids] = useState<Set<string>>(new Set());

  const { data, isLoading, error, isFetching } = useZillowSearch(activeSearch, page, !!activeSearch);
  const importMutation = useImportZillowProperty();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setPage(1);
      setActiveSearch(searchInput.trim());
    }
  };

  const handleImport = async (result: ZillowSearchResult) => {
    await importMutation.mutateAsync(result);
    setImportedZpids(prev => new Set(prev).add(result.zpid));
  };

  const results = data?.results || [];
  const totalResults = data?.totalResults || 0;
  const totalPages = data?.totalPages || 1;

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
          Search Zillow Listings
        </h1>
        <p className="text-muted-foreground text-lg">
          Find real properties for sale and import them for analysis.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-3 mb-8" data-testid="form-zillow-search">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="City, State or ZIP code (e.g. Rutland, VT)"
            className="pl-10"
            data-testid="input-search-location"
          />
        </div>
        <Button type="submit" disabled={isLoading || isFetching} data-testid="button-search">
          {(isLoading || isFetching) ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Search"
          )}
        </Button>
      </form>

      {error && (
        <div className="p-6 text-center bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive mb-8" data-testid="text-error">
          <p className="font-medium">{(error as Error).message}</p>
        </div>
      )}

      {!activeSearch && !isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
            <Building2 className="h-10 w-10 text-primary/40" />
          </div>
          <h3 className="text-xl font-display font-bold mb-2">Search for properties</h3>
          <p className="text-muted-foreground max-w-md">
            Enter a city, state, or ZIP code above to find single family homes for sale on Zillow.
          </p>
        </div>
      )}

      {(isLoading || isFetching) && !results.length && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-2xl bg-card border border-border/50 animate-pulse" />
          ))}
        </div>
      )}

      {activeSearch && !isLoading && !isFetching && results.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center py-16 text-center" data-testid="text-no-results">
          <div className="h-16 w-16 bg-amber-500/10 rounded-full flex items-center justify-center mb-5">
            <Search className="h-8 w-8 text-amber-500/60" />
          </div>
          <h3 className="text-lg font-display font-bold mb-2">No properties found</h3>
          <p className="text-muted-foreground max-w-md mb-4">
            No single-family homes for sale were found for "<span className="font-medium text-foreground">{activeSearch}</span>".
          </p>
          <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground max-w-sm space-y-1.5">
            <p className="font-medium text-foreground text-xs uppercase tracking-wider mb-2">Search tips</p>
            <p>Use format: <span className="font-medium text-foreground">City, ST</span> (e.g. Portland, ME)</p>
            <p>Or try a <span className="font-medium text-foreground">ZIP code</span> (e.g. 04101)</p>
            <p>Full state names work too (e.g. Portland, Maine)</p>
          </div>
        </div>
      )}

      {results.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground" data-testid="text-result-count">
              {totalResults.toLocaleString()} properties found
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {results.map((result: ZillowSearchResult, i: number) => {
              const isImported = importedZpids.has(result.zpid);
              return (
                <motion.div
                  key={result.zpid}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="bg-card border border-border/50 rounded-2xl overflow-hidden flex flex-col sm:flex-row"
                  data-testid={`card-zillow-result-${result.zpid}`}
                >
                  <div className="sm:w-56 md:w-64 shrink-0 aspect-video sm:aspect-auto overflow-hidden bg-muted">
                    <img
                      src={result.imageUrl || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop"}
                      alt={result.address}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="font-bold text-lg text-foreground" data-testid={`text-address-${result.zpid}`}>
                            {formatCurrency(result.price)}
                          </h3>
                          <div className="flex items-center text-muted-foreground text-sm mt-0.5">
                            <MapPin className="h-3.5 w-3.5 mr-1 shrink-0" />
                            <span>{result.address}, {result.city}, {result.state} {result.zip}</span>
                          </div>
                        </div>
                        {result.homeType && (
                          <Badge variant="secondary" className="shrink-0 text-xs">{result.homeType.replace(/_/g, " ")}</Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-3">
                        {result.bedrooms != null && (
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5" /> {result.bedrooms} bd
                          </span>
                        )}
                        {result.bathrooms != null && (
                          <span className="flex items-center gap-1">
                            <Bath className="h-3.5 w-3.5" /> {result.bathrooms} ba
                          </span>
                        )}
                        {result.livingArea != null && (
                          <span className="flex items-center gap-1">
                            <Ruler className="h-3.5 w-3.5" /> {result.livingArea.toLocaleString()} sqft
                          </span>
                        )}
                        {result.bedrooms != null && result.price > 0 && (() => {
                          const rev = estimateRevenue(result.bedrooms, result.price, result.city, result.lotSize);
                          const coc = quickCoc(result.bedrooms, result.price, result.city, result.lotSize);
                          return (
                            <>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md text-xs ${
                                  rev > 101000 ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                                  : rev >= 50000 ? "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400"
                                  : "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400"
                                }`}
                                data-testid={`text-rev-${result.zpid}`}
                              >
                                <DollarSign className="h-3 w-3" />
                                {formatCurrency(rev)}/yr
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md text-xs ${
                                  coc >= 15 ? "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                                  : coc >= 0 ? "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400"
                                  : "bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400"
                                }`}
                                data-testid={`text-coc-${result.zpid}`}
                              >
                                <TrendingUp className="h-3 w-3" />
                                {coc.toFixed(1)}% CoC
                              </span>
                            </>
                          );
                        })()}
                      </div>
                    </div>

                    {(() => {
                      const reg = getStrRegulation(result.city, result.state);
                      if (!reg) return null;
                      return (
                        <a
                          href={reg.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-primary/70 hover:text-primary hover:underline transition-colors"
                          data-testid={`link-str-${result.zpid}`}
                        >
                          <ScrollText className="h-3 w-3" />
                          {reg.label}
                        </a>
                      );
                    })()}

                    <div className="flex justify-end items-center gap-2">
                      <SaveButton
                        property={{
                          address: result.address,
                          city: result.city,
                          state: result.state,
                          zip: result.zip,
                          listingPrice: result.price,
                          bedrooms: result.bedrooms,
                          bathrooms: result.bathrooms,
                          imageUrl: result.imageUrl,
                          listingUrl: result.listingUrl,
                        }}
                        source="search"
                        className="text-muted-foreground hover:text-red-500"
                      />
                      <Button
                        variant={isImported ? "outline" : "default"}
                        size="sm"
                        className="rounded-full gap-2"
                        disabled={isImported || importMutation.isPending}
                        onClick={() => handleImport(result)}
                        data-testid={`button-import-${result.zpid}`}
                      >
                        {isImported ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Imported
                          </>
                        ) : importMutation.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <>
                            <Import className="h-3.5 w-3.5" />
                            Import
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3" data-testid="pagination">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage(p => p - 1)}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page >= totalPages || isFetching}
                onClick={() => setPage(p => p + 1)}
                data-testid="button-next-page"
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
