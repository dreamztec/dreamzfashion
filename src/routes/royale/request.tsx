import { useDisplayPrices } from "@/components/CurrencySelector";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ROYALE_TIERS, getRoyaleTier, formatRoyaleNgnIllustration } from "@/lib/royale-collections";
import { submitRoyaleRequest } from "@/server/royale.functions";
import { WhatsAppCTAButton } from "@/components/whatsapp";
import { BRAND } from "@/lib/config";
import { precheckFile } from "@/lib/reference-upload";

export const Route = createFileRoute("/royale/request")({
  validateSearch: (search: Record<string, unknown>): { tier?: string } => ({
    tier: typeof search.tier === "string" && getRoyaleTier(search.tier) ? search.tier : undefined,
  }),
  head: () => ({
    meta: [
      { title: `Start a Royale Design — ${BRAND.name}` },
      { name: "description", content: "Begin a DREAMZ Royale commission — premium customisation around your vision." },
    ],
  }),
  component: RoyaleRequestForm,
});

const PRODUCT_TYPES = ["Footwear", "Bag", "Belt", "Wallet", "Complete Set", "Something Else"];
const MATERIALS = ["Full-grain leather", "Suede", "Exotic-textured leather", "Woven leather", "Metallic finish", "Advise me"];
const HARDWARE = ["Gold-tone", "Silver-tone", "Gunmetal", "Brass", "No hardware", "Advise me"];

function RoyaleRequestForm() {
  const { usd: displayUsd } = useDisplayPrices();
  const { tier: tierSearch } = Route.useSearch();
  const [selectedTierId, setSelectedTierId] = useState(tierSearch ?? "");
  const selectedTier = getRoyaleTier(selectedTierId);
  useEffect(() => setSelectedTierId(tierSearch ?? ""), [tierSearch]);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [noMax, setNoMax] = useState(false);
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  // Optional inspiration image, uploaded to the private design-references
  // store; the request carries only the random reference id.
  const [uploadedRef, setUploadedRef] = useState<{ refId: string; name: string; preview: string } | null>(null);
  const [refError, setRefError] = useState<string | null>(null);
  const [refUploading, setRefUploading] = useState(false);
  const refFileInput = useRef<HTMLInputElement>(null);

  async function onReferenceFile(file: File | undefined | null) {
    if (!file) return;
    setRefError(null);
    const problem = precheckFile(file);
    if (problem) {
      setRefError(problem);
      return;
    }
    setRefUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/design-references/upload", { method: "POST", body });
      const json = (await res.json().catch(() => ({}))) as { refId?: string; error?: string };
      if (!res.ok || !json.refId) {
        setRefError(json.error || "Upload failed — please try again.");
        return;
      }
      setUploadedRef({
        refId: json.refId,
        name: file.name,
        preview: URL.createObjectURL(file),
      });
    } catch {
      setRefError("Upload failed — check your connection and try again.");
    } finally {
      setRefUploading(false);
      if (refFileInput.current) refFileInput.current.value = "";
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const data = new FormData(e.currentTarget);
    // An uploaded inspiration image takes precedence over a pasted link.
    const referenceUrl =
      uploadedRef
        ? `/api/design-references/${uploadedRef.refId}`
        : String(data.get("referenceUrl") ?? "");
    const notes = [
      selectedTier ? `ROYALE PACKAGE: ${selectedTier.name} (${selectedTier.priceUsd} USD starting scope)` : "GENERAL PRIVATE COMMISSION",
      `REQUESTED ANIMAL: ${String(data.get("animalSource") ?? "Unspecified")}`,
      `HIDE ARRANGEMENT: ${String(data.get("hideArrangement") ?? "Unspecified")}`,
      `FOOTWEAR CHOICE: ${String(data.get("footwearChoice") ?? "Advise me")}`,
      `RECIPIENTS: ${String(data.get("recipients") ?? "1")}`,
      `CUSTOMER NOTES: ${String(data.get("inspirationNotes") ?? "").trim()}`,
    ].join("\n");
    try {
      const res = await submitRoyaleRequest({
        data: {
          name: String(data.get("name") ?? ""),
          phone: String(data.get("phone") ?? ""),
          email: String(data.get("email") ?? ""),
          productType: selectedTier ? `${selectedTier.name} collection` : String(data.get("productType") ?? ""),
          designDirection: String(data.get("designDirection") ?? ""),
          colors: String(data.get("colors") ?? ""),
          materials: `${String(data.get("animalSource") ?? "Advise me")} / ${String(data.get("materials") ?? "Advise me")}`.slice(0, 200),
          size: String(data.get("size") ?? ""),
          monogram: String(data.get("monogram") ?? ""),
          hardware: String(data.get("hardware") ?? ""),
          sole: String(data.get("sole") ?? ""),
          finishing: String(data.get("finishing") ?? ""),
          occasion: String(data.get("occasion") ?? ""),
          budgetMin: selectedTier || noMax || !budgetMin ? null : budgetMin,
          budgetMax: selectedTier || noMax ? null : budgetMax || null,
          deadline: String(data.get("deadline") ?? ""),
          referenceUrl,
          inspirationNotes: notes.slice(0, 800),
        },
      });
      setReference(res.requestNumber);
      setStatus("done");
      setWhatsappNumber(res.whatsappNumber);
      try {
        void fetch("/api/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: "royale_request_submitted", data: { reference: res.requestNumber } }),
          keepalive: true,
        });
      } catch {
        /* analytics never blocks submission */
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "done" && reference) {
    return (
      <div className="mx-auto max-w-2xl px-5 sm:px-8 pt-40 pb-24 text-center">
        <p className="overline-label mb-4">DREAMZ Royale</p>
        <h1 className="font-editorial text-4xl sm:text-5xl mb-6">Your request is with the atelier</h1>
        <div className="rule-gold mx-auto mb-8" />
        <p className="text-lg mb-2">Request reference</p>
        <p className="font-editorial text-3xl text-brand-red mb-8 tracking-wide">{reference}</p>
        <p className="text-stone leading-relaxed max-w-md mx-auto mb-10">
          Our client team reviews your material, design, fitting and delivery requirements before issuing a written quote. This enquiry is not an order and no payment has been taken.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <WhatsAppCTAButton
            message={`Hello DREAMZ, I submitted Royale Request ${reference} and would like to continue my consultation.`}
            whatsappNumber={whatsappNumber}
            label="Continue on WhatsApp"
          />
          <Link to="/" className="btn-lux btn-lux-outline">Return Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 pt-32 pb-24">
      <div className="text-center mb-12">
        <p className="overline-label mb-3">DREAMZ Royale</p>
        <h1 className="font-editorial text-4xl sm:text-5xl">Start a Design</h1>
        <p className="text-stone mt-4 max-w-xl mx-auto leading-relaxed">
          Choose a collection and tell us about your leather, colours and family. We will check feasibility, available materials and the final quote before requesting any deposit.
        </p>
        <div className="rule-gold mx-auto mt-6" />
      </div>

      {error && (
        <div className="mb-8 border border-brand-red/40 bg-brand-red/5 px-5 py-4 text-sm" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2 border border-gold/40 bg-gold/5 p-5 sm:p-7">
          <label htmlFor="r-package" className="input-lux-label">Collection package</label>
          <select id="r-package" className="input-lux" value={selectedTierId} onChange={(event) => setSelectedTierId(event.target.value)}>
            <option value="">General bespoke enquiry — request a custom quote</option>
            {ROYALE_TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>{tier.name} — {displayUsd(tier.priceUsd)}</option>
            ))}
          </select>
          {selectedTier && (
            <div className="mt-4">
              <p className="font-editorial text-2xl">{selectedTier.title} · {displayUsd(selectedTier.priceUsd)}</p>
              <p className="text-sm mt-2 text-stone">{selectedTier.recipients} · indicative {selectedTier.delivery} after written approval.</p>
              <p className="text-sm text-stone mt-1">70% advance: {displayUsd(selectedTier.priceUsd * .7)} · final 30%: {displayUsd(selectedTier.priceUsd * .3)}</p>
              <p className="text-xs text-stone mt-2">Naira illustration: {formatRoyaleNgnIllustration(selectedTier.priceUsd)} at a fixed example rate of ₦1,500/$, not a live FX quote. Local currency estimates use ECB cross rates of 11 Dec 2026. Final invoice and accepted scope govern.</p>
              <p className="text-xs text-stone mt-2">{selectedTier.limitations}</p>
            </div>
          )}
          <p className="text-xs text-stone mt-3">No payment is taken with this form. DREAMZ reviews the brief, confirms materials and production capacity, then offers a written agreement before invoicing 70%.</p>
        </div>
        <div>
          <label htmlFor="r-animal" className="input-lux-label">Preferred source animal *</label>
          <select id="r-animal" name="animalSource" required className="input-lux" defaultValue="Cow">
            {["Cow", "Goat", "Sheep", "Buffalo", "Camel", "Deer", "Ostrich (special order)", "Crocodile (legal clearance required)", "Alligator (legal clearance required)", "Python (legal clearance required)", "Advise me"].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="r-hide" className="input-lux-label">Hide sourcing arrangement *</label>
          <select id="r-hide" name="hideArrangement" required className="input-lux">
            <option value="Traceable leather from an existing finished hide lot">Leather from traceable finished hide lot</option>
            <option value="Request dedicated whole finished hide and ownership terms">Dedicated whole tanned hide (quote first)</option>
            <option value="Enquire about lawful whole-animal sourcing; quote before procurement">Whole cow/goat sourcing enquiry (special quote)</option>
          </select>
        </div>
        <div>
          <label htmlFor="r-footwear" className="input-lux-label">Footwear preference</label>
          <select id="r-footwear" name="footwearChoice" className="input-lux">
            {["Advise me", "One pair of Oxfords / loafers / mules", "Slides and mules", "Statement boots", "Boots and casual pair", "Family footwear collection"].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="r-recipients" className="input-lux-label">Number of people to receive pieces</label>
          <input id="r-recipients" name="recipients" type="number" min="1" max="30" defaultValue={selectedTier?.id === "legacy" ? 4 : selectedTier?.id === "royale" ? 2 : 1} key={selectedTierId} className="input-lux"/>
        </div>
        <p className="sm:col-span-2 text-xs leading-relaxed text-stone">
          All animal-origin options are subject to genuine provenance, lawful trade and destination checks. The number of pieces yielded by a hide depends on usable area, quality, sizes and pattern cutting; selecting one animal does not guarantee an unlimited quantity of products.
        </p>
        <div>
          <label htmlFor="r-name" className="input-lux-label">Full name *</label>
          <input id="r-name" name="name" required minLength={2} maxLength={120} className="input-lux" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="r-phone" className="input-lux-label">Phone (WhatsApp) *</label>
          <input id="r-phone" name="phone" required maxLength={20} className="input-lux" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-email" className="input-lux-label">Email (optional)</label>
          <input id="r-email" name="email" type="email" className="input-lux" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="r-type" className="input-lux-label">Product type *</label>
          <select id="r-type" name="productType" required className="input-lux">
            {PRODUCT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="r-size" className="input-lux-label">Size (if known)</label>
          <input id="r-size" name="size" maxLength={40} className="input-lux" placeholder="e.g. 43 / One size" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-direction" className="input-lux-label">Design direction</label>
          <textarea id="r-direction" name="designDirection" rows={2} maxLength={600} className="input-lux" placeholder="The feeling, the story, the references that inspire the piece" />
        </div>
        <div>
          <label htmlFor="r-colors" className="input-lux-label">Colours</label>
          <input id="r-colors" name="colors" maxLength={200} className="input-lux" placeholder="e.g. Oxblood and gold" />
        </div>
        <div>
          <label htmlFor="r-materials" className="input-lux-label">Materials</label>
          <select id="r-materials" name="materials" className="input-lux">
            <option value="">Advise me</option>
            {MATERIALS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="r-monogram" className="input-lux-label">Monogram / initials</label>
          <input id="r-monogram" name="monogram" maxLength={30} className="input-lux" placeholder="e.g. A.K." />
        </div>
        <div>
          <label htmlFor="r-hardware" className="input-lux-label">Hardware</label>
          <select id="r-hardware" name="hardware" className="input-lux">
            <option value="">Advise me</option>
            {HARDWARE.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="r-sole" className="input-lux-label">Sole</label>
          <input id="r-sole" name="sole" maxLength={80} className="input-lux" placeholder="e.g. Leather sole, rubber grip" />
        </div>
        <div>
          <label htmlFor="r-finishing" className="input-lux-label">Finishing</label>
          <input id="r-finishing" name="finishing" maxLength={120} className="input-lux" placeholder="e.g. Hand-burnished edges" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-occasion" className="input-lux-label">The occasion</label>
          <input id="r-occasion" name="occasion" maxLength={200} className="input-lux" placeholder="e.g. A wedding in December, an anniversary gift" />
        </div>
        {!selectedTier && (
          <>
            <div>
              <label htmlFor="r-budget-min" className="input-lux-label">Budget from (₦)</label>
              <input
                id="r-budget-min"
                inputMode="numeric"
                className="input-lux"
                value={budgetMin}
                onChange={(e) => setBudgetMin(e.target.value)}
                disabled={noMax}
                placeholder="No minimum"
              />
            </div>
            <div>
              <label htmlFor="r-budget-max" className="input-lux-label">Budget up to (₦)</label>
              <input
                id="r-budget-max"
                inputMode="numeric"
                className="input-lux"
                value={noMax ? "" : budgetMax}
                onChange={(e) => setBudgetMax(e.target.value)}
                disabled={noMax}
                placeholder="No maximum"
              />
              <label className="mt-2 flex items-center gap-2 text-xs uppercase tracking-btn cursor-pointer">
                <input type="checkbox" checked={noMax} onChange={(e) => setNoMax(e.target.checked)} />
                No maximum — the piece leads
              </label>
            </div>
    
          </>
        )}
        <div>
          <label htmlFor="r-deadline" className="input-lux-label">Required date</label>
          <input id="r-deadline" name="deadline" maxLength={60} className="input-lux" placeholder="e.g. Before Dec 20" />
        </div>
        <div>
          <label htmlFor="r-reference" className="input-lux-label">Inspiration link (optional)</label>
          <input id="r-reference" name="referenceUrl" type="url" maxLength={400} className="input-lux" placeholder="https://…" />
        </div>
        <div className="sm:col-span-2">
          <label className="input-lux-label" htmlFor="r-ref-upload">Inspiration image (optional)</label>
          {uploadedRef ? (
            <div className="flex items-center gap-3 border border-ink/15 px-4 py-3">
              <img src={uploadedRef.preview} alt="" className="h-14 w-14 object-cover bg-linen" />
              <p className="text-sm flex-1 truncate">{uploadedRef.name}</p>
              <button
                type="button"
                className="text-xs uppercase tracking-btn text-oxblood"
                onClick={() => setUploadedRef(null)}
              >
                Remove
              </button>
            </div>
          ) : (
            <label className="btn-lux btn-lux-outline !py-2.5 !px-5 cursor-pointer inline-flex" htmlFor="r-ref-upload">
              {refUploading ? "Uploading…" : "Upload a reference image"}
              <input
                id="r-ref-upload"
                ref={refFileInput}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
                className="hidden"
                onChange={(e) => void onReferenceFile(e.target.files?.[0])}
              />
            </label>
          )}
          {refError && (
            <p role="alert" className="mt-2 text-xs text-oxblood">{refError}</p>
          )}
          <p className="mt-1 text-xs text-stone">
            JPG, PNG, WebP or HEIC up to 5 MB — visible only to the DREAMZ atelier.
          </p>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="r-notes" className="input-lux-label">Special instructions</label>
          <textarea id="r-notes" name="inspirationNotes" rows={3} maxLength={400} className="input-lux" placeholder="Sizes for each recipient, preferred jacket, pants, tote, purse, colours, story or fitting needs" />
        </div>
        <div className="sm:col-span-2 flex flex-col sm:flex-row gap-4 items-center mt-4">
          <button type="submit" className="btn-lux btn-lux-primary w-full sm:w-auto" disabled={status === "sending"}>
            {status === "sending" ? "Submitting…" : "Submit Royale Request"}
          </button>
          <p className="text-xs text-stone">
            Personal quote review, not an immediate purchase. No production or payment obligation until approval.
          </p>
        </div>
      </form>
    </div>
  );
}
