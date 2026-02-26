# ZillBNB - Short-Term Rental Investment Analyzer

## Overview
A web application that automatically pulls active single-family homes for sale in Rutland and Mendon, VT from MLS data (via Realty in US API / RapidAPI) and estimates short-term rental revenue using AirDNA data. Displays listing price, beds/baths/sqft/acreage, estimated annual revenue, operating expenses, and cash-on-cash return on a filterable dashboard.

## Architecture
- **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **External APIs**: Realty in US (via RapidAPI `realty-in-us`), AirDNA (via RapidAPI `airdna1`)

## Key Files
- `shared/schema.ts` - Database schema and shared types
- `shared/routes.ts` - API contract definitions
- `server/routes.ts` - Express route handlers, sync logic (Rutland + Mendon)
- `server/zillow.ts` - Realty in US API integration (property search)
- `server/airdna.ts` - AirDNA API integration (rental revenue estimates with fallback model)
- `server/storage.ts` - Database CRUD operations
- `client/src/pages/Dashboard.tsx` - Main dashboard with auto-sync, filters, and property cards
- `client/src/pages/PropertyDetails.tsx` - Property detail view with analysis, listing link, methodology info
- `client/src/components/properties/PropertyFilters.tsx` - Filter/sort panel component
- `client/src/components/properties/PropertyCard.tsx` - Property card with acreage display
- `client/src/hooks/use-properties.ts` - React Query hooks for all data fetching

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `RAPIDAPI_KEY` - RapidAPI key (used for Realty in US and AirDNA APIs)

## Key Features
- Auto-sync: Dashboard pulls active listings from Rutland and Mendon, VT on first load
- Refresh button to re-sync listings from MLS
- Filters: bedrooms, CoC return, revenue, acreage, price, with sort options
- Auto-analyzes each property for rental revenue (AirDNA with fallback heuristic model)
- Financial metrics: annual revenue, operating expenses, ADR, occupancy rate, cash-on-cash return
- Property detail pages with listing links (Realtor.com), lot acreage, methodology disclaimer
- Info popover explaining calculation methodology
- Background sync with real-time progress updates

## Financial Model
- Operating expenses = 40% of gross revenue
- Cash invested = 23% of listing price (20% down payment + 3% closing costs)
- Cash-on-Cash Return = (Revenue - Expenses) / Cash Invested * 100
- AirDNA fallback: base rate ($80 + bedrooms * $40/night) * 365 * occupancy (55-70%)

## Covered Areas
- Rutland, VT (including Rutland Town)
- Mendon, VT
