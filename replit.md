# ZillBNB - Short-Term Rental Investment Analyzer

## Overview
A web application that pulls single-family residential property listings from Zillow and estimates short-term rental revenue using AirDNA data. Shows listing price, estimated annual revenue, operating expenses, and cash-on-cash return.

## Architecture
- **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **External APIs**: Zillow (via RapidAPI `zillow-com1`), AirDNA (via RapidAPI `airdna1`)

## Key Files
- `shared/schema.ts` - Database schema and shared types
- `shared/routes.ts` - API contract definitions
- `server/routes.ts` - Express route handlers
- `server/zillow.ts` - Zillow API integration (property search)
- `server/airdna.ts` - AirDNA API integration (rental revenue estimates)
- `server/storage.ts` - Database CRUD operations
- `server/db.ts` - Database connection
- `client/src/pages/Dashboard.tsx` - Property listing dashboard
- `client/src/pages/ZillowSearch.tsx` - Zillow property search & import
- `client/src/pages/PropertyDetails.tsx` - Property detail view with analysis
- `client/src/hooks/use-properties.ts` - React Query hooks for all data fetching

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `RAPIDAPI_KEY` - RapidAPI key (used for both Zillow and AirDNA APIs)

## Features
- Search real Zillow listings by location
- Import properties into the database
- Analyze properties using AirDNA rental data (with fallback estimates)
- View financial metrics: annual revenue, operating expenses, ADR, occupancy, cash-on-cash return
- Manual property creation and editing
