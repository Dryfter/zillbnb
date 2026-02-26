import { AppLayout } from "@/components/layout/AppLayout";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { useProperties } from "@/hooks/use-properties";
import { Building2, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useRef } from "react";

export default function Dashboard() {
  const { data: properties, isLoading, error } = useProperties();
  const { toast } = useToast();
  const hasAutoSynced = useRef(false);

  const { data: syncStatus } = useQuery({
    queryKey: ["/api/sync/status"],
    refetchInterval: (query) => {
      const data = query.state.data as any;
      return data?.syncing ? 2000 : false;
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sync");
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      queryClient.invalidateQueries({ queryKey: ["/api/sync/status"] });
      toast({
        title: "Sync complete",
        description: data.message,
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Sync failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!hasAutoSynced.current && !isLoading && properties && properties.length === 0 && !syncMutation.isPending) {
      hasAutoSynced.current = true;
      syncMutation.mutate();
    }
  }, [isLoading, properties]);

  const isSyncing = syncMutation.isPending || syncStatus?.syncing;

  return (
    <AppLayout>
      <div className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-foreground mb-2" data-testid="text-page-title">
            Rutland, VT Listings
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-page-subtitle">
            Active single-family homes for sale with rental analysis.
          </p>
          {syncStatus?.lastSync && (
            <p className="text-muted-foreground text-sm mt-1" data-testid="text-last-sync">
              Last synced: {new Date(syncStatus.lastSync).toLocaleString()}
            </p>
          )}
        </div>
        <Button
          onClick={() => syncMutation.mutate()}
          disabled={isSyncing}
          size="lg"
          className="gap-2 rounded-full shadow-sm"
          data-testid="button-sync"
        >
          {isSyncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {isSyncing ? (syncStatus?.progress || "Syncing...") : "Refresh Listings"}
        </Button>
      </div>

      {isLoading || (isSyncing && (!properties || properties.length === 0)) ? (
        <div className="space-y-6">
          {isSyncing && (
            <div className="flex items-center justify-center gap-3 p-6 bg-primary/5 rounded-2xl border border-primary/10" data-testid="status-syncing">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <p className="text-primary font-medium">{syncStatus?.progress || "Fetching listings from Zillow..."}</p>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[400px] rounded-2xl bg-card border border-border/50 shadow-sm animate-pulse flex flex-col">
                <div className="h-[60%] bg-muted/50 rounded-t-2xl"></div>
                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div className="h-4 bg-muted/50 rounded w-3/4"></div>
                  <div className="h-4 bg-muted/50 rounded w-1/2"></div>
                  <div className="mt-auto h-8 bg-muted/50 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="p-12 text-center bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive" data-testid="status-error">
          <p className="font-medium">Failed to load properties. Please try again.</p>
        </div>
      ) : properties?.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 px-4 text-center bg-card rounded-3xl border border-border border-dashed shadow-sm"
          data-testid="status-empty"
        >
          <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
            <Building2 className="h-10 w-10 text-primary/40" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-2">No properties found</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            Click "Refresh Listings" to pull active Rutland, VT homes for sale from Zillow and run rental analysis.
          </p>
          <Button
            onClick={() => syncMutation.mutate()}
            disabled={isSyncing}
            size="lg"
            className="rounded-full shadow-md gap-2"
            data-testid="button-sync-empty"
          >
            {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Sync Listings
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8" data-testid="grid-properties">
          {properties?.map((property, i) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.4, ease: "easeOut" }}
            >
              <PropertyCard property={property} />
            </motion.div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
