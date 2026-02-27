export interface StrRegulation {
  label: string;
  url: string;
  note?: string;
}

const CITY_REGULATIONS: Record<string, StrRegulation> = {
  "Rutland, VT": {
    label: "City of Rutland — Planning & Zoning (STR Regulations)",
    url: "https://www.rutlandcity.org/departments/planning-zoning-department/",
    note: "The City of Rutland manages STRs through its planning and zoning department.",
  },
  "Rutland Town, VT": {
    label: "Town of Rutland — Short-Term Rental Ordinance (PDF)",
    url: "https://www.rutlandtown.com/wp-content/uploads/2024/02/2.2024-Short-Term-Rental-Ordinance.pdf",
    note: "Adopted Feb 2024. Registration required, $400 fine for operating without one.",
  },
  "Mendon, VT": {
    label: "Town of Mendon — Short-Term Rental Ordinance (PDF)",
    url: "https://www.mendonvt.gov/wp-content/uploads/2025/12/Mendon-Short-Term-Rental-Ordinance-FINAL-12-15-25.pdf",
    note: "Effective April 2026. Registration and designated local manager required.",
  },
  "Portland, ME": {
    label: "Portland, ME — Short-Term Rental Ordinance",
    url: "https://www.portlandmaine.gov/2580/Short-Term-Rentals",
    note: "Owner-occupied or conditional use permit required. Registration and safety inspections mandatory.",
  },
  "South Portland, ME": {
    label: "South Portland, ME — Short-Term Rental Regulations",
    url: "https://www.southportland.org/departments/planning-development/short-term-rentals/",
    note: "Registration required. Limits on non-owner-occupied rentals.",
  },
  "Bar Harbor, ME": {
    label: "Bar Harbor, ME — Short-Term Rental Regulations",
    url: "https://www.barharbormaine.gov/1002/Short-Term-Rentals",
    note: "Registration and annual licensing required. Occupancy and parking limits apply.",
  },
  "Austin, TX": {
    label: "Austin, TX — Short-Term Rental Regulations",
    url: "https://www.austintexas.gov/str",
    note: "Type 1 (owner-occupied) and Type 2 (non-owner-occupied) licenses. Type 2 restricted in some zones.",
  },
  "Nashville, TN": {
    label: "Nashville, TN — Short-Term Rental Permits",
    url: "https://www.nashville.gov/departments/codes/permits/short-term-rental-permits",
    note: "Owner-occupied and non-owner-occupied permits. Non-owner-occupied restricted by district.",
  },
  "Denver, CO": {
    label: "Denver, CO — Short-Term Rental License",
    url: "https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Business-Licensing/Short-Term-Rentals",
    note: "Primary residence only. License and annual renewal required.",
  },
  "New Orleans, LA": {
    label: "New Orleans, LA — Short-Term Rental Administration",
    url: "https://nola.gov/short-term-rentals/",
    note: "License required. Prohibited in some residential districts. 90-day annual cap for some types.",
  },
  "Savannah, GA": {
    label: "Savannah, GA — Short-Term Vacation Rental",
    url: "https://www.savannahga.gov/2747/Short-Term-Vacation-Rentals",
    note: "Certificate required. Zoning restrictions apply. Annual renewal and inspections.",
  },
  "San Diego, CA": {
    label: "San Diego, CA — Short-Term Residential Occupancy",
    url: "https://www.sandiego.gov/treasurer/short-term-residential-occupancy",
    note: "Home-sharing and whole-home tiers. TOT registration and license required.",
  },
  "Los Angeles, CA": {
    label: "Los Angeles, CA — Home-Sharing Ordinance",
    url: "https://planning.lacity.gov/plans-policies/home-sharing",
    note: "Primary residence only, 120-day annual cap. Registration required.",
  },
  "San Francisco, CA": {
    label: "San Francisco, CA — Short-Term Rental Registry",
    url: "https://shorttermrentals.sfgov.org/",
    note: "Primary residence only, 90-day cap for unhosted stays. Business registration required.",
  },
  "Miami, FL": {
    label: "Miami, FL — Short-Term Rental Information",
    url: "https://www.miamigov.com/My-Government/Departments/Department-of-Community-and-Economic-Development/Short-Term-Rentals",
    note: "Certificate of use required. Subject to resort tax.",
  },
  "Miami Beach, FL": {
    label: "Miami Beach, FL — Short-Term Rental Regulations",
    url: "https://www.miamibeachfl.gov/residents/short-term-rentals/",
    note: "Only allowed in certain zoning districts. Business tax receipt and resort tax required.",
  },
  "New York, NY": {
    label: "New York, NY — Short-Term Rental Registration (Local Law 18)",
    url: "https://www.nyc.gov/site/specialenforcement/registration-law/registration.page",
    note: "Registration required. Host must be present. Max 2 guests. 30-day minimum if host absent.",
  },
  "Chicago, IL": {
    label: "Chicago, IL — Shared Housing Ordinance",
    url: "https://www.chicago.gov/city/en/depts/bacp/supp_info/sharedhousingordinance.html",
    note: "License required. 6+ unit buildings need HOA/condo board approval.",
  },
  "Seattle, WA": {
    label: "Seattle, WA — Short-Term Rental Operators License",
    url: "https://www.seattle.gov/business-regulations/short-term-rental-operators",
    note: "Operator license and platform license required. Primary residence preferred.",
  },
  "Boston, MA": {
    label: "Boston, MA — Short-Term Rental Regulations",
    url: "https://www.boston.gov/departments/inspectional-services/short-term-rentals",
    note: "Registration required. Owner-adjacent or owner-occupied units only.",
  },
  "Honolulu, HI": {
    label: "Honolulu, HI — Short-Term Rental Regulations",
    url: "https://www.honolulu.gov/str",
    note: "90-day minimum in most residential zones. Permits for hosted stays under 90 days.",
  },
  "Scottsdale, AZ": {
    label: "Scottsdale, AZ — Short-Term Rental Information",
    url: "https://www.scottsdaleaz.gov/codes/short-term-rentals",
    note: "License required per AZ state law. Noise and nuisance enforcement.",
  },
  "Phoenix, AZ": {
    label: "Phoenix, AZ — Short-Term Rental Information",
    url: "https://www.phoenix.gov/neighborhoods/short-term-vacation-rentals",
    note: "State-regulated with local enforcement. Transaction Privilege Tax required.",
  },
  "Asheville, NC": {
    label: "Asheville, NC — Short-Term Rental Permits",
    url: "https://www.ashevillenc.gov/department/development-services/short-term-rentals/",
    note: "Homestay or whole-dwelling permit required. Zoning restrictions in residential areas.",
  },
  "Charleston, SC": {
    label: "Charleston, SC — Short-Term Rental Program",
    url: "https://www.charleston-sc.gov/str",
    note: "License required. Only allowed on certain streets in the peninsula. Owner-occupancy required in some areas.",
  },
  "Washington, DC": {
    label: "Washington, DC — Short-Term Rental Regulations",
    url: "https://dcra.dc.gov/str",
    note: "Primary residence only. 90-day cap for unhosted stays. License required.",
  },
  "Philadelphia, PA": {
    label: "Philadelphia, PA — Short-Term Rental Regulations",
    url: "https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/rental-licenses/short-term-rental-license/",
    note: "License and zoning permit required. Limited to 180 unhosted nights per year.",
  },
};

const STATE_REGULATIONS: Record<string, StrRegulation> = {
  VT: {
    label: "Vermont — Short-Term Rental Guide",
    url: "https://accd.vermont.gov/tourism/resources/short-term-rentals",
    note: "No statewide STR registration. Rules vary by municipality. Meals & rooms tax (9%) applies.",
  },
  ME: {
    label: "Maine — Lodging Tax & Registration",
    url: "https://www.maine.gov/revenue/taxes/sales-use-service-provider-tax/lodging-tax",
    note: "9% lodging tax applies. No statewide STR ban, but many municipalities have local rules.",
  },
  CA: {
    label: "California — Short-Term Rental Overview",
    url: "https://www.hcd.ca.gov/policy-and-research/short-term-rentals",
    note: "No statewide STR law. Regulations vary significantly by city and county.",
  },
  FL: {
    label: "Florida — Vacation Rental Dwellings (DBPR)",
    url: "https://www.myfloridalicense.com/intentions2.asp?chession=&catid=5&divid=19",
    note: "State license required. Local regulations also apply. Tourist development tax collected.",
  },
  TX: {
    label: "Texas — Short-Term Rental Guide",
    url: "https://www.texasattorneygeneral.gov/consumer-protection/home-real-estate-and-travel/short-term-rentals",
    note: "No statewide registration. Hotel occupancy tax applies. Local rules vary.",
  },
  CO: {
    label: "Colorado — Short-Term Rental Resources",
    url: "https://cdola.colorado.gov/short-term-rentals",
    note: "No statewide licensing. Local licensing and taxes vary. State lodging tax of 4% applies.",
  },
  TN: {
    label: "Tennessee — Short-Term Rental Property Info",
    url: "https://comptroller.tn.gov/office-functions/pa/short-term-rental-property.html",
    note: "State law preempts some local bans but allows local registration. Occupancy tax applies.",
  },
  NY: {
    label: "New York — Multiple Dwelling Law & STRs",
    url: "https://www.nyc.gov/site/specialenforcement/registration-law/registration.page",
    note: "NYC has strict rules (Local Law 18). Upstate rules vary by municipality.",
  },
  HI: {
    label: "Hawaii — Transient Accommodations Tax",
    url: "https://tax.hawaii.gov/geninfo/countysurcharge/",
    note: "State TAT of 10.25% plus county surcharges. Strict zoning in many areas.",
  },
  AZ: {
    label: "Arizona — Short-Term Rental Regulation (SB 1168)",
    url: "https://www.azleg.gov/legtext/55leg/1R/bills/SB1168P.htm",
    note: "Cities cannot ban STRs but can require licensing. Transaction Privilege Tax applies.",
  },
  NC: {
    label: "North Carolina — Short-Term Rental Info",
    url: "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/accommodations",
    note: "State occupancy tax applies. Local rules vary significantly by municipality.",
  },
  SC: {
    label: "South Carolina — Accommodations Tax",
    url: "https://dor.sc.gov/tax/accommodations-tax",
    note: "7% accommodations tax plus any local taxes. Registration required at state level.",
  },
  MA: {
    label: "Massachusetts — Short-Term Rental Law",
    url: "https://www.mass.gov/info-details/short-term-rentals-in-massachusetts",
    note: "State registration, community impact fee, and room excise tax (5.7%) apply.",
  },
  GA: {
    label: "Georgia — Hotel-Motel Tax & STRs",
    url: "https://dor.georgia.gov/hotel-motel-tax",
    note: "State and local hotel-motel taxes apply. No statewide STR registration.",
  },
  PA: {
    label: "Pennsylvania — Hotel Occupancy Tax",
    url: "https://www.revenue.pa.gov/TaxTypes/hotel-occupancy-tax/Pages/default.aspx",
    note: "6% state hotel occupancy tax applies to STRs. Philadelphia has its own STR license.",
  },
  WA: {
    label: "Washington — Short-Term Rental Platforms (SB 5252)",
    url: "https://dor.wa.gov/education/industry-guides/lodging-industry/short-term-rental-platforms",
    note: "State and local lodging taxes apply. Regulations vary by city and county.",
  },
  LA: {
    label: "Louisiana — Short-Term Rental Tax Info",
    url: "https://revenue.louisiana.gov/IndividualIncomeTax/ShortTermRental",
    note: "State and parish occupancy taxes apply. New Orleans has its own strict STR rules.",
  },
  IL: {
    label: "Illinois — Hotel Operators' Occupation Tax",
    url: "https://tax.illinois.gov/research/taxinformation/sales/hotel.html",
    note: "6% state tax on room rentals. Chicago has its own shared housing ordinance.",
  },
  DC: {
    label: "Washington, DC — Short-Term Rental Regulations",
    url: "https://dcra.dc.gov/str",
    note: "Primary residence only. 90-day cap for unhosted stays. License required.",
  },
};

export function getStrRegulation(city: string, state: string): StrRegulation | null {
  const cityKey = `${city}, ${state}`;
  if (CITY_REGULATIONS[cityKey]) return CITY_REGULATIONS[cityKey];

  const cityLower = city.toLowerCase();
  for (const [key, reg] of Object.entries(CITY_REGULATIONS)) {
    if (key.toLowerCase() === `${cityLower}, ${state.toLowerCase()}`) return reg;
  }

  const stateUpper = state.toUpperCase();
  if (STATE_REGULATIONS[stateUpper]) return STATE_REGULATIONS[stateUpper];

  return null;
}
