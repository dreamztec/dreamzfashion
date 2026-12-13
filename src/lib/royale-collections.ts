/**
 * Public, proposed DREAMZ Royale commission packages. These are catalogue
 * starting scopes, NOT automatic checkout prices or guarantees of hide yield.
 * The accepted contract / bill of materials is the source of truth.
 */
export const ROYALE_PLANNING_FX_NGN = 1500;
export const ROYALE_DEPOSIT_SHARE = 0.7;

export const ROYALE_TIERS = [
  {
    id: "origin",
    index: "01",
    name: "ORIGIN",
    title: "The Many Colours Collection",
    priceUsd: 1500,
    description: "Six coordinated signature products from the DREAMZ Origin collection, offered together at one price.",
    recipients: "One primary wearer, with accessories that can be gifted",
    delivery: "21–30 days",
    hide: "Indicative cutting allowance: 10–12 sq ft from a traceable cowhide lot, or around 2–3 goatskins.",
    hideDetails: "Shared leather lot is standard; ownership of a whole hide or live animal is not included.",
    inclusions: [
      "One pair of Boot of Many Colours and one pair of Slide of Many Colours.",
      "One Belt of Many Colours and one Bracelet of Many Colours.",
      "One Purse of Many Colours (men’s wristlet) and one Wallet of Many Colours.",
      "Approved cow or goat leather, coordinated colours and initials.",
      "Existing shoe lasts, standard size adjustments and finished sole selected for the design.",
      "Design sign-off, standard presentation and care guidance.",
    ],
    limitations: "No jacket, trousers, full-size tote, personal bespoke lasts, exotic leather or overseas fitting included.",
    upgrade: "Upgrade to Atelier for a full-size tote and a broader coordinated collection.",
  },
  {
    id: "atelier",
    index: "02",
    name: "ATELIER",
    title: "The Complete Accessories Set",
    priceUsd: 5000,
    description: "More pieces, more personal design time and a dedicated material plan.",
    recipients: "One to two recipients, depending on agreed sizes and product split",
    delivery: "30–60 days",
    hide: "Indicative reservation: one full finished cowhide, or around 7–10 goatskins; larger patterns may require more.",
    hideDetails: "An identified finished hide/lot is reserved where available; a complete hide does not guarantee a fixed number of finished items.",
    inclusions: [
      "One pair of statement boots, one pair of mules and one pair of slides.",
      "One medium tote, one mini purse, two bracelets and one cardholder.",
      "Coordinated colour design and an agreed leather cutting plan.",
      "Guided fit assessment and adjustments using proven last and sole designs.",
      "Selected personalisation, care kit and documented material lot.",
    ],
    limitations: "Leather jacket/trousers are not included in this standard bundle. A garment-led substitution requires a revised item list, hide allocation and quote.",
    upgrade: "Upgrade to Royale for a bespoke outfit, personal lasts and more individual service.",
  },
  {
    id: "royale",
    index: "03",
    name: "SIGNATURE ROYALE",
    title: "The One-of-One Commission",
    priceUsd: 25000,
    description: "A bespoke leather story built around the individual, with a meaningful gift for someone else.",
    recipients: "One principal wearer and one approved loved-one gift recipient",
    delivery: "60–120 days",
    hide: "Preliminary plan: 3–4 finished cowhides or approximately 25–35 goatskins, subject to garment sizing and pattern yield.",
    hideDetails: "Reserved traceable hide lots; specialty/exotic options require legal sourcing, approval and sometimes a separate material surcharge.",
    inclusions: [
      "For the main wearer: one leather jacket, leather trousers and statement boot pair.",
      "One casual pair (slides or mules), one tote, one mini purse and one bracelet.",
      "For one loved one: an additional agreed footwear pair and small accessory.",
      "Individual left/right shoe lasts for the main wearer, a trial fitting and approved fit corrections.",
      "Private designer consultation, documented sourcing, artisan story film and secure authenticity record where technically available.",
      "One approved fitting visit or service credit, capped at $2,500 and confirmed in the written quote.",
    ],
    limitations: "Not unlimited travel, unlimited revisions or any animal of choice. New exotic-species permits, unusual hides, distant travel and import taxes may alter the final quote or timeline.",
    upgrade: "Upgrade to Family Legacy for four individually fitted family collections and a coordinated family fitting programme.",
  },
  {
    id: "legacy",
    index: "04",
    name: "FAMILY LEGACY",
    title: "Four Lives. One Heritage.",
    priceUsd: 100000,
    description: "A private family commission built around four distinctive stories.",
    recipients: "Four individuals, each with their own approved fit and design",
    delivery: "120–180 days",
    hide: "Preliminary plan: 10–12 finished cowhides or approximately 80–100 goatskins; exact quantities depend on four sets of measurements.",
    hideDetails: "Separate, documented leather lots where required; more family members or rare exotic skins need a tailored quote.",
    inclusions: [
      "Four individual collections: each includes a jacket, trousers, statement boot pair, casual slide/mule pair, tote, mini purse and bracelet.",
      "Four personal pairs of shoe lasts and individual measurement/fitting plans.",
      "Family colour stories, private design consultations and coordinated production.",
      "One approved multi-person fitting event with up to $8,000 combined service/travel credit.",
      "Four authenticated product records, family artisan documentary and agreed aftercare.",
    ],
    limitations: "Four people only at the published starting scope. No promise of unlimited international visits, a fixed number of garments from one animal, or guaranteed delivery within 30 days.",
    upgrade: "Additional relatives, countries, rare materials or extra outfits are individually quoted.",
  },
] as const;

export type RoyaleTierId = (typeof ROYALE_TIERS)[number]["id"];
export const ROYALE_TIER_IDS = ROYALE_TIERS.map((tier) => tier.id);

export function getRoyaleTier(id: string | undefined | null) {
  return ROYALE_TIERS.find((tier) => tier.id === id);
}

export function formatRoyaleUsd(amount: number): string {
  return "$" + new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
}

export function formatRoyaleNgnIllustration(amountUsd: number): string {
  return "₦" + new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 }).format(amountUsd * ROYALE_PLANNING_FX_NGN);
}
