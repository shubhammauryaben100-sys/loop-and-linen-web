import { useState } from 'react';
import { CARE_GUIDE_CARDS, YARN_PALETTE } from '../data/catalog';

export function CraftSection() {
  const [activeYarnId, setActiveYarnId] = useState(YARN_PALETTE[0].id);
  const activeYarn = YARN_PALETTE.find((y) => y.id === activeYarnId) || YARN_PALETTE[0];

  return (
    <section id="craft" className="py-20 sm:py-24 bg-[#FFF9F0] border-b border-[#E8D5C0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium text-[#876A56] mb-2">
            Artisan care guide <span aria-hidden="true" className="mx-1.5">·</span> Organic combed cotton
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#3B281E]">
            Made to stay pillow-soft
          </h2>
          <p className="mt-4 text-base text-[#6E4F3A] leading-relaxed">
            Every Loop &amp; Linen accessory is crocheted with non-shedding combed cotton yarn so sleeves keep their shape and fine hair never snags.
          </p>
        </div>

        {/* Clean 3-column hairline editorial grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-14 border-b border-[#E8D5C0]">
          {CARE_GUIDE_CARDS.map((card) => (
            <div key={card.index}>
              <p className="text-xs text-[#C97450] font-semibold mb-2 tabular-nums">{card.index}</p>
              <h3 className="font-display text-xl font-medium text-[#3B281E] mb-2">
                {card.title}
              </h3>
              <p className="text-sm text-[#6E4F3A] leading-relaxed">
                {card.body}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive Buttercream, Peach & Cocoa palette strip */}
        <div className="pt-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <p className="text-xs font-medium text-[#876A56] mb-1">Studio yarn palette</p>
            <p className="font-display text-2xl text-[#3B281E]">{activeYarn.name}</p>
            <p className="text-xs text-[#876A56] mt-1">
              Available across ready-to-ship pieces, bundles &amp; custom orders
            </p>
          </div>

          <div
            role="group"
            aria-label="Preview studio yarn colors"
            className="flex flex-wrap items-center gap-3"
          >
            {YARN_PALETTE.map((yarn) => {
              const selected = yarn.id === activeYarn.id;
              return (
                <button
                  key={yarn.id}
                  type="button"
                  onClick={() => setActiveYarnId(yarn.id)}
                  aria-pressed={selected}
                  className={`flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full border transition-all cursor-pointer min-h-[44px] ${
                    selected
                      ? 'bg-[#FCECD8] border-[#3B281E]'
                      : 'bg-white border-[#E8D5C0] hover:bg-[#FFF3E4]'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: yarn.hex }}
                  />
                  <span className="text-xs font-medium text-[#3B281E] whitespace-nowrap">
                    {yarn.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
