/**
 * MoveiHub Legal License Formatter & Non-Commercial Compliance Guard.
 */

const LICENSE_METADATA = {
  public_domain: {
    code: "PD",
    en: "Public Domain · Restored Master",
    id: "Domain Publik · Master Restorasi",
    commercialAllowed: true,
    requiresAttribution: false,
  },
  cc_zero: {
    code: "CC0",
    en: "Creative Commons CC0 · Open Cinema",
    id: "Creative Commons CC0 · Sinema Terbuka",
    commercialAllowed: true,
    requiresAttribution: false,
  },
  cc_by: {
    code: "CC BY",
    en: "Creative Commons Attribution · Free Legal Stream",
    id: "Creative Commons Atribusi · Stream Legal Gratis",
    commercialAllowed: true,
    requiresAttribution: true,
  },
  cc_by_sa: {
    code: "CC BY-SA",
    en: "Creative Commons ShareAlike · Open Studio",
    id: "Creative Commons BerbagiSerupa · Studio Terbuka",
    commercialAllowed: true,
    requiresAttribution: true,
  },
  cc_by_nc_sa: {
    code: "CC BY-NC-SA",
    en: "Creative Commons Non-Commercial · Strictly Free",
    id: "Creative Commons Non-Komersial · Khusus Gratis",
    commercialAllowed: false,
    requiresAttribution: true,
  },
  studio_free: {
    code: "OFFICIAL",
    en: "Official Studio Release · Free Legal Screening",
    id: "Rilis Resmi Studio · Penayangan Legal Gratis",
    commercialAllowed: false,
    requiresAttribution: true,
  },
};

/**
 * Return localized badge copy and governance rules for a license type.
 * @param {string} licenseType
 * @param {'en' | 'id'} [locale]
 */
export function describeLicense(licenseType, locale = "en") {
  const key = String(licenseType || "").toLowerCase();
  const meta = LICENSE_METADATA[key] || {
    code: "VERIFIED",
    en: "Verified Legal Distribution",
    id: "Distribusi Legal Terverifikasi",
    commercialAllowed: false,
    requiresAttribution: true,
  };
  return {
    code: meta.code,
    label: locale === "id" ? meta.id : meta.en,
    commercialAllowed: meta.commercialAllowed,
    requiresAttribution: meta.requiresAttribution,
  };
}

/**
 * Validate whether a film's access tier respects Creative Commons Non-Commercial rules.
 * @param {{ licenseType?: string; accessTier?: string; isCommercialAllowed?: boolean }} film
 */
export function validateCommercialCompliance(film) {
  const lic = String(film?.licenseType || "").toLowerCase();
  const tier = String(film?.accessTier || "FREE").toUpperCase();
  if (lic === "cc_by_nc_sa" && (tier !== "FREE" || film?.isCommercialAllowed === true)) {
    return {
      compliant: false,
      reason: "CC BY-NC-SA works must remain FREE with isCommercialAllowed=false.",
    };
  }
  return { compliant: true, reason: null };
}
