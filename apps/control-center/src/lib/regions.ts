export type Region = {
    code: string;
    label: string;
    flag: string;
    domain: string;
    currencyCode: string;
};

const STATUS_LOCALE_BY_REGION: Record<string, string> = {
    de: "de",
    at: "de",
    fr: "fr",
    be: "fr",
    lu: "fr",
    it: "it",
    es: "es",
    nl: "nl",
    pl: "pl",
    pt: "pt",
    uk: "en",
    ie: "en",
    cz: "cs",
    sk: "sk",
    lt: "lt",
    se: "sv",
    dk: "da",
    ro: "ro",
    hu: "hu",
    hr: "hr",
    fi: "fi",
    si: "sl",
    gr: "el",
    us: "en",
};

export const REGIONS: Region[] = [
    { code: "de", label: "Allemagne", flag: "🇩🇪", domain: "vinted.de", currencyCode: "EUR" },
    { code: "fr", label: "France", flag: "🇫🇷", domain: "vinted.fr", currencyCode: "EUR" },
    { code: "it", label: "Italie", flag: "🇮🇹", domain: "vinted.it", currencyCode: "EUR" },
    { code: "es", label: "Espagne", flag: "🇪🇸", domain: "vinted.es", currencyCode: "EUR" },
    { code: "nl", label: "Pays-Bas", flag: "🇳🇱", domain: "vinted.nl", currencyCode: "EUR" },
    { code: "pl", label: "Pologne", flag: "🇵🇱", domain: "vinted.pl", currencyCode: "PLN" },
    { code: "pt", label: "Portugal", flag: "🇵🇹", domain: "vinted.pt", currencyCode: "EUR" },
    { code: "be", label: "Belgique", flag: "🇧🇪", domain: "vinted.be", currencyCode: "EUR" },
    { code: "at", label: "Autriche", flag: "🇦🇹", domain: "vinted.at", currencyCode: "EUR" },
    { code: "lu", label: "Luxembourg", flag: "🇱🇺", domain: "vinted.lu", currencyCode: "EUR" },
    { code: "uk", label: "Royaume-Uni", flag: "🇬🇧", domain: "vinted.co.uk", currencyCode: "GBP" },
    { code: "ie", label: "Irlande", flag: "🇮🇪", domain: "vinted.ie", currencyCode: "EUR" },
    { code: "cz", label: "République tchèque", flag: "🇨🇿", domain: "vinted.cz", currencyCode: "CZK" },
    { code: "sk", label: "Slovaquie", flag: "🇸🇰", domain: "vinted.sk", currencyCode: "EUR" },
    { code: "lt", label: "Lituanie", flag: "🇱🇹", domain: "vinted.lt", currencyCode: "EUR" },
    { code: "se", label: "Suède", flag: "🇸🇪", domain: "vinted.se", currencyCode: "SEK" },
    { code: "dk", label: "Danemark", flag: "🇩🇰", domain: "vinted.dk", currencyCode: "DKK" },
    { code: "ro", label: "Roumanie", flag: "🇷🇴", domain: "vinted.ro", currencyCode: "RON" },
    { code: "hu", label: "Hongrie", flag: "🇭🇺", domain: "vinted.hu", currencyCode: "HUF" },
    { code: "hr", label: "Croatie", flag: "🇭🇷", domain: "vinted.hr", currencyCode: "EUR" },
    { code: "fi", label: "Finlande", flag: "🇫🇮", domain: "vinted.fi", currencyCode: "EUR" },
    { code: "us", label: "États-Unis", flag: "🇺🇸", domain: "vinted.com", currencyCode: "USD" },
];

// Markets the Account page offers for linking a Vinted account. The other
// monitor regions have no localized account requests yet.
const ACCOUNT_LINK_REGION_CODES = new Set([
    "de",
    "fr",
    "it",
    "es",
    "nl",
    "pl",
    "pt",
    "be",
    "at",
    "lu",
    "uk",
    "ie",
    "us",
]);

export const ACCOUNT_LINK_REGIONS: Region[] = REGIONS.filter((region) =>
    ACCOUNT_LINK_REGION_CODES.has(region.code),
);

const TIMEZONE_BY_REGION: Record<string, string> = {
    de: "Europe/Berlin",
    fr: "Europe/Paris",
    it: "Europe/Rome",
    es: "Europe/Madrid",
    nl: "Europe/Amsterdam",
    pl: "Europe/Warsaw",
    pt: "Europe/Lisbon",
    be: "Europe/Brussels",
    at: "Europe/Vienna",
    lu: "Europe/Luxembourg",
    uk: "Europe/London",
    ie: "Europe/Dublin",
    cz: "Europe/Prague",
    sk: "Europe/Bratislava",
    lt: "Europe/Vilnius",
    se: "Europe/Stockholm",
    dk: "Europe/Copenhagen",
    ro: "Europe/Bucharest",
    hu: "Europe/Budapest",
    hr: "Europe/Zagreb",
    fi: "Europe/Helsinki",
    // The US spans several zones; Eastern Time is only the preselected option.
    us: "America/New_York",
};

const REGIONS_BY_CODE: Record<string, Region> = Object.create(null);
for (const region of REGIONS) {
    REGIONS_BY_CODE[region.code] = region;
}

export function getRegionLabel(code: string): string {
    const region = REGIONS_BY_CODE[code];
    if (!region) return code.toUpperCase();
    return `${region.flag} ${region.label}`;
}

export function getRegionDomain(code: string): string {
    return REGIONS_BY_CODE[code]?.domain ?? "vinted.de";
}

export function getRegionCurrencyCode(code: string): string {
    return REGIONS_BY_CODE[code]?.currencyCode ?? "EUR";
}

export function getRegionTimezone(code: string): string {
    return TIMEZONE_BY_REGION[code] ?? "Europe/Berlin";
}

export function getRegionFlag(code: string): string {
    return REGIONS_BY_CODE[code]?.flag ?? "🌐";
}

export function getRegionFlags(codesString: string): string[] {
    if (!codesString) return [];
    const codes = codesString.split(",").filter(Boolean);
    return codes.map(
        (code) => REGIONS_BY_CODE[code]?.flag || code.toUpperCase(),
    );
}

export function getStatusLocaleForRegion(
    code: string | null | undefined,
): string {
    if (!code) return "en";
    return STATUS_LOCALE_BY_REGION[code] ?? "en";
}

export function getStatusLocaleForRegionCodes(
    codesString: string | null | undefined,
    fallbackCode?: string | null,
): string {
    if (codesString) {
        const firstCode = codesString
            .split(",")
            .map((code) => code.trim())
            .find(Boolean);
        if (firstCode) {
            return getStatusLocaleForRegion(firstCode);
        }
    }

    return getStatusLocaleForRegion(fallbackCode);
}
