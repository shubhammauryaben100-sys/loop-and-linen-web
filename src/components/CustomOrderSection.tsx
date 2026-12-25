import { CheckCircle2, ChevronDown, ImagePlus, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { CUSTOM_ITEM_TYPES, STITCH_STYLES, YARN_PALETTE } from '../data/catalog';
import { createCustomOrderRecord } from '../services/orderService';
import type {
  CustomItemType,
  CustomOrderInput,
  StitchStyle,
  StoredCustomOrder,
} from '../types/shop';
import {
  estimateCustomOrderPrice,
  formatPrice,
  validateCustomOrder,
} from '../utils/shopLogic';

interface CustomOrderSectionProps {
  user: User | null;
  onRequestCreated: (record: StoredCustomOrder) => void;
  onOpenProfileCustom: () => void;
}

const DEFAULT_FORM: CustomOrderInput = {
  itemType: 'Laptop Cover',
  deviceModel: '',
  primaryColor: YARN_PALETTE[1].name, // Soft Peach
  accentColor: YARN_PALETTE[0].name, // Buttercream
  stitchStyle: 'Waffle Knit',
  notes: '',
  customerName: '',
  customerEmail: '',
  targetDate: '',
  targetBudget: '',
  referenceImageLabel: '',
};

// Compress uploaded inspiration image into a compact JPEG thumbnail stored locally
function compressImageToThumbnail(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function CustomOrderSection({
  user,
  onRequestCreated,
  onOpenProfileCustom,
}: CustomOrderSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<CustomOrderInput>(() => ({
    ...DEFAULT_FORM,
    customerName: user?.displayName || '',
    customerEmail: user?.email || '',
  }));
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>('');
  const [photoError, setPhotoError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<StoredCustomOrder | null>(null);

  const primarySwatch = YARN_PALETTE.find((y) => y.name === form.primaryColor) || YARN_PALETTE[1];
  const accentSwatch = YARN_PALETTE.find((y) => y.name === form.accentColor) || YARN_PALETTE[0];
  const estimatedPrice = estimateCustomOrderPrice(form.itemType, form.stitchStyle);

  const updateField = <K extends keyof CustomOrderInput>(key: K, value: CustomOrderInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    try {
      const compressed = await compressImageToThumbnail(file);
      setThumbnailDataUrl(compressed);
      updateField('referenceImageLabel', file.name.slice(0, 60));
    } catch {
      setPhotoError('Could not process that image. Please try another photo.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const validation = validateCustomOrder(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createCustomOrderRecord(user, form, thumbnailDataUrl || undefined);
      setConfirmation(saved);
      onRequestCreated(saved);
    } catch (err) {
      console.error('Custom order error:', err);
      setSubmitError('We could not save your request right now. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setErrors({});
    setSubmitError('');
    setThumbnailDataUrl('');
    setPhotoError('');
    setForm({
      ...DEFAULT_FORM,
      customerName: user?.displayName || '',
      customerEmail: user?.email || '',
    });
  };

  return (
    <section id="custom" className="py-20 sm:py-24 bg-[#FFF3E4]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Intro + Live preview */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#876A56] mb-2">
                Custom order studio <span aria-hidden="true" className="mx-1.5">·</span> 5–7 business days
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[#3B281E]">
                Commission a custom piece
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#6E4F3A] leading-relaxed">
                Pick your yarn palette, stitch pattern, dimensions, and optional inspiration photo. Our studio sends a quote within 24 hours.
              </p>
            </div>

            {/* Live bespoke preview card */}
            <div className="bg-[#FFF9F0] rounded-3xl border border-[#E8D5C0] p-6 space-y-5">
              <div
                className="rounded-2xl p-6 transition-colors duration-300 flex flex-col items-center justify-center min-h-[188px] border border-[#E8D5C0]"
                style={{
                  background: `linear-gradient(135deg, ${primarySwatch.accentHex} 0%, ${accentSwatch.accentHex} 100%)`,
                }}
              >
                {thumbnailDataUrl ? (
                  <img
                    src={thumbnailDataUrl}
                    alt="Selected inspiration thumbnail"
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-sm mb-3"
                  />
                ) : (
                  <div className="flex items-center -space-x-4 mb-4">
                    <div
                      className="w-16 h-16 rounded-full border-4 border-white shadow-sm transition-colors duration-300"
                      style={{ backgroundColor: primarySwatch.hex }}
                      aria-hidden="true"
                    />
                    <div
                      className="w-12 h-12 rounded-full border-4 border-white shadow-sm transition-colors duration-300"
                      style={{ backgroundColor: accentSwatch.hex }}
                      aria-hidden="true"
                    />
                  </div>
                )}
                <p className="font-display text-lg font-medium text-[#3B281E]">
                  {form.itemType}
                </p>
                <p className="text-xs text-[#6E4F3A] mt-0.5 text-center">
                  {form.stitchStyle} <span aria-hidden="true" className="mx-1">·</span> {form.primaryColor} &amp; {form.accentColor}
                </p>
              </div>

              <div className="flex items-baseline justify-between gap-4 pt-1">
                <div>
                  <p className="text-xs text-[#6E4F3A]">Estimated starting price</p>
                  <p className="text-xs text-[#876A56] mt-0.5">No charge until quote approval</p>
                </div>
                <span className="font-display text-2xl font-medium text-[#3B281E] tabular-nums">
                  {formatPrice(estimatedPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* Right column: Request form or Confirmation state */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E8D5C0] p-6 sm:p-8">
            {confirmation ? (
              <div className="py-8 text-center space-y-4 animate-fade">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#E9F0E8] flex items-center justify-center text-[#6E8F6B]">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-medium text-[#3B281E]">
                  Custom request received
                </h3>
                <p className="text-sm text-[#6E4F3A] max-w-md mx-auto leading-relaxed">
                  Request <strong className="font-semibold text-[#3B281E] tabular-nums">{confirmation.requestCode}</strong> for a {confirmation.itemType.toLowerCase()} ({confirmation.primaryColor} &amp; {confirmation.accentColor}) is saved under Profile → Custom Requests.
                </p>

                <div className="max-w-sm mx-auto text-left bg-[#FFF9F0] rounded-2xl border border-[#E8D5C0] p-4 text-xs text-[#6E4F3A] space-y-1.5">
                  {confirmation.referenceThumbnailDataUrl && (
                    <img
                      src={confirmation.referenceThumbnailDataUrl}
                      alt="Saved inspiration photo"
                      className="w-16 h-16 rounded-xl object-cover border border-[#E8D5C0] mb-2"
                    />
                  )}
                  <p><span className="text-[#3B281E] font-medium">Model / Size:</span> {confirmation.deviceModel}</p>
                  <p><span className="text-[#3B281E] font-medium">Stitch:</span> {confirmation.stitchStyle}</p>
                  <p><span className="text-[#3B281E] font-medium">Estimate:</span> <span className="tabular-nums">{formatPrice(confirmation.estimatedPrice)}</span></p>
                  <p><span className="text-[#3B281E] font-medium">Email:</span> {confirmation.customerEmail}</p>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={onOpenProfileCustom}
                    className="px-5 py-2.5 text-xs font-semibold rounded-full bg-[#E89D7A] text-[#3B281E] hover:bg-[#DC8D68] transition-colors cursor-pointer"
                  >
                    View Custom Requests
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-2.5 text-xs font-medium rounded-full bg-[#FCECD8] text-[#3B281E] hover:bg-[#F5DEC4] transition-colors cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="custom-item-type" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Item category
                    </label>
                    <div className="relative">
                      <select
                        id="custom-item-type"
                        value={form.itemType}
                        onChange={(e) => updateField('itemType', e.target.value as CustomItemType)}
                        className="w-full appearance-none pl-3.5 pr-10 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:bg-white focus:outline-none cursor-pointer"
                      >
                        {CUSTOM_ITEM_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#876A56] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="custom-stitch" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Stitch pattern
                    </label>
                    <div className="relative">
                      <select
                        id="custom-stitch"
                        value={form.stitchStyle}
                        onChange={(e) => updateField('stitchStyle', e.target.value as StitchStyle)}
                        className="w-full appearance-none pl-3.5 pr-10 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:bg-white focus:outline-none cursor-pointer"
                      >
                        {STITCH_STYLES.map((style) => (
                          <option key={style} value={style}>
                            {style}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-[#876A56] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="custom-device" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                    Device model or dimensions
                  </label>
                  <input
                    id="custom-device"
                    type="text"
                    value={form.deviceModel}
                    onChange={(e) => updateField('deviceModel', e.target.value)}
                    placeholder="e.g., MacBook Air 15-inch, Sony WF-1000XM5, or Set of 4 clips"
                    className={`w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:bg-white focus:outline-none ${
                      errors.deviceModel ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  {errors.deviceModel && (
                    <p role="alert" className="mt-1 text-xs text-[#B5564F]">
                      {errors.deviceModel}
                    </p>
                  )}
                </div>

                {/* Color chip selectors */}
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-[#3B281E] mb-1.5">
                      Primary yarn: <span className="font-normal text-[#876A56]">{form.primaryColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {YARN_PALETTE.map((swatch) => {
                        const selected = form.primaryColor === swatch.name;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => updateField('primaryColor', swatch.name)}
                            aria-pressed={selected}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border cursor-pointer ${
                              selected ? 'border-[#3B281E] bg-[#FCECD8] font-medium text-[#3B281E]' : 'border-[#E8D5C0] bg-[#FFF9F0] text-[#6E4F3A]'
                            }`}
                          >
                            <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: swatch.hex }} />
                            <span>{swatch.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-[#3B281E] mb-1.5">
                      Accent / trim: <span className="font-normal text-[#876A56]">{form.accentColor}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {YARN_PALETTE.map((swatch) => {
                        const selected = form.accentColor === swatch.name;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            onClick={() => updateField('accentColor', swatch.name)}
                            aria-pressed={selected}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border cursor-pointer ${
                              selected ? 'border-[#3B281E] bg-[#FCECD8] font-medium text-[#3B281E]' : 'border-[#E8D5C0] bg-[#FFF9F0] text-[#6E4F3A]'
                            }`}
                          >
                            <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: swatch.hex }} />
                            <span>{swatch.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Inspiration Reference Photo Picker (saved locally, zero permissions) */}
                <div>
                  <span className="block text-xs font-medium text-[#3B281E] mb-1.5">
                    Inspiration photo <span className="font-normal text-[#876A56]">(optional · saved locally)</span>
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handlePhotoChange(e)}
                    className="hidden"
                  />
                  {thumbnailDataUrl ? (
                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FFF9F0] border border-[#E8D5C0]">
                      <img
                        src={thumbnailDataUrl}
                        alt="Inspiration thumbnail"
                        className="w-12 h-12 rounded-xl object-cover border border-[#E8D5C0]"
                      />
                      <span className="flex-1 text-xs text-[#3B281E] truncate">
                        {form.referenceImageLabel || 'Reference image attached'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailDataUrl('');
                          updateField('referenceImageLabel', '');
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        aria-label="Remove inspiration photo"
                        className="p-1.5 rounded-full hover:bg-[#FCECD8] text-[#6E4F3A] cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-3 px-4 rounded-xl border border-dashed border-[#D3BCA3] bg-[#FFF9F0] text-xs font-medium text-[#6E4F3A] hover:border-[#C97450] hover:text-[#3B281E] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <ImagePlus className="w-4 h-4 text-[#C97450]" aria-hidden="true" />
                      <span>Upload a reference photo (JPEG, PNG, WebP)</span>
                    </button>
                  )}
                  {photoError && <p className="mt-1 text-xs text-[#B5564F]">{photoError}</p>}
                </div>

                <div>
                  <label htmlFor="custom-notes" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                    Design details &amp; charm notes
                  </label>
                  <textarea
                    id="custom-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                    placeholder="Share clasp preference, flower or bow appliqués, initials, or gift note details..."
                    className={`w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:bg-white focus:outline-none resize-y ${
                      errors.notes ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                    }`}
                  />
                  <div className="mt-1 flex items-center justify-between text-xs">
                    {errors.notes ? (
                      <p role="alert" className="text-[#B5564F]">
                        {errors.notes}
                      </p>
                    ) : (
                      <span className="text-[#876A56]">Min. 10 characters</span>
                    )}
                    <span className="text-[#876A56] tabular-nums">{form.notes.length}/600</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="custom-name" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Your name
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      value={form.customerName}
                      onChange={(e) => updateField('customerName', e.target.value)}
                      placeholder="Full name"
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:bg-white focus:outline-none ${
                        errors.customerName ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                      }`}
                    />
                    {errors.customerName && (
                      <p role="alert" className="mt-1 text-xs text-[#B5564F]">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="custom-email" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Email address
                    </label>
                    <input
                      id="custom-email"
                      type="email"
                      value={form.customerEmail}
                      onChange={(e) => updateField('customerEmail', e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:bg-white focus:outline-none ${
                        errors.customerEmail ? 'border-[#B5564F]' : 'border-[#E8D5C0] focus:border-[#C97450]'
                      }`}
                    />
                    {errors.customerEmail && (
                      <p role="alert" className="mt-1 text-xs text-[#B5564F]">
                        {errors.customerEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="custom-date" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Preferred delivery date <span className="font-normal text-[#876A56]">(optional)</span>
                    </label>
                    <input
                      id="custom-date"
                      type="date"
                      value={form.targetDate}
                      onChange={(e) => updateField('targetDate', e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] focus:border-[#C97450] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="custom-budget" className="block text-xs font-medium text-[#3B281E] mb-1.5">
                      Target budget <span className="font-normal text-[#876A56]">(optional)</span>
                    </label>
                    <input
                      id="custom-budget"
                      type="text"
                      value={form.targetBudget || ''}
                      onChange={(e) => updateField('targetBudget', e.target.value)}
                      placeholder="e.g., ₹2,000–₹2,800"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF9F0] border border-[#E8D5C0] rounded-xl text-[#3B281E] placeholder:text-[#9A7E6A] focus:border-[#C97450] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {submitError && (
                  <p role="alert" className="text-xs text-[#B5564F]">
                    {submitError}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#6E4F3A]">
                    {user
                      ? `Signed in as ${user.email} · syncs to Profile`
                      : 'Saved locally right away — sign in under Profile to sync.'}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-full bg-[#3B281E] text-[#FFF9F0] text-sm font-medium hover:bg-[#52392B] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
                  >
                    {submitting ? 'Submitting...' : 'Submit Custom Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
