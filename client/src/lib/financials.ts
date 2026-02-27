const BASE_REVENUE = 28000;
const PER_BED_REVENUE = 17000;

const KNOWN_VACATION_CITIES: Record<string, number> = {
  "mendon": 1.25,
  "killington": 1.35,
  "ludlow": 1.20,
  "stowe": 1.30,
  "warren": 1.20,
  "waitsfield": 1.20,
  "woodstock": 1.15,
  "manchester": 1.10,
  "dover": 1.10,
  "wilmington": 1.10,
  "jamaica": 1.10,
  "winhall": 1.15,
  "lincoln": 1.10,
  "fayston": 1.15,
  "sherburne": 1.30,
  "bridgewater": 1.10,
  "plymouth": 1.10,
  "pittsfield": 1.15,
  "stockbridge": 1.10,
  "rochester": 1.05,
  "rutland town": 1.0,
  "rutland": 0.85,
  "castleton": 0.80,
  "fair haven": 0.75,
  "poultney": 0.75,
  "brandon": 0.80,
  "proctor": 0.80,
  "west rutland": 0.80,
  "clarendon": 0.85,
};

export function estimateRevenue(bedrooms: number, listingPrice: number, city?: string, lotSizeSqft?: number | null): number {
  const beds = Math.max(bedrooms, 0);
  let revenue = BASE_REVENUE;
  for (let i = 1; i <= beds; i++) {
    revenue += i <= 4 ? PER_BED_REVENUE : Math.round(PER_BED_REVENUE * 0.85);
  }

  const lotAcres = lotSizeSqft ? lotSizeSqft / 43560 : null;
  let lotMod = 1.0;
  if (lotAcres !== null && lotAcres > 0) {
    if (lotAcres < 0.25) lotMod = 0.85;
    else if (lotAcres < 0.5) lotMod = 0.95;
    else if (lotAcres <= 1.0) lotMod = 1.0;
    else if (lotAcres <= 5.0) lotMod = 1.05;
    else lotMod = 1.10;
  }

  const pricePerBed = listingPrice / Math.max(beds, 1);
  let qualMod = 1.0;
  if (pricePerBed < 50000) qualMod = 0.90;
  else if (pricePerBed < 100000) qualMod = 1.0;
  else if (pricePerBed < 200000) qualMod = 1.05;
  else qualMod = 1.10;

  let lowPriceMod = 1.0;
  if (listingPrice < 100000) lowPriceMod = 0.50;
  else if (listingPrice < 150000) lowPriceMod = 0.60;
  else if (listingPrice < 200000) lowPriceMod = 0.75;
  else if (listingPrice < 250000) lowPriceMod = 0.85;

  let vacMod = 1.0;
  if (city) {
    const key = city.toLowerCase().trim();
    if (key in KNOWN_VACATION_CITIES) {
      vacMod = KNOWN_VACATION_CITIES[key];
    }
  }

  return Math.round(revenue * lotMod * qualMod * lowPriceMod * vacMod);
}

export function quickCoc(bedrooms: number, listingPrice: number, city?: string, lotSizeSqft?: number | null): number {
  const revenue = estimateRevenue(bedrooms, listingPrice, city, lotSizeSqft);
  const fin = computeFinancials({
    listingPrice,
    estimatedAnnualRevenue: revenue,
    propertyMgmtFees: null,
    cleaningFees: null,
    wifiBill: null,
    utilitiesBill: null,
    lawnDriveway: null,
    propertyTaxes: null,
    noiPreFinancing: null,
    annualMortgage: null,
    downPayment: null,
    mortgageRate: null,
    noiPostFinancing: null,
  });
  return fin.coc;
}

const PM_FEE_RATE = 0.15;
const MONTHLY_CLEANING = 350;
const MONTHLY_WIFI = 85;
const MONTHLY_UTILITIES = 600;
const MONTHLY_LAWN = 350;
const PROPERTY_TAX_RATE = 0.0183;
const INSURANCE_RATE = 0.0035;
const MORTGAGE_RATE = 7.0;
const LTV_RATIO = 0.75;

interface PropertyFinancials {
  listingPrice: number | null | undefined;
  estimatedAnnualRevenue: number | null | undefined;
  propertyMgmtFees: number | null | undefined;
  cleaningFees: number | null | undefined;
  wifiBill: number | null | undefined;
  utilitiesBill: number | null | undefined;
  lawnDriveway: number | null | undefined;
  propertyTaxes: number | null | undefined;
  insuranceBill?: number | null | undefined;
  noiPreFinancing: number | null | undefined;
  annualMortgage: number | null | undefined;
  downPayment: number | null | undefined;
  mortgageRate: number | string | null | undefined;
  noiPostFinancing: number | null | undefined;
}

export function computeFinancials(property: PropertyFinancials) {
  const revenue = property.estimatedAnnualRevenue ?? 0;
  const price = property.listingPrice ?? 0;

  const pmFees = property.propertyMgmtFees ?? Math.round(revenue * PM_FEE_RATE);
  const cleaning = property.cleaningFees ?? MONTHLY_CLEANING * 12;
  const wifi = property.wifiBill ?? MONTHLY_WIFI * 12;
  const utilities = property.utilitiesBill ?? MONTHLY_UTILITIES * 12;
  const lawn = property.lawnDriveway ?? MONTHLY_LAWN * 12;
  const taxes = property.propertyTaxes ?? Math.round(price * PROPERTY_TAX_RATE);
  const insurance = (property.insuranceBill != null && property.insuranceBill > 0)
    ? property.insuranceBill
    : Math.round(price * INSURANCE_RATE);

  const totalVariable = pmFees + cleaning;
  const totalFixed = wifi + utilities + lawn + taxes + insurance;
  const noiPre = property.noiPreFinancing ?? (revenue - totalVariable - totalFixed);

  const loanAmount = Math.round(price * LTV_RATIO);
  const monthlyRate = MORTGAGE_RATE / 100 / 12;
  const n = 360;
  const monthlyPayment = loanAmount > 0 && monthlyRate > 0
    ? loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1)
    : 0;
  const mortgage = property.annualMortgage ?? Math.round(monthlyPayment * 12);
  const monthlyMortgage = Math.round(mortgage / 12);
  const down = property.downPayment ?? Math.round(price * (1 - LTV_RATIO));
  const mortgageRateDisplay = property.mortgageRate != null ? Number(property.mortgageRate) : MORTGAGE_RATE;
  const noiPost = property.noiPostFinancing ?? (noiPre - mortgage);
  const coc = down > 0 ? Number(((noiPost / down) * 100).toFixed(1)) : 0;

  return {
    pmFees,
    cleaning,
    wifi,
    utilities,
    lawn,
    taxes,
    insurance,
    totalVariable,
    totalFixed,
    noiPre,
    loanAmount,
    mortgage,
    monthlyMortgage,
    down,
    mortgageRate: mortgageRateDisplay,
    noiPost,
    coc,
  };
}
