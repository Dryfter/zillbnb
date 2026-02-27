const PM_FEE_RATE = 0.15;
const MONTHLY_CLEANING = 350;
const MONTHLY_WIFI = 85;
const MONTHLY_UTILITIES = 600;
const MONTHLY_LAWN = 350;
const PROPERTY_TAX_RATE = 0.0183;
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

  const totalVariable = pmFees + cleaning;
  const totalFixed = wifi + utilities + lawn + taxes;
  const noiPre = property.noiPreFinancing ?? (revenue - totalVariable - totalFixed);

  const loanAmount = Math.round(price * LTV_RATIO);
  const monthlyRate = MORTGAGE_RATE / 100 / 12;
  const n = 360;
  const monthlyPayment = loanAmount > 0 && monthlyRate > 0
    ? loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1)
    : 0;
  const mortgage = property.annualMortgage ?? Math.round(monthlyPayment * 12);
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
    totalVariable,
    totalFixed,
    noiPre,
    loanAmount,
    mortgage,
    down,
    mortgageRate: mortgageRateDisplay,
    noiPost,
    coc,
  };
}
