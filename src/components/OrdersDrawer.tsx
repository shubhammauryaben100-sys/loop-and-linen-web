import { Heart, LogOut, RefreshCw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { PRODUCTS } from '../data/catalog';
import type {
  FavoriteItem,
  OrderStatus,
  Product,
  StoredCustomOrder,
  StoredOrder,
} from '../types/shop';
import {
  formatPrice,
  getNextShippingPreviewStatus,
  getShippingStageIndex,
  SHIPPING_STAGES,
} from '../utils/shopLogic';

export type ProfileTab = 'favorites' | 'orders' | 'custom';

interface OrdersDrawerProps {
  open: boolean;
  initialTab: ProfileTab;
  user: User | null;
  favorites: FavoriteItem[];
  orders: StoredOrder[];
  customOrders: StoredCustomOrder[];
  loading: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onRemoveFavorite: (productId: string) => void;
  onAddFavoriteToBag: (product: Product, colorName: string) => void;
}

export function OrdersDrawer({
  open,
  initialTab,
  user,
  favorites,
  orders,
  customOrders,
  loading,
  onClose,
  onSignIn,
  onSignOut,
  onRefresh,
  onRemoveFavorite,
  onAddFavoriteToBag,
}: OrdersDrawerProps) {
  const [tab, setTab] = useState<ProfileTab>(initialTab);
  const [previewStatuses, setPreviewStatuses] = useState<Record<string, OrderStatus>>({});
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#3B281E]/40 backdrop-blur-[2px] animate-fade"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Profile, favorites, orders, and custom requests"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FFF9F0] border-l border-[#E8D5C0] shadow-2xl flex flex-col animate-drawer"
      >
        <div className="px-6 py-4 bg-white border-b border-[#E8D5C0] flex items-center justify-between">
          <h2 className="font-display text-xl font-medium text-[#3B281E]">Profile &amp; Orders</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile panel"
            className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-[#FCECD8] text-[#3B281E] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Account Header */}
        <div className="px-6 py-4 bg-[#FFF3E4] border-b border-[#E8D5C0] flex items-center justify-between gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-3 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-[#E8D5C0] shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#E89D7A] text-[#3B281E] flex items-center justify-center font-semibold text-sm shrink-0">
                    {(user.displayName || user.email || 'L')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#3B281E] truncate">
                    {user.displayName || 'Loop & Linen Member'}
                  </p>
                  <p className="text-xs text-[#6E4F3A] truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-[#E8D5C0] text-[#3B281E] hover:bg-[#FCECD8] cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <p className="text-xs text-[#6E4F3A]">
                Sign in with Google to sync favorites, bags, custom quotes, and order tracking.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#E89D7A] text-[#3B281E] hover:bg-[#DC8D68] cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            </>
          )}
        </div>

        {/* 3 Segmented Tabs */}
        <div className="px-6 pt-4">
          <div className="flex gap-1 p-1 bg-[#FCECD8] rounded-full">
            <button
              type="button"
              onClick={() => setTab('favorites')}
              aria-pressed={tab === 'favorites'}
              className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer tabular-nums ${
                tab === 'favorites' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E4F3A]'
              }`}
            >
              Favorites ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              aria-pressed={tab === 'orders'}
              className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer tabular-nums ${
                tab === 'orders' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E4F3A]'
              }`}
            >
              Orders ({orders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('custom')}
              aria-pressed={tab === 'custom'}
              className={`flex-1 py-2 text-xs font-medium rounded-full transition-colors cursor-pointer tabular-nums ${
                tab === 'custom' ? 'bg-white text-[#3B281E] shadow-sm' : 'text-[#6E4F3A]'
              }`}
            >
              Custom ({customOrders.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loading ? (
            <p className="text-sm text-[#6E4F3A] text-center py-10">Loading your studio records...</p>
          ) : tab === 'favorites' ? (
            favorites.length === 0 ? (
              <div className="text-center py-14 space-y-2">
                <Heart className="w-7 h-7 mx-auto text-[#C97450]" aria-hidden="true" />
                <p className="font-display text-lg text-[#3B281E]">No saved favorites yet</p>
                <p className="text-xs text-[#6E4F3A]">
                  Tap the heart icon on any sleeve, earphone case, or hair clip to keep it handy here.
                </p>
              </div>
            ) : (
              favorites.map((fav) => {
                const product = PRODUCTS.find((p) => p.id === fav.productId);
                if (!product) return null;
                return (
                  <div
                    key={fav.productId}
                    className="bg-white rounded-2xl border border-[#E8D5C0] p-3.5 flex items-center gap-3.5"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-[#E8D5C0] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#3B281E] truncate">{product.name}</p>
                      <p className="text-xs text-[#876A56]">
                        {fav.colorName} <span aria-hidden="true">·</span> {formatPrice(product.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAddFavoriteToBag(product, fav.colorName)}
                          className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#E89D7A] text-[#3B281E] hover:bg-[#DC8D68] cursor-pointer"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFavorite(fav.productId)}
                          className="text-[11px] text-[#876A56] hover:text-[#B5564F] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : tab === 'orders' ? (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleRefresh()}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C97450] hover:text-[#3B281E] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Refresh Studio Status</span>
                </button>
              </div>
              {orders.length === 0 ? (
                <div className="text-center py-12">
                  <p className="font-display text-lg text-[#3B281E] mb-1">No orders yet</p>
                  <p className="text-xs text-[#6E4F3A]">
                    Completed orders appear here with a live 4-stage shipping timeline.
                  </p>
                </div>
              ) : (
                orders.map((order) => {
                  const key = `${order.source}-${order.id}`;
                  const activeStatus = previewStatuses[key] || order.status;
                  const stageIdx = getShippingStageIndex(activeStatus);
                  const isPreviewing = Boolean(previewStatuses[key]);

                  return (
                    <div
                      key={key}
                      className="bg-white rounded-2xl border border-[#E8D5C0] p-4 space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#3B281E] tabular-nums text-sm">
                          {order.orderNumber}
                        </span>
                        <span className="text-[#876A56]">
                          {order.source === 'cloud' ? 'Synced' : 'Browser Receipt'}
                        </span>
                      </div>
                      <p className="text-[#6E4F3A]">
                        Tracking: <strong className="text-[#3B281E] tabular-nums">{order.trackingNumber || `LLIN-${order.orderNumber.slice(-5)}`}</strong> · {order.etaLabel || '4–7 days'}
                      </p>

                      {/* 4-stage animated shipping stepper */}
                      {stageIdx >= 0 && (
                        <div className="pt-2 space-y-2">
                          <div className="h-1.5 w-full rounded-full bg-[#FCECD8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#6E8F6B] transition-all duration-500 ease-out"
                              style={{ width: `${((stageIdx + 1) / 4) * 100}%` }}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                            {SHIPPING_STAGES.map((stage, i) => {
                              const done = i <= stageIdx;
                              return (
                                <p
                                  key={stage.id}
                                  className={done ? 'text-[#3B281E] font-medium' : 'text-[#A89282]'}
                                >
                                  {done ? '●' : '○'} {stage.label}
                                </p>
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewStatuses((prev) => ({
                                ...prev,
                                [key]: getNextShippingPreviewStatus(activeStatus),
                              }))
                            }
                            className="text-[11px] font-medium text-[#C97450] hover:text-[#3B281E] cursor-pointer"
                          >
                            Preview Next Shipping Stage{isPreviewing ? ' (preview active)' : ''}
                          </button>
                        </div>
                      )}

                      <ul className="space-y-1 text-[#6E4F3A] border-t border-[#F4E8DA] pt-2">
                        {order.items.map((item, i) => (
                          <li key={i} className="flex justify-between gap-2">
                            <span className="truncate">
                              {item.quantity}× {item.name} ({item.colorName})
                            </span>
                            <span className="tabular-nums shrink-0 text-[#3B281E]">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex justify-between pt-2 border-t border-[#F4E8DA] font-semibold text-[#3B281E] text-sm">
                        <span>Total</span>
                        <span className="tabular-nums">{formatPrice(order.total)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          ) : customOrders.length === 0 ? (
            <div className="text-center py-14">
              <p className="font-display text-lg text-[#3B281E] mb-1">No custom requests yet</p>
              <p className="text-xs text-[#6E4F3A]">
                Submit the Custom Order Studio form to request personalized sizing, yarn shades, or inspiration photos.
              </p>
            </div>
          ) : (
            customOrders.map((req) => (
              <div
                key={`${req.source}-${req.id}`}
                className="bg-white rounded-2xl border border-[#E8D5C0] p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#3B281E] tabular-nums">
                    {req.requestCode}
                  </span>
                  <span className="text-[#C97450] capitalize font-medium">
                    {req.status.replace('_', ' ')} <span aria-hidden="true" className="text-[#876A56]">·</span>{' '}
                    <span className="text-[#876A56]">{req.source === 'cloud' ? 'Synced' : 'Local'}</span>
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  {req.referenceThumbnailDataUrl && (
                    <img
                      src={req.referenceThumbnailDataUrl}
                      alt="Inspiration thumbnail"
                      className="w-14 h-14 rounded-xl object-cover border border-[#E8D5C0] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#3B281E]">{req.itemType}</p>
                    <p className="text-[#6E4F3A]">
                      {req.deviceModel} · {req.stitchStyle}
                    </p>
                    <p className="text-[#876A56]">
                      Colors: {req.primaryColor} &amp; {req.accentColor}
                    </p>
                  </div>
                </div>
                <p className="text-[#6E4F3A] leading-relaxed">{req.notes}</p>
                <div className="flex justify-between pt-2 border-t border-[#F4E8DA] font-medium text-[#3B281E]">
                  <span>Est. start price</span>
                  <span className="tabular-nums">{formatPrice(req.estimatedPrice)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
