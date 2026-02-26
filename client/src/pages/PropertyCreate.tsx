import { AppLayout } from "@/components/layout/AppLayout";
import { PropertyForm } from "@/components/properties/PropertyForm";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function PropertyCreate() {
  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground">
            Add New Property
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Enter the details of the single-family home you want to analyze.
          </p>
        </div>

        <div className="bg-card rounded-3xl p-6 md:p-8 shadow-sm border border-border/60">
          <PropertyForm />
        </div>
      </div>
    </AppLayout>
  );
}
