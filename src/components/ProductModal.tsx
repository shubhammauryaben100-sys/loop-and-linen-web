import { ChevronDown, Gift, Heart, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Product } from '../types/shop';
import { formatPrice, MAX_GIFT_NOTE_LENGTH } from '../utils/shopLogic';

interface ProductModalProps {
  product: Product | null;
  initialSwatchIndex: number;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (product: Product, swatchIndex: number) => void;
  onAddToBag: (
    product: Product,
    sizeLabel: string,
    unitPrice: number,
    swatchIndex: number,
    quantity: number,
    giftNote: string
  ) => void;
}

export function ProductModal({
  product,
  initialSwatchIndex,
  isFavorite,
  onClose,
  onToggleFavorite,
  onAddToBag,
}: ProductModalProps) {
  const [swatchIndex, setSwatchIndex] = useState(initialSwatchIndex);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [careOpen, setCareOpen] = useState(false);

  useEffect(() => {
    if (product) {
      setSwatchIndex(initialSwatchIndex);
      setSizeIndex(0);
      setQuantity(1);
      setGiftOpen(false);
      setGiftRecipient('');
      setGiftMessage('');
      setCareOpen(false);
    }
  }, [product, initialSwatchIndex]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeSwatch = product.swatches[swatchIndex] || product.swatches[0];
  const activeOption = product.sizeOptions[sizeIndex] || product.sizeOptions[0];
  const unitPrice = product.price + (activeOption?.priceDelta || 0);
  const combinedGiftNote = [giftRecipient.trim() ? `To ${giftRecipient.trim()}:` : '', giftMessage.trim()]
    .filter(Boolean)
    .join(' ')
    .slice(0, MAX_GIFT_NOTE_LENGTH);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#3B281E]/45 backdrop-blur-[2px] animate-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-[#FFF9F0] rounded-3xl shadow-2xl border border-[#E8D5C0] overflow-hidden animate-modal"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product customizer"
          className="absolute top-4 right-4 z-20 w-10 h-10 inline-flex items-center justify-center rounded-full bg-[#FFF9F0]/90 border border-[#E8D5C0] text-[#3B281E] hover:bg-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 items-stretch">
          {/* Left: Ambient studio frame with live yarn tint */}
          <div
            className="p-6 sm:p-8 flex flex-col items-center justify-center transition-colors duration-300"
            style={{ backgroundColor: activeSwatch.accentHex }}
          >
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-sm border border-[#3B281E]/10">
              <img
                src={product.image}
                alt={product.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 mix-blend-multiply pointer-events-none transition-all duration-300"
                style={{
                  backgroundColor: activeSwatch.tintHex,
                  opacity: swatchIndex === 0 ? 0.04 : activeSwatch.tintOpacity,
                }}
              />
            </div>
            <p className="mt-4 text-xs font-medium text-[#6E4F3A]">
              Live preview <span aria-hidden="true" className="mx-1">·</span> {activeSwatch.name} yarn
            </p>
          </div>

          {/* Right: Customizer options */}
          <div className="p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs text-[#876A56] mb-1.5">
                {product.categoryLabel} <span aria-hidden="true" className="mx-1">·</span> {product.availability}
              </p>
              <h2 id="pdp-title" className="font-display text-2xl sm:text-3xl font-medium text-[#3B281E]">
                {product.name}
              </h2>
              <p className="mt-2 text-lg font-semibold text-[#3B281E] tabular-nums">
                {formatPrice(unitPrice)}
              </p>
              <p className="mt-2.5 text-sm text-[#6E4F3A] leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Live Yarn Swatch Picker */}
            <div>
              <p className="text-xs font-medium text-[#3B281E] mb-2">
                Yarn shade: <span className="font-normal text-[#876A56]">{activeSwatch.name}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.swatches.map((swatch, idx) => {
                  const selected = idx === swatchIndex;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setSwatchIndex(idx)}
                      aria-pressed={selected}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#3B281E] bg-[#FCECD8] text-[#3B281E] font-medium'
                          : 'border-[#E8D5C0] bg-white text-[#6E4F3A] hover:border-[#C97450]'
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
            </div>

            {/* Device Model Size Picker with fit dimensions */}
            <div>
              <p className="text-xs font-medium text-[#3B281E] mb-2">Device model / size</p>
              <div className="grid grid-cols-2 gap-2">
                {product.sizeOptions.map((opt, idx) => {
                  const selected = idx === sizeIndex;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSizeIndex(idx)}
                      aria-pressed={selected}
                      className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#C97450] bg-[#FCECD8] text-[#3B281E]'
                          : 'border-[#E8D5C0] bg-white text-[#6E4F3A] hover:bg-[#FFF3E4]'
                      }`}
                    >
                      <p className="text-xs font-semibold truncate">{opt.label}</p>
                      <p className="text-[11px] text-[#876A56] tabular-nums">
                        {opt.priceDelta === 0
                          ? 'Standard'
                          : opt.priceDelta > 0
                            ? `+${formatPrice(opt.priceDelta)}`
                            : formatPrice(opt.priceDelta)}
                      </p>
                    </button>
                  );
                })}
              </div>
              {activeOption && (
                <p className="mt-1.5 text-[11px] text-[#876A56]">Fit: {activeOption.dimensions}</p>
              )}
            </div>

            {/* Expandable Gift Note composer */}
            <div className="border-t border-[#E8D5C0] pt-4">
              <button
                type="button"
                aria-expanded={giftOpen}
                onClick={() => setGiftOpen((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-medium text-[#3B281E] cursor-pointer py-1"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-[#C97450]" aria-hidden="true" />
                  Add a handwritten gift note (optional)
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#876A56] transition-transform ${giftOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {giftOpen && (
                <div className="mt-3 space-y-2.5 animate-fade">
                  <input
                    type="text"
                    placeholder="Recipient name"
                    value={giftRecipient}
                    maxLength={40}
                    onChange={(e) => setGiftRecipient(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    placeholder="Short message printed on our cotton note card..."
                    value={giftMessage}
                    maxLength={140}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:outline-none resize-none"
                  />
                  {combinedGiftNote && (
                    <div className="p-3 rounded-xl bg-[#FFF3E4] border border-[#E8D5C0] text-xs italic font-display text-[#3B281E]">
                      &ldquo;{combinedGiftNote}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Expandable Care Guide card */}
            <div className="border-t border-[#E8D5C0] pt-4">
              <button
                type="button"
                aria-expanded={careOpen}
                onClick={() => setCareOpen((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-medium text-[#3B281E] cursor-pointer py-1"
              >
                <span>Care guide &amp; fiber specs</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#876A56] transition-transform ${careOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {careOpen && (
                <div className="mt-2.5 space-y-1 text-xs text-[#6E4F3A] animate-fade">
                  <p><span className="font-medium text-[#3B281E]">Material:</span> {product.material}</p>
                  <p><span className="font-medium text-[#3B281E]">Care:</span> {product.care}</p>
                  <p><span className="font-medium text-[#3B281E]">Dispatch:</span> {product.leadTime}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky bottom bar inside modal */}
        <div className="px-6 py-4 bg-white border-t border-[#E8D5C0] flex items-center gap-3">
          <div className="inline-flex items-center border border-[#E8D5C0] bg-[#FFF9F0] rounded-full px-1 py-1 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[#3B281E] hover:bg-[#FCECD8] cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="w-7 text-center text-sm font-medium tabular-nums text-[#3B281E]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              aria-label="Increase quantity"
              className="w-8 h-8 inline-flex items-center justify-center rounded-full text-[#3B281E] hover:bg-[#FCECD8] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(product, swatchIndex)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            aria-pressed={isFavorite}
            className="w-11 h-11 inline-flex items-center justify-center rounded-full border border-[#E8D5C0] bg-[#FFF9F0] hover:bg-[#FCECD8] cursor-pointer shrink-0"
          >
            <Heart
              className={`w-4 h-4 ${isFavorite ? 'fill-[#C97450] text-[#C97450]' : 'text-[#6E4F3A]'}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              onAddToBag(
                product,
                activeOption?.label || product.sizes[0] || 'Standard',
                unitPrice,
                swatchIndex,
                quantity,
                combinedGiftNote
              );
              onClose();
            }}
            className="flex-1 py-3 px-5 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Add to Bag · {formatPrice(unitPrice * quantity)}
          </button>
        </div>
      </div>
    </div>
  );
}
