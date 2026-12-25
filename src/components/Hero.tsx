import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/catalog';

interface HeroProps {
  onExplore: () => void;
  onBundle: () => void;
}

export function Hero({ onExplore, onBundle }: HeroProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#FFF9F0] border-b border-[#E8D5C0]"
    >
      {/* Desktop full-bleed studio photograph */}
      <div className="hidden md:block absolute inset-0">
        <img
          src={HERO_IMAGE}
          alt="Handmade Loop & Linen crochet laptop sleeve, earphone cover, and daisy hair clip arranged on warm stone"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FFF9F0] via-[#FFF9F0]/86 to-transparent"
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 md:py-28 lg:py-36">
        <div className="max-w-lg animate-reveal">
          <p className="text-xs font-medium tracking-[0.03em] text-[#6E4F3A] mb-4 sm:mb-5">
            Handcrafted in small batches <span aria-hidden="true" className="mx-1.5">·</span> 100% combed cotton
          </p>

          <h1
            className="font-display font-medium text-[#3B281E] tracking-[-0.025em] leading-[1.06]"
            style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
          >
            Hand-looped for your everyday tech.
          </h1>

          <p className="mt-4 sm:mt-5 text-base sm:text-[17px] text-[#6E4F3A] leading-[1.6] max-w-[44ch]">
            Soft buttercream and peach crochet laptop covers, wireless earphone cases, and floral hair clips stitched to fit comfortably and travel quietly.
          </p>

          <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B281E] text-[#FFF9F0] text-sm font-medium hover:bg-[#52392B] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onBundle}
              className="text-sm font-semibold text-[#C97450] underline underline-offset-4 decoration-[#E89D7A] hover:text-[#3B281E] hover:decoration-[#3B281E] transition-colors cursor-pointer whitespace-nowrap py-2"
            >
              Build Matching Set (15% off)
            </button>
          </div>

          <p className="mt-7 sm:mt-10 text-xs text-[#876A56] leading-relaxed">
            <span className="whitespace-nowrap">Free shipping over ₹1,499</span> <span aria-hidden="true" className="mx-1.5">·</span> <span className="whitespace-nowrap">Custom sizing</span> <span aria-hidden="true" className="mx-1.5">·</span> <span className="whitespace-nowrap">Washable cotton</span>
          </p>
        </div>
      </div>

      {/* Mobile crisp framed photo below copy (zero text collision) */}
      <div className="md:hidden w-full aspect-[4/3] overflow-hidden border-t border-[#E8D5C0] bg-[#FFF3E4]">
        <img
          src={HERO_IMAGE}
          alt="Handmade Loop & Linen crochet laptop sleeve, earphone cover, and daisy hair clip arranged on warm stone"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[78%_center]"
        />
      </div>
    </section>
  );
}
