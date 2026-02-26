import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateProperty, useUpdateProperty } from "@/hooks/use-properties";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import type { PropertyResponse } from "@shared/routes";

const formSchema = z.object({
  address: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().length(2, "Use 2-letter state code"),
  zip: z.string().min(5, "Valid ZIP code required"),
  listingPrice: z.coerce.number().min(1000, "Price must be greater than 0"),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

interface PropertyFormProps {
  initialData?: PropertyResponse;
}

export function PropertyForm({ initialData }: PropertyFormProps) {
  const [, setLocation] = useLocation();
  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty();

  const isEditing = !!initialData;
  const isPending = createProperty.isPending || updateProperty.isPending;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      address: initialData?.address || "",
      city: initialData?.city || "",
      state: initialData?.state || "",
      zip: initialData?.zip || "",
      listingPrice: initialData?.listingPrice || 0,
      imageUrl: initialData?.imageUrl || "",
    },
  });

  function onSubmit(values: FormValues) {
    if (isEditing && initialData) {
      updateProperty.mutate(
        { id: initialData.id, ...values },
        { onSuccess: () => setLocation(`/properties/${initialData.id}`) }
      );
    } else {
      createProperty.mutate(values, {
        onSuccess: (data) => setLocation(`/properties/${data.id}`),
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Street Address</FormLabel>
                <FormControl>
                  <Input placeholder="123 Main St" className="bg-card/50" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel>City</FormLabel>
                <FormControl>
                  <Input placeholder="Rutland" className="bg-card/50" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State</FormLabel>
                  <FormControl>
                    <Input placeholder="VT" className="bg-card/50 uppercase" maxLength={2} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="zip"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ZIP Code</FormLabel>
                  <FormControl>
                    <Input placeholder="05701" className="bg-card/50" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="listingPrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Listing Price ($)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="250000" className="bg-card/50" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Image URL (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="https://images.unsplash.com/..." className="bg-card/50" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-border/50">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setLocation(isEditing ? `/properties/${initialData.id}` : "/")}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" className="rounded-full px-8 shadow-md" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save Changes" : "Create Property"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
