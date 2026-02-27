# ZillBNB - Short-Term Rental Investment Analyzer

## Overview
A web application that automatically pulls active single-family homes for sale in Rutland and Mendon, VT from MLS data (via Realty in US API / RapidAPI) and estimates short-term rental revenue using a location-aware heuristic model with vacation market modifiers. Displays listing price, beds/baths/sqft/acreage, estimated annual revenue, full P&L breakdown with financing, and cash-on-cash return on a filterable dashboard. Includes an "Analyze" page for instant P&L analysis on any address. Supports user accounts with saved properties.

## Architecture
- **Frontend**: React + TypeScript + TailwindCSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Drizzle ORM)
- **Auth**: Replit Auth (OpenID Connect) — supports Google, GitHub, email/password; admin role for danbrett107@gmail.com
- **External APIs**: Realty in US (via RapidAPI `realty-in-us`), AirDNA (via RapidAPI `airdna1`)

## Key Files
- `shared/schema.ts` - Database schema and shared types (properties, savedProperties, users, sessions)
- `shared/models/auth.ts` - Auth-related DB schemas (users, sessions tables)
- `shared/routes.ts` - API contract definitions (includes quickAnalyze endpoint)
- `server/index.ts` - Express app setup, auth wiring, route registration
- `server/routes.ts` - Express route handlers, sync logic, financial model constants, saved properties API
- `server/zillow.ts` - Realty in US API integration (property search + address lookup)
- `server/airdna.ts` - AirDNA API + fallback heuristic with vacation market modifiers, haversine distance calc
- `server/storage.ts` - Database CRUD operations (properties + saved properties)
- `server/replit_integrations/auth/` - Replit Auth module (OIDC, passport, session management)
- `client/src/pages/Dashboard.tsx` - Main dashboard with auto-sync, filters, and property cards
- `client/src/pages/PropertyDetails.tsx` - Property detail view with full P&L, listing link, STR ordinance link
- `client/src/pages/AnalyzeProperty.tsx` - Address search page: enter any property details → instant P&L analysis with cover photo
- `client/src/pages/SavedProperties.tsx` - User's saved/favorited properties page
- `client/src/pages/ZillowSearch.tsx` - Search MLS listings with import and save buttons
- `client/src/components/properties/PropertyFilters.tsx` - Filter/sort panel with town multi-select
- `client/src/components/properties/PropertyCard.tsx` - Property card with acreage display and save button
- `client/src/components/properties/SaveButton.tsx` - Heart/save button component (used on cards and search results)
- `client/src/components/layout/AppLayout.tsx` - Header with nav links, auth state (sign in/profile/logout)
- `client/src/hooks/use-auth.ts` - React Query hook for auth state
- `client/src/hooks/use-properties.ts` - React Query hooks for all data fetching

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `RAPIDAPI_KEY` - RapidAPI key (used for Realty in US and AirDNA APIs)
- `SESSION_SECRET` - Express session secret (for auth)

## Key Features
- **User accounts**: Sign up/in with Google, GitHub, email/password (via Replit Auth)
- **Saved properties**: Heart icon on dashboard and search cards to save favorites; /saved page to view/manage
- Auto-sync: Dashboard pulls active listings from Rutland and Mendon, VT on first load
- Refresh button to re-sync listings from MLS
- Filters: town (multi-select), bedrooms, CoC return, revenue, acreage, price, with sort options
- Auto-analyzes each property for rental revenue (AirDNA with fallback heuristic model)
- Full P&L breakdown on detail page: revenue, variable costs, fixed costs, NOI, mortgage, CoC
- Property detail pages with listing links (Realtor.com), STR ordinance links, lot acreage
- **Analyze page** (`/analyze`): Enter any address + property details for instant P&L without saving to DB; auto-fetches cover photo and listing link from Realty API
- **Vacation market modifier**: Properties near ski resorts get a revenue boost; non-vacation markets get a penalty
- Header navigation: Dashboard, Analyze, Search, Saved (when logged in)
- Info popover explaining calculation methodology
- Background sync with real-time progress updates

## Financial Model (based on user's custom spreadsheet)
- **Revenue**: AirDNA estimate (when quota available) or location-aware heuristic model
- **Revenue Heuristic** (in `server/airdna.ts`): Calibrated against 3 real data points (Fernwood $150K, Campbell $110K, Post Rd $105K)
  - Unified base: $28K + $17K/bedroom (diminishing at 85% above 4 bedrooms)
  - Lot size modifier: <0.25ac → -15%, <0.5ac → -5%, 0.5-1ac → 0%, 1-5ac → +5%, 5ac+ → +10%
  - Price/quality modifier: <$50K/bed → -10%, $50-100K/bed → 0%, $100-200K/bed → +5%, $200K+/bed → +10%
  - **Vacation market modifier**: Mendon +25%, Killington +35%, Stowe +30%, Ludlow/Okemo +20%, etc. Non-vacation cities get -30% penalty. Rutland = 1.0x (neutral), Rutland Town = 0.90x
  - Geo-proximity: if lat/lng provided, uses haversine distance to 12 major VT ski/tourist destinations (radius-based boost with proximity falloff)
  - Occupancy derived from bedroom count (2-bed: 65%, 3-4 bed: 62%, 5+ bed: 58%)
- **Variable costs**: Property management (15% of revenue) + Cleaning & local management ($350/mo)
- **Fixed costs**: WiFi ($85/mo), Utilities ($600/mo), Lawn & driveway ($350/mo), Property taxes (1.83% of listing price annually)
- **Mortgage**: 75% LTV at 7.0% rate, 30-year fixed, standard amortization
- **Down payment**: 25% of listing price
- **NOI Pre-Financing**: Revenue - Variable costs - Fixed costs
- **NOI Post-Financing**: NOI Pre-Financing - Annual mortgage
- **Cash-on-Cash Return**: NOI Post-Financing / Down Payment × 100
- Constants defined at top of `server/routes.ts` for easy adjustment

## API Endpoints
- GET `/api/login` - Begin login flow (Replit Auth)
- GET `/api/logout` - Logout
- GET `/api/auth/user` - Get current authenticated user
- GET `/api/saved` - Get user's saved properties (auth required)
- POST `/api/saved` - Save a property (auth required)
- DELETE `/api/saved/:id` - Remove saved property (auth required)
- GET `/api/saved/check/:propertyId` - Check if property is saved (auth required)
- POST `/api/quick-analyze` - Instant P&L analysis without saving (accepts address, city, price, bedrooms, lotSizeSqft, lat, lng)
- POST `/api/properties/reanalyze-all` - Recalculates all properties with current model
- GET/POST/PUT/DELETE `/api/properties` - CRUD operations
- POST `/api/sync` - Trigger MLS sync
- GET `/api/sync/status` - Check sync progress

## Covered Areas
- Rutland, VT (including Rutland Town)
- Mendon, VT
- Analyze page supports any Vermont city/address
