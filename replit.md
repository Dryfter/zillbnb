# ZillBNB - Short-Term Rental Investment Analyzer

## Overview
A web application that automatically pulls active single-family homes for sale in Rutland, VT from MLS data (via Realty in US API / RapidAPI) and estimates short-term rental revenue using AirDNA data. Displays listing price, beds/baths/sqft, estimated annual revenue, operating expenses, and cash-on-cash return on a dashboard.

## Architecture
- **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **External APIs**: Realty in US (via RapidAPI `realty-in-us`), AirDNA (via RapidAPI `airdna1`)

## Key Files
- `shared/schema.ts` - Database schema and shared types
- `shared/routes.ts` - API contract definitions
- `server/routes.ts` - Express route handlers, sync logic
- `server/zillow.ts` - Realty in US API integration (property search)
- `server/airdna.ts` - AirDNA API integration (rental revenue estimates with fallback model)
- `server/storage.ts` - Database CRUD operations
- `server/db.ts` - Database connection
- `client/src/pages/Dashboard.tsx` - Main dashboard with auto-sync and property cards
- `client/src/pages/PropertyDetails.tsx` - Property detail view with analysis
- `client/src/hooks/use-properties.ts` - React Query hooks for all data fetching

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `RAPIDAPI_KEY` - RapidAPI key (used for Realty in US and AirDNA APIs)

## Key Features
- Auto-sync: Dashboard pulls all active Rutland, VT single-family listings on first load
- Refresh button to re-sync listings from MLS
- Auto-analyzes each property for rental revenue (AirDNA with fallback heuristic model)
- Financial metrics: annual revenue, operating expenses, ADR, occupancy rate, cash-on-cash return
- Property detail pages with full analysis breakdown
- Background sync with real-time progress updates

## Financial Model
- Operating expenses = 40% of gross revenue
- Cash invested = 23% of listing price (20% down payment + 3% closing costs)
- Cash-on-Cash Return = (Revenue - Expenses) / Cash Invested * 100
- AirDNA fallback: base rate ($80 + bedrooms * $40/night) * 365 * occupancy (55-70%)
