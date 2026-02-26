import { AppLayout } from "@/components/layout/AppLayout";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { useProperties } from "@/hooks/use-properties";
import { Building2, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: properties, isLoading, error } = useProperties();

  return (
    <AppLayout>
      <div className="mb-8 md:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-display tracking-tight text-foreground mb-2">
            Properties
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage and analyze your potential investments.
          </p>
        </div>
      </div>

      {isLoading ? (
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
      ) : error ? (
        <div className="p-12 text-center bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive">
          <p className="font-medium">Failed to load properties. Please try again.</p>
        </div>
      ) : properties?.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 px-4 text-center bg-card rounded-3xl border border-border border-dashed shadow-sm"
        >
          <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center mb-6">
            <Building2 className="h-10 w-10 text-primary/40" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-2">No properties yet</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            Add your first single-family property to start running short-term rental revenue estimates.
          </p>
          <Link href="/new">
            <Button size="lg" className="rounded-full shadow-md">
              Add First Property
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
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
