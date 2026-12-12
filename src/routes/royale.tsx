import { useDisplayPrices } from "@/components/CurrencySelector";
import { Link, createFileRoute } from "@tanstack/react-router";
import { getCatalog, getSiteSettings } from "@/server/catalog.functions";
import { ProductGrid } from "@/components/ProductCard";
import { WhatsAppCTAButton } from "@/components/whatsapp";
import { BRAND, SITE_URL } from "@/lib/config";
import { CONTACT } from "@/lib/contact";
import {
  ROYALE_TIERS,
  ROYALE_PLANNING_FX_NGN,
  formatRoyaleUsd,
} from "@/lib/royale-collections";

export const Route = createFileRoute("/royale")({
  loader: async () => {
    const [settings, all] = await Promise.all([
      getSiteSettings().catch(() => ({} as Record<string, unknown>)),
      getCatalog({ data: { limit: 200 } }).catch(() => [] as Awaited<ReturnType<typeof getCatalog>>),
    ]);
    return { settings, showcase: all.filter((p) => p.productLine === "royale").slice(0, 3) };
  },
  head: () => ({
    meta: [
      { title: `DREAMZ Royale — Four Private Leather Collections from $1,500 to $100,000 — ${BRAND.name}` },
      { name: "description", content: "Compare the four DREAMZ Royale collections, inclusions, leather options, fitting, 70% commission deposit, production timelines and private design process. Request a verified quote before paying." },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/royale` }],
  }),
  headers: () => ({ "Netlify-CDN-Cache-Control": "public, durable, max-age=300, stale-while-revalidate=1800" }),
  staleTime: 60_000,
  component: RoyalePage,
});

const LEATHER_OPTIONS = [
  ["Cow", "Core collection · finished, traceable hide lots"],
  ["Goat", "Core collection · supple fine-grain panels"],
  ["Sheep", "On request · soft garment and lining uses"],
  ["Buffalo", "On request · textured, robust leather"],
  ["Camel", "Special order · available documented supply"],
  ["Deer", "Special order · available documented supply"],
  ["Ostrich", "Special order · origin and documents checked"],
  ["Crocodile", "Restricted enquiry · legal source and permits required"],
  ["Alligator", "Restricted enquiry · legal source and permits required"],
  ["Python", "Restricted enquiry · legal source and permits required"],
] as const;

const JOURNEY = [
  ["01", "Share your story", "Choose the collection, recipient count, products, preferred colours and inspiration."],
  ["02", "Approve a material plan", "We verify available hides, pattern yield, animal-origin documents and the skills required."],
  ["03", "Agree the commission", "Receive itemised inclusions, measurements, delivery window, fittings, changes, costs and a signed agreement."],
  ["04", "Pay 70% to start", "Only an approved commission receives an invoice. Customer funds are allocated to that specific job."],
  ["05", "Craft, fit and review", "Approved artisans make and inspect the pieces; you receive progress updates and agreed fitting checks."],
  ["06", "Approve and complete", "We share the final quality-control evidence, collect the last 30% and arrange insured delivery where quoted."],
] as const;

function RoyalePage() {
  const { usd: displayUsd } = useDisplayPrices();
  const { settings, showcase } = Route.useLoaderData() as {
    settings: Record<string, unknown>;
    showcase: Awaited<ReturnType<typeof getCatalog>>;
  };
  const whatsappNumber = (settings.whatsappNumber as string) || process.env.DFK_WHATSAPP_NUMBER || CONTACT.whatsappNumber;

  return (
    <div className="bg-ivory">
      <section className="relative isolate overflow-hidden bg-ink text-ivory">
        <img
          src="/img/hero-boot-of-many-colours.jpg"
          alt="DREAMZ Boot of Many Colours — design inspiration for the Royale private leather collections"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/20" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 py-28 sm:py-36 min-h-[66svh] flex flex-col justify-center">
          <p className="overline-label !text-gold-soft">DREAMZ FASHION · ROYALE PRIVATE COMMISSIONS</p>
          <h1 className="mt-5 max-w-4xl font-editorial text-5xl leading-[1.06] sm:text-7xl">
            One life. Many colours. Your leather story.
          </h1>
          <p className="mt-6 max-w-2xl text-ivory/85 leading-relaxed">
            Four levels of coordinated leather craftsmanship. Choose your approved hide, the people you want to
            share it with and the pieces you want to wear. Every collection begins with a real conversation
            and a written production plan, not an automatic charge.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#collections" className="btn-lux btn-lux-gold">Explore Four Collections</a>
            <Link to="/royale/request" className="btn-lux border border-ivory/60 text-ivory hover:border-ivory">Request a Private Quote</Link>
          </div>
          <p className="mt-5 text-xs text-ivory/70">Starting at $1,500 USD · 70% only after accepted quote · Standard and bespoke fitting options</p>
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-5 sm:px-8 py-20 lg:py-28 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="overline-label">The Royale collections</p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-3">Four prices. Four clear promises.</h2>
          <p className="mt-5 text-stone leading-relaxed">
            Every tier includes multiple genuine leather pieces. The quantity, fit, sourcing service
            and client experience differ. The packages below are proposed starting scopes
            subject to our final written quotation and material approval.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {ROYALE_TIERS.map((tier) => (
            <article key={tier.id} className="border border-ink/15 bg-white flex flex-col">
              <div className="bg-ink text-ivory px-6 sm:px-8 py-7">
                <p className="text-[0.66rem] uppercase tracking-btn text-gold-soft">Collection {tier.index} · {tier.name}</p>
                <h3 className="font-editorial text-3xl sm:text-4xl mt-2">{tier.title}</h3>
                <p className="mt-2 text-ivory/75 text-sm">{tier.description}</p>
                <p className="font-editorial text-4xl sm:text-5xl text-gold-soft mt-6">{formatRoyaleUsd(tier.priceUsd)}</p>
                <p className="mt-1 text-xs text-ivory/70">{displayUsd(tier.priceUsd)}*</p>
              </div>
              <div className="px-6 sm:px-8 pt-6 pb-8 flex flex-col gap-5 flex-1">
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1.5 bg-linen border border-ink/10">{tier.recipients}</span>
                  <span className="px-3 py-1.5 bg-linen border border-ink/10">Estimated {tier.delivery} after approved brief</span>
                </div>
                <div>
                  <p className="overline-label mb-3">Items and services in the proposed scope</p>
                  <ul className="space-y-2.5 text-sm text-ink leading-relaxed">
                    {tier.inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="text-gold mt-0.5" aria-hidden="true">✦</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-t border-ink/10 pt-5">
                  <p className="overline-label mb-2">Hide allocation / provenance</p>
                  <p className="text-sm text-ink leading-relaxed">{tier.hide}</p>
                  <p className="text-xs text-stone mt-2 leading-relaxed">{tier.hideDetails}</p>
                </div>
                <div className="bg-linen px-4 py-4">
                  <p className="overline-label mb-2">What is not automatically included</p>
                  <p className="text-sm text-stone leading-relaxed">{tier.limitations}</p>
                </div>
                <div className="mt-auto">
                  <div className="grid grid-cols-2 gap-3 border-y border-ink/10 py-4 mb-4">
                    <div>
                      <p className="text-xs text-stone">70% after contract</p>
                      <p className="font-editorial text-xl sm:text-2xl">{displayUsd(tier.priceUsd * .7)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-stone">30% before dispatch</p>
                      <p className="font-editorial text-xl sm:text-2xl">{displayUsd(tier.priceUsd * .3)}</p>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-stone mb-5">{tier.upgrade}</p>
                  <Link to="/royale/request" search={{ tier: tier.id }} className="btn-lux btn-lux-primary w-full text-center">
                    Request {tier.name} Consultation
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-4xl mx-auto text-xs leading-relaxed text-stone text-center">
          *Naira figures are illustrations using ₦{ROYALE_PLANNING_FX_NGN.toLocaleString("en-NG")} per US dollar,
          not a live exchange rate or a fixed Nigerian invoice. Other local estimates use ECB cross rates of 11 Dec 2026. The agreed FX reference, taxes,
          delivery, material availability and quote validity will be stated before acceptance.
          A commission enquiry does not reserve production capacity or collect payment.
        </p>
      </section>

      <section className="bg-linen py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="overline-label">Made from a documented origin</p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-3 max-w-3xl">Choose the leather, not an unverified promise.</h2>
          <p className="text-stone max-w-3xl mt-5 leading-relaxed">
            Choose from 10 animal-origin materials to enquire about. Cow and goat are our preferred
            launch leathers. Others are evaluated for suitability, legal provenance and real supplier
            availability. Selecting a species is a request, not confirmation we can obtain it.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-10">
            {LEATHER_OPTIONS.map(([name, detail]) => (
              <div key={name} className="bg-white border border-ink/10 px-4 py-5">
                <p className="font-editorial text-xl">{name}</p>
                <p className="text-xs text-stone mt-2 leading-relaxed">{detail}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 grid md:grid-cols-2 gap-6">
            <div className="border border-ink/15 bg-white p-6">
              <h3 className="font-editorial text-2xl">A leather lot is not a whole animal.</h3>
              <p className="text-sm text-stone leading-relaxed mt-3">
                Most commissions use certified finished leather sourced from identified hides or lots.
                A dedicated whole finished hide, or lawful whole cow/goat procurement, is a separately
                assessed arrangement. It is not included simply because a tier lists a cowhide equivalent.
              </p>
              <p className="text-sm text-stone leading-relaxed mt-3">
                Natural leather yield, defects, pattern layout and garment sizes determine the number of
                pieces. Unused material belongs to the party specified in the commission agreement.
              </p>
            </div>
            <div className="border border-ink/15 bg-white p-6">
              <h3 className="font-editorial text-2xl">Specialty skins require approval.</h3>
              <p className="text-sm text-stone leading-relaxed mt-3">
                Ostrich, crocodile, alligator and python are subject to lawful sourcing, animal-welfare
                checks, applicable permits and customs requirements. Restricted material can be declined.
                We never promise to source prohibited species or export products without necessary approval.
              </p>
              <p className="text-sm text-stone leading-relaxed mt-3">
                We prefer professionally tanned finished leather for reliable quality and speed.
                Fresh-hide sourcing or a custom tannery batch carries an independently confirmed timeline.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-8 py-20">
        <p className="overline-label">Fitting & construction</p>
        <h2 className="font-editorial text-4xl sm:text-5xl mt-3 max-w-4xl">Every sole deserves the right construction.</h2>
        <div className="grid sm:grid-cols-3 gap-5 mt-9">
          {[
            ["Origin / Atelier", "A quality-tested existing last and refined leather, rubber or leather-rubber sole. No fresh outsole mould is implied."],
            ["Signature Royale", "New individually fitted left/right lasts for the main wearer, trial fitting and agreed adjustments. Sole construction follows the approved pattern and maker's capability."],
            ["Family Legacy", "Individual measurement and last plans for four wearers with soles selected for each fit, intended use and construction specification."],
          ].map(([title, detail]) => (
            <div key={title} className="border-t-2 border-gold pt-6">
              <h3 className="font-editorial text-2xl">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-stone">{detail}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-stone leading-relaxed mt-8 max-w-4xl">
          Guided remote measurements are included. Optional in-person fit assessment (illustrative $150),
          advanced scanning (illustrative $350) and individual last-making for lower tiers (illustrative
          $1,200) are quoted only after technical availability is confirmed. Higher-tier included
          fitting services are not charged twice. No medical or orthotic outcome is guaranteed.
        </p>
      </section>

      <section className="bg-ink text-ivory py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="overline-label !text-gold-soft">From enquiry to handover</p>
          <h2 className="font-editorial text-4xl sm:text-5xl mt-3">A clear journey, not a blind deposit.</h2>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {JOURNEY.map(([n, title, description]) => (
              <div key={n} className="border-t border-gold-soft/60 pt-5">
                <p className="font-editorial text-3xl text-gold-soft">{n}</p>
                <h3 className="font-editorial text-xl mt-3">{title}</h3>
                <p className="text-sm text-ivory/75 leading-relaxed mt-2">{description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 border border-ivory/20 p-6 sm:p-8">
            <h3 className="font-editorial text-2xl">Important commissioning conditions</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ivory/80 list-disc pl-5">
              <li>All package descriptions are proposed starting scopes, not an offer of unlimited custom products or all animals at a fixed price.</li>
              <li>We confirm recipient measurements, final approved item list, bill of materials, fitting location, maker capacity and realistic delivery date in the signed quote.</li>
              <li>The 70% advance is only due after acceptance. The remaining 30% is due after the agreed quality review and before dispatch. Payments use a verified DREAMZ merchant channel.</li>
              <li>Additional travel, new exotic skins, specialist tannery work, permits, taxes, delivery destinations and design changes must be disclosed and accepted before work that incurs those costs.</li>
              <li>30-day express is available only where stocked finished leather, existing lasts, authorised makers and delivery route make it feasible. First-time bespoke or four-person commissions take longer.</li>
              <li>Changes, delays, cancellations, defects and refunds follow the written commission agreement and applicable consumer protections. <Link to="/returns" className="underline underline-offset-4 text-gold-soft">View returns and refunds.</Link></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 sm:px-8 py-20 grid md:grid-cols-2 gap-10">
        <div>
          <p className="overline-label">Meaning beyond the commission</p>
          <h2 className="font-editorial text-3xl sm:text-4xl mt-3">Wear your story. Help another dream.</h2>
          <p className="text-stone leading-relaxed mt-5">
            Our intended programme allocation is 1% of completed, non-refunded Royale sales to
            dream-support activities. This is a company-funded commitment, not an additional
            customer charge or a promise that a specific beneficiary receives a grant.
            We report allocations separately from actual disbursements.
          </p>
          <a href="https://mydreamnetwork.dreamz-gc.com/dream-fund" target="_blank" rel="noopener noreferrer" className="nav-link inline-block mt-5 text-sm underline">Learn about dream support</a>
        </div>
        <div className="border border-ink/15 p-7 sm:p-9">
          <p className="overline-label">Client assurance</p>
          <h3 className="font-editorial text-2xl mt-3">Rare by craft. Clear by design.</h3>
          <p className="text-sm leading-relaxed text-stone mt-4">
            Your consultation is free. No approval, reservation, production or material purchase
            occurs from an enquiry alone. Each commission is confirmed individually, and any
            limited release will only be numbered if an actual production limit has been set.
          </p>
          <p className="text-sm leading-relaxed text-stone mt-3">
            Contact <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> for
            documentation, fitting requests or payment questions.
          </p>
        </div>
      </section>

      {showcase.length > 0 && (
        <section className="bg-linen">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16">
            <p className="overline-label mb-3">DREAMZ product designs</p>
            <h2 className="font-editorial text-3xl mb-3">Leather pieces from our catalogue</h2>
            <p className="text-sm text-stone mb-8">Catalogue imagery is inspiration and does not imply that every published Royale collection has been produced or delivered.</p>
            <ProductGrid products={showcase}/>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-4xl px-5 sm:px-8 py-20 text-center">
        <p className="overline-label">Private client consultation</p>
        <h2 className="font-editorial text-4xl sm:text-5xl mt-3">Tell us whose story we should craft.</h2>
        <p className="mt-5 text-stone leading-relaxed max-w-2xl mx-auto">
          Share the selected package, preferred leather, the family members and products.
          DREAMZ will review your request before confirming availability, fit, costs and a production slot.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/royale/request" className="btn-lux btn-lux-primary">Request Your Collection</Link>
          <WhatsAppCTAButton message="Hello DREAMZ, I would like to discuss the four Royale private collections and confirm what is included before placing a 70% deposit." whatsappNumber={whatsappNumber} label="Speak to DREAMZ"/>
        </div>
      </section>
    </div>
  );
}
