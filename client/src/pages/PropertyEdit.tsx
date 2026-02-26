import { AppLayout } from "@/components/layout/AppLayout";
import { PropertyForm } from "@/components/properties/PropertyForm";
import { ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useProperty } from "@/hooks/use-properties";

export default function PropertyEdit() {
  const [, params] = useRoute("/properties/:id/edit");
  const id = Number(params?.id);
  const { data: property, isLoading } = useProperty(id);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto animate-pulse space-y-8">
          <div className="h-10 bg-muted rounded w-1/3"></div>
          <div className="h-[400px] bg-card rounded-3xl"></div>
        </div>
      </AppLayout>
    );
  }

  if (!property) return null;

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link href={`/properties/${id}`} className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Property
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground">
            Edit Property
          </h1>
        </div>

        <div className="bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border/60">
          <PropertyForm initialData={property} />
        </div>
      </div>
    </AppLayout>
  );
}
