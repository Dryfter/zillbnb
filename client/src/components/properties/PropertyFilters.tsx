import { useState, useMemo } from "react";
import { Filter, X, ChevronDown, ChevronUp, Check, MapPin } from "lucide-react";
import { computeFinancials } from "@/lib/financials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface PropertyFilterValues {
  towns: string[];
  minBedrooms: number | null;
  maxBedrooms: number | null;
  minCoc: number | null;
  maxCoc: number | null;
  minRevenue: number | null;
  maxRevenue: number | null;
  minAcreage: number | null;
  maxAcreage: number | null;
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: string;
  sortDir: "asc" | "desc";
}

export const defaultFilters: PropertyFilterValues = {
  towns: [],
  minBedrooms: null,
  maxBedrooms: null,
  minCoc: null,
  maxCoc: null,
  minRevenue: null,
  maxRevenue: null,
  minAcreage: null,
  maxAcreage: null,
  minPrice: null,
  maxPrice: null,
  sortBy: "cashOnCashReturn",
  sortDir: "desc",
};

interface PropertyFiltersProps {
  filters: PropertyFilterValues;
  onChange: (filters: PropertyFilterValues) => void;
  totalCount: number;
  filteredCount: number;
  availableTowns: string[];
}

function TownMultiSelect({
  selected,
  options,
  onChange,
}: {
  selected: string[];
  options: string[];
  onChange: (towns: string[]) => void;
}) {
  const [open, setOpen] = useState(false);

  const toggle = (town: string) => {
    if (selected.includes(town)) {
      onChange(selected.filter((t) => t !== town));
    } else {
      onChange([...selected, town]);
    }
  };

  const label =
    selected.length === 0
      ? "All towns"
      : selected.length === 1
        ? selected[0]
        : `${selected.length} towns`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring"
          data-testid="button-town-select"
        >
          <span className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
            <span className={selected.length === 0 ? "text-muted-foreground" : ""}>{label}</span>
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-1" align="start">
        <div className="space-y-0.5">
          {options.map((town) => {
            const isSelected = selected.includes(town);
            return (
              <button
                key={town}
                onClick={() => toggle(town)}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted ${isSelected ? "font-medium" : ""}`}
                data-testid={`option-town-${town.replace(/\s+/g, "-").toLowerCase()}`}
              >
                <div
                  className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 transition-colors ${isSelected ? "bg-primary border-primary" : "border-input"}`}
                >
                  {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
                </div>
                {town}
              </button>
            );
          })}
          {selected.length > 0 && (
            <button
              onClick={() => onChange([])}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted border-t mt-1 pt-1.5"
              data-testid="button-clear-towns"
            >
              <X className="h-3 w-3" />
              Clear town filter
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function PropertyFilters({ filters, onChange, totalCount, filteredCount, availableTowns }: PropertyFiltersProps) {
  const [expanded, setExpanded] = useState(false);

  const update = (partial: Partial<PropertyFilterValues>) => {
    onChange({ ...filters, ...partial });
  };

  const activeFilterCount = [
    filters.towns.length > 0,
    filters.minBedrooms != null || filters.maxBedrooms != null,
    filters.minCoc != null || filters.maxCoc != null,
    filters.minRevenue != null || filters.maxRevenue != null,
    filters.minAcreage != null || filters.maxAcreage != null,
    filters.minPrice != null || filters.maxPrice != null,
  ].filter(Boolean).length;

  const clearAll = () => onChange({ ...defaultFilters });

  return (
    <div className="mb-6 bg-card rounded-2xl border border-border/50 shadow-sm" data-testid="panel-filters">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/30 rounded-2xl transition-colors"
        data-testid="button-toggle-filters"
      >
        <div className="flex items-center gap-3">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium text-sm">Filters & Sort</span>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="text-xs" data-testid="badge-filter-count">
              {activeFilterCount} active
            </Badge>
          )}
          <span className="text-xs text-muted-foreground" data-testid="text-result-count">
            {filteredCount === totalCount
              ? `${totalCount} properties`
              : `${filteredCount} of ${totalCount} properties`}
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Town</Label>
              <TownMultiSelect
                selected={filters.towns}
                options={availableTowns}
                onChange={(towns) => update({ towns })}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bedrooms</Label>
              <div className="flex gap-2">
                <Select
                  value={filters.minBedrooms != null ? String(filters.minBedrooms) : "any"}
                  onValueChange={(v) => update({ minBedrooms: v === "any" ? null : Number(v) })}
                >
                  <SelectTrigger className="h-9 text-sm" data-testid="select-min-beds">
                    <SelectValue placeholder="Min" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="1">1+</SelectItem>
                    <SelectItem value="2">2+</SelectItem>
                    <SelectItem value="3">3+</SelectItem>
                    <SelectItem value="4">4+</SelectItem>
                    <SelectItem value="5">5+</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={filters.maxBedrooms != null ? String(filters.maxBedrooms) : "any"}
                  onValueChange={(v) => update({ maxBedrooms: v === "any" ? null : Number(v) })}
                >
                  <SelectTrigger className="h-9 text-sm" data-testid="select-max-beds">
                    <SelectValue placeholder="Max" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                    <SelectItem value="6">6+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">CoC Return (%)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  className="h-9 text-sm"
                  value={filters.minCoc ?? ""}
                  onChange={(e) => update({ minCoc: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-min-coc"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  className="h-9 text-sm"
                  value={filters.maxCoc ?? ""}
                  onChange={(e) => update({ maxCoc: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-max-coc"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Est. Revenue ($)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  className="h-9 text-sm"
                  value={filters.minRevenue ?? ""}
                  onChange={(e) => update({ minRevenue: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-min-revenue"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  className="h-9 text-sm"
                  value={filters.maxRevenue ?? ""}
                  onChange={(e) => update({ maxRevenue: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-max-revenue"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Lot Acreage</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="0.1"
                  placeholder="Min"
                  className="h-9 text-sm"
                  value={filters.minAcreage ?? ""}
                  onChange={(e) => update({ minAcreage: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-min-acreage"
                />
                <Input
                  type="number"
                  step="0.1"
                  placeholder="Max"
                  className="h-9 text-sm"
                  value={filters.maxAcreage ?? ""}
                  onChange={(e) => update({ maxAcreage: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-max-acreage"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Price ($)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  className="h-9 text-sm"
                  value={filters.minPrice ?? ""}
                  onChange={(e) => update({ minPrice: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-min-price"
                />
                <Input
                  type="number"
                  placeholder="Max"
                  className="h-9 text-sm"
                  value={filters.maxPrice ?? ""}
                  onChange={(e) => update({ maxPrice: e.target.value ? Number(e.target.value) : null })}
                  data-testid="input-max-price"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t">
            <div className="flex items-center gap-3">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider whitespace-nowrap">Sort by</Label>
              <Select
                value={filters.sortBy}
                onValueChange={(v) => update({ sortBy: v })}
              >
                <SelectTrigger className="h-9 text-sm w-[180px]" data-testid="select-sort-by">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cashOnCashReturn">CoC Return</SelectItem>
                  <SelectItem value="estimatedAnnualRevenue">Est. Revenue</SelectItem>
                  <SelectItem value="listingPrice">Price</SelectItem>
                  <SelectItem value="bedrooms">Bedrooms</SelectItem>
                  <SelectItem value="lotSize">Lot Size</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={filters.sortDir}
                onValueChange={(v) => update({ sortDir: v as "asc" | "desc" })}
              >
                <SelectTrigger className="h-9 text-sm w-[130px]" data-testid="select-sort-dir">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">High to Low</SelectItem>
                  <SelectItem value="asc">Low to High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearAll}
                className="gap-1 text-muted-foreground"
                data-testid="button-clear-filters"
              >
                <X className="h-3 w-3" />
                Clear filters
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function applyFilters(
  properties: any[],
  filters: PropertyFilterValues
): any[] {
  let filtered = properties.filter((p) => {
    if (filters.towns.length > 0 && !filters.towns.includes(p.city)) return false;

    if (filters.minBedrooms != null && (p.bedrooms == null || p.bedrooms < filters.minBedrooms)) return false;
    if (filters.maxBedrooms != null && (p.bedrooms == null || p.bedrooms > filters.maxBedrooms)) return false;

    const coc = p.isAnalyzed ? computeFinancials(p).coc : null;
    if (filters.minCoc != null && (coc == null || coc < filters.minCoc)) return false;
    if (filters.maxCoc != null && (coc == null || coc > filters.maxCoc)) return false;

    const rev = p.estimatedAnnualRevenue;
    if (filters.minRevenue != null && (rev == null || rev < filters.minRevenue)) return false;
    if (filters.maxRevenue != null && (rev == null || rev > filters.maxRevenue)) return false;

    const acres = p.lotSize ? p.lotSize / 43560 : null;
    if (filters.minAcreage != null && (acres == null || acres < filters.minAcreage)) return false;
    if (filters.maxAcreage != null && (acres == null || acres > filters.maxAcreage)) return false;

    if (filters.minPrice != null && p.listingPrice < filters.minPrice) return false;
    if (filters.maxPrice != null && p.listingPrice > filters.maxPrice) return false;

    return true;
  });

  filtered.sort((a, b) => {
    let aVal: number, bVal: number;

    switch (filters.sortBy) {
      case "cashOnCashReturn":
        aVal = a.isAnalyzed ? computeFinancials(a).coc : 0;
        bVal = b.isAnalyzed ? computeFinancials(b).coc : 0;
        break;
      case "estimatedAnnualRevenue":
        aVal = a.estimatedAnnualRevenue || 0;
        bVal = b.estimatedAnnualRevenue || 0;
        break;
      case "listingPrice":
        aVal = a.listingPrice || 0;
        bVal = b.listingPrice || 0;
        break;
      case "bedrooms":
        aVal = a.bedrooms || 0;
        bVal = b.bedrooms || 0;
        break;
      case "lotSize":
        aVal = a.lotSize || 0;
        bVal = b.lotSize || 0;
        break;
      default:
        aVal = 0;
        bVal = 0;
    }

    return filters.sortDir === "desc" ? bVal - aVal : aVal - bVal;
  });

  return filtered;
}
