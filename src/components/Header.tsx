import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  bagCount: number;
  onOpenBag: () => void;
  onOpenProfile: () => void;
}

export function Header({ bagCount, onOpenBag, onOpenProfile }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFF9F0]/92 backdrop-blur-md border-b border-[#E8D5C0]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-medium tracking-[-0.015em] text-[#3B281E] whitespace-nowrap shrink-0"
        >
          Loop &amp; Linen
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#6E4F3A]">
          <a href="#collection" className="hover:text-[#3B281E] transition-colors whitespace-nowrap shrink-0">
            Collection
          </a>
          <a href="#bundles" className="hover:text-[#3B281E] transition-colors whitespace-nowrap shrink-0">
            Bundles
          </a>
          <a href="#craft" className="hover:text-[#3B281E] transition-colors whitespace-nowrap shrink-0">
            Care Guide
          </a>
          <a href="#custom" className="hover:text-[#3B281E] transition-colors whitespace-nowrap shrink-0">
            Custom
          </a>
          <button
            type="button"
            onClick={onOpenProfile}
            className="hover:text-[#3B281E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Profile
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-full bg-[#E89D7A] text-[#3B281E] hover:bg-[#DC8D68] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums min-h-[40px]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#3B281E] hover:bg-[#FCECD8] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-[#E8D5C0] bg-[#FFF9F0] px-5 py-4 flex flex-col gap-1 animate-fade"
        >
          <a href="#collection" onClick={closeMenu} className="py-2.5 text-sm font-medium text-[#3B281E]">
            Collection
          </a>
          <a href="#bundles" onClick={closeMenu} className="py-2.5 text-sm font-medium text-[#3B281E]">
            Bundle Builder
          </a>
          <a href="#craft" onClick={closeMenu} className="py-2.5 text-sm font-medium text-[#3B281E]">
            Care Guide
          </a>
          <a href="#custom" onClick={closeMenu} className="py-2.5 text-sm font-medium text-[#3B281E]">
            Custom Orders
          </a>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onOpenProfile();
            }}
            className="py-2.5 text-left text-sm font-medium text-[#3B281E] cursor-pointer"
          >
            Profile, Favorites &amp; Orders
          </button>
          <a href="#faq" onClick={closeMenu} className="py-2.5 text-sm font-medium text-[#3B281E]">
            FAQ
          </a>
        </nav>
      )}
    </header>
  );
}
