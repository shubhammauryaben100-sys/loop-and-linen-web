import { Check, ChevronDown, Gift, Plus } from 'lucide-react';
import { useState } from 'react';
import { PRODUCTS, YARN_PALETTE } from '../data/catalog';
import type { YarnSwatch } from '../types/shop';
import {
  calculateBundlePricing,
  formatPrice,
  MAX_GIFT_NOTE_LENGTH,
} from '../utils/shopLogic';

interface BundleBuilderSectionProps {
  onAddBundle: (params: {
    name: string;
    sizeSummary: string;
    colorName: string;
    colorHex: string;
    image: string;
    bundlePrice: number;
    discount: number;
    bundleItems: string[];
    giftNote: string;
  }) => void;
}

export function BundleBuilderSection({ onAddBundle }: BundleBuilderSectionProps) {
  const laptopProduct = PRODUCTS.find((p) => p.category === 'laptop') || PRODUCTS[0];
  const earphoneProduct = PRODUCTS.find((p) => p.category === 'earphone') || PRODUCTS[1];
  const hairOptions = PRODUCTS.filter((p) => p.category === 'hairclip');

  const [laptopSizeIdx, setLaptopSizeIdx] = useState(0);
  const [earphoneSizeIdx, setEarphoneSizeIdx] = useState(0);
  const [hairProductId, setHairProductId] = useState(hairOptions[0]?.id || PRODUCTS[2].id);

  const [syncColors, setSyncColors] = useState(true);
  const [sharedSwatchId, setSharedSwatchId] = useState(YARN_PALETTE[1].id); // Soft Peach default
  const [laptopSwatchId, setLaptopSwatchId] = useState(YARN_PALETTE[3].id);
  const [earphoneSwatchId, setEarphoneSwatchId] = useState(YARN_PALETTE[1].id);
  const [hairSwatchId, setHairSwatchId] = useState(YARN_PALETTE[0].id);

  const [giftNote, setGiftNote] = useState('');

  const hairProduct = hairOptions.find((p) => p.id === hairProductId) || hairOptions[0];
  const laptopOption = laptopProduct.sizeOptions[laptopSizeIdx] || laptopProduct.sizeOptions[0];
  const earphoneOption = earphoneProduct.sizeOptions[earphoneSizeIdx] || earphoneProduct.sizeOptions[0];

  const getSwatch = (id: string): YarnSwatch =>
    YARN_PALETTE.find((s) => s.id === id) || YARN_PALETTE[0];

  const lSwatch = syncColors ? getSwatch(sharedSwatchId) : getSwatch(laptopSwatchId);
  const eSwatch = syncColors ? getSwatch(sharedSwatchId) : getSwatch(earphoneSwatchId);
  const hSwatch = syncColors ? getSwatch(sharedSwatchId) : getSwatch(hairSwatchId);

  const laptopPrice = laptopProduct.price + laptopOption.priceDelta;
  const earphonePrice = earphoneProduct.price + earphoneOption.priceDelta;
  const hairPrice = hairProduct.price;

  const pricing = calculateBundlePricing([laptopPrice, earphonePrice, hairPrice]);

  const handleAdd = () => {
    const colorSummary = syncColors
      ? lSwatch.name
      : `${lSwatch.name} / ${eSwatch.name} / ${hSwatch.name}`;
    onAddBundle({
      name: 'Custom Matching Tech Set',
      sizeSummary: `${laptopOption.label} + ${earphoneOption.label} + ${hairProduct.name}`,
      colorName: colorSummary.slice(0, 40),
      colorHex: lSwatch.hex,
      image: laptopProduct.image,
      bundlePrice: pricing.bundleTotal,
      discount: pricing.discount,
      bundleItems: [
        `${laptopProduct.name} (${laptopOption.label}, ${lSwatch.name})`,
        `${earphoneProduct.name} (${earphoneOption.label}, ${eSwatch.name})`,
        `${hairProduct.name} (${hSwatch.name})`,
      ],
      giftNote: giftNote.trim().slice(0, MAX_GIFT_NOTE_LENGTH),
    });
    setGiftNote('');
  };

  return (
    <section id="bundles" className="py-20 sm:py-24 bg-[#FFF3E4] border-y border-[#E8D5C0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium text-[#876A56] mb-2">
            Bundle composer <span aria-hidden="true" className="mx-1.5">·</span> Automatic 15% savings
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#3B281E]">
            Build your matching tech set
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E4F3A] leading-relaxed">
            Pair a laptop sleeve, wireless earphone case, and hair accessory in one coordinated colorway or mix and match shades.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Live stacked collage preview */}
          <div className="lg:col-span-5 bg-[#FFF9F0] rounded-3xl border border-[#E8D5C0] p-6 space-y-5">
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Laptop', img: laptopProduct.image, swatch: lSwatch },
                { label: 'Earbuds', img: earphoneProduct.image, swatch: eSwatch },
                { label: 'Hair Piece', img: hairProduct.image, swatch: hSwatch },
              ].map((slot) => (
                <div key={slot.label} className="space-y-1.5">
                  <div
                    className="relative aspect-square rounded-2xl overflow-hidden border border-[#E8D5C0] transition-colors duration-300"
                    style={{ backgroundColor: slot.swatch.accentHex }}
                  >
                    <img
                      src={slot.img}
                      alt={slot.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 mix-blend-multiply pointer-events-none transition-all duration-300"
                      style={{
                        backgroundColor: slot.swatch.tintHex,
                        opacity: slot.swatch.tintOpacity,
                      }}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-[#3B281E] truncate">{slot.label}</p>
                  <p className="text-[11px] text-[#876A56] truncate">{slot.swatch.name}</p>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E8D5C0] pt-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E4F3A]">
                <span>3 pieces separately</span>
                <span className="tabular-nums line-through">{formatPrice(pricing.rawSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6E8F6B] font-medium">
                <span>15% matching set discount</span>
                <span className="tabular-nums">−{formatPrice(pricing.discount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E8D5C0] text-base font-semibold text-[#3B281E]">
                <span>Bundle price</span>
                <span className="tabular-nums font-display text-xl">{formatPrice(pricing.bundleTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] transition-colors cursor-pointer min-h-[46px]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Bundle to Bag · {formatPrice(pricing.bundleTotal)}</span>
            </button>
          </div>

          {/* Right: 4-step composer controls */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8D5C0] p-6 sm:p-8 space-y-6">
            {/* Steps 1 & 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="bundle-laptop-size" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                  1. Laptop sleeve model
                </label>
                <div className="relative">
                  <select
                    id="bundle-laptop-size"
                    value={laptopSizeIdx}
                    onChange={(e) => setLaptopSizeIdx(Number(e.target.value))}
                    className="w-full appearance-none pl-3.5 pr-10 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:outline-none cursor-pointer"
                  >
                    {laptopProduct.sizeOptions.map((opt, idx) => (
                      <option key={opt.id} value={idx}>
                        {opt.label} ({formatPrice(laptopProduct.price + opt.priceDelta)})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#876A56] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </div>
              </div>

              <div>
                <label htmlFor="bundle-earphone-size" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                  2. Earphone case model
                </label>
                <div className="relative">
                  <select
                    id="bundle-earphone-size"
                    value={earphoneSizeIdx}
                    onChange={(e) => setEarphoneSizeIdx(Number(e.target.value))}
                    className="w-full appearance-none pl-3.5 pr-10 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:outline-none cursor-pointer"
                  >
                    {earphoneProduct.sizeOptions.map((opt, idx) => (
                      <option key={opt.id} value={idx}>
                        {opt.label} ({formatPrice(earphoneProduct.price + opt.priceDelta)})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#876A56] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div>
              <p className="text-xs font-medium text-[#3B281E] mb-2">3. Choose hair clip or scrunchie set</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {hairOptions.map((item) => {
                  const selected = item.id === hairProductId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setHairProductId(item.id)}
                      aria-pressed={selected}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#FCECD8] border-[#C97450]'
                          : 'bg-[#FFF9F0] border-[#E8D5C0] hover:bg-[#FFF3E4]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#3B281E] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#6E4F3A] tabular-nums">{formatPrice(item.price)}</p>
                      </div>
                      {selected && <Check className="w-4 h-4 text-[#C97450] shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Colorway sync or mix & match */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#3B281E]">4. Yarn colorways</p>
                <button
                  type="button"
                  onClick={() => setSyncColors((v) => !v)}
                  className="text-xs font-semibold text-[#C97450] hover:text-[#3B281E] transition-colors cursor-pointer"
                >
                  {syncColors ? 'Switch to mix & match' : 'Sync one shade across all 3'}
                </button>
              </div>

              {syncColors ? (
                <div className="flex flex-wrap gap-2">
                  {YARN_PALETTE.map((swatch) => {
                    const selected = swatch.id === sharedSwatchId;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setSharedSwatchId(swatch.id)}
                        aria-pressed={selected}
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#FCECD8] border-[#3B281E] text-[#3B281E] font-medium'
                            : 'bg-[#FFF9F0] border-[#E8D5C0] text-[#6E4F3A]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span>{swatch.name}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'Laptop shade', value: laptopSwatchId, setter: setLaptopSwatchId },
                    { label: 'Earbuds shade', value: earphoneSwatchId, setter: setEarphoneSwatchId },
                    { label: 'Hair shade', value: hairSwatchId, setter: setHairSwatchId },
                  ].map((picker) => (
                    <div key={picker.label}>
                      <label className="block text-[11px] text-[#876A56] mb-1">{picker.label}</label>
                      <div className="relative">
                        <select
                          value={picker.value}
                          onChange={(e) => picker.setter(e.target.value)}
                          className="w-full appearance-none pl-3 pr-8 py-2 text-xs bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:outline-none cursor-pointer"
                        >
                          {YARN_PALETTE.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#876A56] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Optional gift box note */}
            <div>
              <label htmlFor="bundle-gift-note" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B281E] mb-1.5">
                <Gift className="w-3.5 h-3.5 text-[#C97450]" aria-hidden="true" />
                <span>Optional handwritten gift box note</span>
              </label>
              <input
                id="bundle-gift-note"
                type="text"
                maxLength={MAX_GIFT_NOTE_LENGTH}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="e.g., Happy Birthday, Rhea — made with love!"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:border-[#C97450] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
