import { Link } from "@tanstack/react-router";
import { ORIGIN_ITEMS } from "@/lib/origin-collection";
export function OriginCollection({ price }: { price: string }) {
  return (
    <section aria-labelledby="origin-inclusions" className="mt-6 border border-ink/15 bg-white/60 p-4 sm:p-6">
      <p className="overline-label mb-2">DREAMZ ORIGINALS · THE ORIGIN COLLECTION</p>
      <h2 id="origin-inclusions" className="font-editorial text-3xl leading-tight">Six creations. One identity.</h2>
      <p className="mt-2 text-sm text-stone leading-relaxed">Your Boot of Many Colours comes with five matching leather essentials. All six are included in the collection price, not optional paid extras.</p>
      <p className="font-editorial text-2xl mt-4">{price}</p>
      <p className="text-xs uppercase tracking-btn text-gold mt-1">Complete six-piece presale collection</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
        {ORIGIN_ITEMS.map((item, index) => (
          <figure key={item.name} className="border border-ink/10 bg-white overflow-hidden">
            <img src={item.image} alt={item.name} loading="lazy" decoding="async" className="w-full aspect-[4/5] object-contain bg-[#a1d3e0]" />
            <figcaption className="p-2.5 sm:p-3">
              <p className="text-[0.62rem] uppercase tracking-btn text-gold">0{index + 1} · Included</p>
              <h3 className="font-editorial text-base leading-tight mt-1">{item.name}</h3>
              <p className="text-xs leading-relaxed text-stone mt-1">{item.detail}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-4 text-xs text-stone leading-relaxed">Accessory images are design previews. Confirm sizes, final specifications, production and delivery arrangements before paying. Shipping and applicable destination charges are confirmed separately. NFC connectivity is not a guaranteed inclusion.</p>
      <Link to="/royale/request" search={{ tier: "origin" }} className="btn-lux btn-lux-primary w-full mt-4 text-center">Request Origin Presale</Link>
    </section>
  );
}
