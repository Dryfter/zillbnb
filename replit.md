# ZillBNB - Short-Term Rental Investment Analyzer

## Overview
A web application that automatically pulls active single-family homes for sale in Rutland and Mendon, VT from MLS data (via Realty in US API / RapidAPI) and estimates short-term rental revenue using AirDNA data. Displays listing price, beds/baths/sqft/acreage, estimated annual revenue, full P&L breakdown with financing, and cash-on-cash return on a filterable dashboard.

## Architecture
- **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **External APIs**: Realty in US (via RapidAPI `realty-in-us`), AirDNA (via RapidAPI `airdna1`)

## Key Files
- `shared/schema.ts` - Database schema and shared types
- `shared/routes.ts` - API contract definitions
- `server/routes.ts` - Express route handlers, sync logic, financial model constants
- `server/zillow.ts` - Realty in US API integration (property search)
- `server/airdna.ts` - AirDNA API integration (rental revenue estimates with fallback model)
- `server/storage.ts` - Database CRUD operations
- `client/src/pages/Dashboard.tsx` - Main dashboard with auto-sync, filters, and property cards
- `client/src/pages/PropertyDetails.tsx` - Property detail view with full P&L, listing link, STR ordinance link, methodology info
- `client/src/components/properties/PropertyFilters.tsx` - Filter/sort panel with town multi-select
- `client/src/components/properties/PropertyCard.tsx` - Property card with acreage display
- `client/src/hooks/use-properties.ts` - React Query hooks for all data fetching

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `RAPIDAPI_KEY` - RapidAPI key (used for Realty in US and AirDNA APIs)

## Key Features
- Auto-sync: Dashboard pulls active listings from Rutland and Mendon, VT on first load
- Refresh button to re-sync listings from MLS
- Filters: town (multi-select), bedrooms, CoC return, revenue, acreage, price, with sort options
- Auto-analyzes each property for rental revenue (AirDNA with fallback heuristic model)
- Full P&L breakdown on detail page: revenue, variable costs, fixed costs, NOI, mortgage, CoC
- Property detail pages with listing links (Realtor.com), STR ordinance links, lot acreage
- Info popover explaining calculation methodology
- Background sync with real-time progress updates

## Financial Model (based on user's custom spreadsheet)
- **Revenue**: AirDNA estimate (when quota available) or location-aware heuristic model
- **Revenue Heuristic** (in `server/airdna.ts`): Calibrated against 3 real data points (Fernwood $150K, Campbell $110K, Post Rd $105K)
  - Location base + per-bedroom increment (Mendon: $38K+$21K/bed, Rutland: $25K+$17K/bed, Rutland Town: $22K+$15K/bed)
  - Diminishing returns above 4 bedrooms (85% rate)
  - Lot size modifier: <0.25ac → -15%, <0.5ac → -5%, 0.5-1ac → 0%, 1-5ac → +5%, 5ac+ → +10%
  - Price/quality modifier: <$50K/bed → -10%, $50-100K/bed → 0%, $100-200K/bed → +5%, $200K+/bed → +10%
  - Occupancy derived from bedroom count (2-bed: 65%, 3-4 bed: 62%, 5+ bed: 58%)
- **Variable costs**: Property management (15% of revenue) + Cleaning & local management ($350/mo)
- **Fixed costs**: WiFi ($85/mo), Utilities ($600/mo), Lawn & driveway ($350/mo), Property taxes (1.83% of listing price annually)
- **Mortgage**: 75% LTV at 7.0% rate, 30-year fixed, standard amortization
- **Down payment**: 25% of listing price
- **NOI Pre-Financing**: Revenue - Variable costs - Fixed costs
- **NOI Post-Financing**: NOI Pre-Financing - Annual mortgage
- **Cash-on-Cash Return**: NOI Post-Financing / Down Payment × 100
- Constants defined at top of `server/routes.ts` for easy adjustment
- Reanalyze all: POST `/api/properties/reanalyze-all` recalculates all properties with current model

## Covered Areas
- Rutland, VT (including Rutland Town)
- Mendon, VT
