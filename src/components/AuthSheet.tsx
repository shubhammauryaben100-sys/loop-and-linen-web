import { Heart, ShieldCheck, X } from 'lucide-react';
import { useEffect } from 'react';

interface AuthSheetProps {
  open: boolean;
  reason?: string;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onContinueGuest: () => void;
}

export function AuthSheet({
  open,
  reason,
  onClose,
  onSignIn,
  onContinueGuest,
}: AuthSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3B281E]/45 backdrop-blur-[2px] animate-fade"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-sheet-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#FFF9F0] rounded-3xl border border-[#E8D5C0] shadow-2xl p-7 text-center animate-modal"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign-in sheet"
          className="absolute top-4 right-4 w-9 h-9 inline-flex items-center justify-center rounded-full text-[#6E4F3A] hover:bg-[#FCECD8] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="w-12 h-12 mx-auto rounded-full bg-[#FCECD8] flex items-center justify-center text-[#C97450] mb-4">
          <Heart className="w-5 h-5" aria-hidden="true" />
        </div>

        <h2 id="auth-sheet-title" className="font-display text-2xl font-medium text-[#3B281E]">
          Save with Loop &amp; Linen
        </h2>
        <p className="mt-2 text-sm text-[#6E4F3A] leading-relaxed">
          {reason || 'Sign in with Google to sync your shopping bag, favorites, custom quotes, and order tracking across devices.'}
        </p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={() => {
              void onSignIn().then(() => onClose());
            }}
            className="w-full py-3 px-5 rounded-full bg-[#E89D7A] text-[#3B281E] text-sm font-semibold hover:bg-[#DC8D68] transition-colors cursor-pointer min-h-[44px]"
          >
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => {
              onContinueGuest();
              onClose();
            }}
            className="w-full py-2.5 px-5 rounded-full bg-[#FCECD8] text-[#3B281E] text-xs font-medium hover:bg-[#F5DEC4] transition-colors cursor-pointer min-h-[42px]"
          >
            Keep browsing as guest
          </button>
        </div>

        <p className="mt-5 text-[11px] text-[#876A56] inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6E8F6B]" aria-hidden="true" />
          <span>Guest bag items merge automatically when you sign in.</span>
        </p>
      </div>
    </div>
  );
}
