import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { FAQ_ITEMS } from '../data/catalog';

interface FaqFooterProps {
  onOpenProfile: () => void;
}

export function FaqFooter({ onOpenProfile }: FaqFooterProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      <section id="faq" className="py-20 sm:py-24 bg-[#FFF9F0] border-t border-[#E8D5C0]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#876A56] mb-2">Answers</p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#3B281E]">
              Frequently asked questions
            </h2>
          </div>

          <div className="divide-y divide-[#E8D5C0] border-y border-[#E8D5C0]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-medium text-sm sm:text-base text-[#3B281E] group-hover:text-[#C97450] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#876A56] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-8 text-sm text-[#6E4F3A] leading-relaxed animate-fade">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-[#FFF3E4] border-t border-[#E8D5C0] py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="font-display text-lg font-medium text-[#3B281E]">Loop &amp; Linen</p>
            <p className="text-xs text-[#6E4F3A] mt-1">
              Handmade crochet laptop sleeves, earphone covers, and floral hair accessories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#6E4F3A]">
            <a href="#collection" className="hover:text-[#3B281E] transition-colors">Collection</a>
            <a href="#bundles" className="hover:text-[#3B281E] transition-colors">Bundles</a>
            <a href="#craft" className="hover:text-[#3B281E] transition-colors">Care Guide</a>
            <a href="#custom" className="hover:text-[#3B281E] transition-colors">Custom Orders</a>
            <button
              type="button"
              onClick={onOpenProfile}
              className="hover:text-[#3B281E] transition-colors cursor-pointer"
            >
              Profile
            </button>
            <a href="#faq" className="hover:text-[#3B281E] transition-colors">FAQ</a>
          </div>

          <p className="text-xs text-[#876A56]">
            © {new Date().getFullYear()} Loop &amp; Linen
          </p>
        </div>
      </footer>
    </>
  );
}
