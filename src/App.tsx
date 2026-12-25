/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { AuthSheet } from './components/AuthSheet';
import { BagCheckoutDrawer } from './components/BagCheckoutDrawer';
import { BundleBuilderSection } from './components/BundleBuilderSection';
import { CollectionSection } from './components/CollectionSection';
import { CraftSection } from './components/CraftSection';
import { CustomOrderSection } from './components/CustomOrderSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FaqFooter } from './components/FaqFooter';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { OrdersDrawer, type ProfileTab } from './components/OrdersDrawer';
import { ProductModal } from './components/ProductModal';
import { PRODUCTS } from './data/catalog';
import { auth, googleProvider, testConnection } from './firebase/config';
import {
  fetchUserCustomOrders,
  fetchUserFavorites,
  fetchUserOrders,
  loadGuestCustomOrders,
  loadGuestOrders,
  loadLocalFavorites,
  removeUserFavorite,
  saveLocalFavorites,
  saveUserFavorite,
  syncAndMergeUserBag,
} from './services/orderService';
import type {
  CartItem,
  FavoriteItem,
  Product,
  StoredCustomOrder,
  StoredOrder,
} from './types/shop';
import {
  addItemToCart,
  calculateCartTotals,
  updateCartItemQuantity,
} from './utils/shopLogic';

const CART_STORAGE_KEY = 'loop_linen_bag_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as CartItem[];
    }
    const legacy = window.localStorage.getItem('purl_cloud_bag_v1');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) return parsed as CartItem[];
    }
    return [];
  } catch {
    return [];
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [favorites, setFavorites] = useState<FavoriteItem[]>(loadLocalFavorites);
  const [bagOpen, setBagOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileTab, setProfileTab] = useState<ProfileTab>('orders');

  const [authSheetOpen, setAuthSheetOpen] = useState(false);
  const [authSheetReason, setAuthSheetReason] = useState<string | undefined>();

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeSwatchIdx, setActiveSwatchIdx] = useState(0);

  const [orders, setOrders] = useState<StoredOrder[]>(loadGuestOrders);
  const [customOrders, setCustomOrders] = useState<StoredCustomOrder[]>(loadGuestCustomOrders);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      unsub();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    saveLocalFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshHistory = useCallback(async (activeUser: User | null) => {
    const guestOrders = loadGuestOrders();
    const guestCustom = loadGuestCustomOrders();

    if (!activeUser || !activeUser.emailVerified) {
      setOrders(guestOrders);
      setCustomOrders(guestCustom);
      return;
    }

    setLoadingHistory(true);
    try {
      const [cloudOrders, cloudCustom, cloudFavs] = await Promise.all([
        fetchUserOrders(activeUser),
        fetchUserCustomOrders(activeUser),
        fetchUserFavorites(activeUser),
      ]);
      setOrders([...cloudOrders, ...guestOrders]);
      setCustomOrders([...cloudCustom, ...guestCustom]);
      if (cloudFavs.length > 0) {
        setFavorites(cloudFavs);
      }
    } catch (err) {
      console.error('Could not sync cloud history:', err);
      setOrders(guestOrders);
      setCustomOrders(guestCustom);
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    void refreshHistory(user);
    if (user && user.emailVerified) {
      void syncAndMergeUserBag(user, cart).then((merged) => setCart(merged));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user, refreshHistory]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setToast('Signed in — syncing your bag, favorites, and orders.');
    } catch (err) {
      console.error('Google sign-in dismissed or failed:', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setToast('Signed out.');
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  const openProfile = (tab: ProfileTab) => {
    setProfileTab(tab);
    setProfileOpen(true);
  };

  const handleToggleFavorite = (product: Product, swatchIndex: number) => {
    const swatch = product.swatches[swatchIndex] || product.swatches[0];
    const exists = favorites.some((f) => f.productId === product.id);

    if (exists) {
      setFavorites((prev) => prev.filter((f) => f.productId !== product.id));
      setToast(`Removed ${product.name} from favorites`);
      if (user && user.emailVerified) {
        void removeUserFavorite(user, product.id);
      }
      return;
    }

    const fav: FavoriteItem = {
      productId: product.id,
      colorId: swatch.id,
      colorName: swatch.name,
      deviceLabel: product.sizes[0] || 'Standard',
      updatedAtIso: new Date().toISOString(),
    };

    setFavorites((prev) => [fav, ...prev]);
    setToast(`Saved ${product.name} to favorites`);
    if (user && user.emailVerified) {
      void saveUserFavorite(user, fav);
    } else if (!user) {
      setAuthSheetReason('Saved locally! Sign in with Google to keep your favorites synced across devices.');
      setAuthSheetOpen(true);
    }
  };

  const addProductToBag = (
    product: Product,
    sizeLabel: string,
    unitPrice: number,
    swatchIndex: number,
    quantity = 1,
    giftNote = '',
    openDrawer = false
  ) => {
    const swatch = product.swatches[swatchIndex] || product.swatches[0];
    setCart((prev) =>
      addItemToCart(
        prev,
        {
          productId: product.id,
          name: product.name,
          categoryLabel: product.categoryLabel,
          price: unitPrice,
          image: product.image,
          size: sizeLabel,
          colorName: swatch.name,
          colorHex: swatch.hex,
          giftNote: giftNote || undefined,
        },
        quantity
      )
    );
    if (openDrawer) {
      setBagOpen(true);
    } else {
      setToast(`Added ${product.name} (${swatch.name}) to bag`);
    }
  };

  const totals = calculateCartTotals(cart);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FFF9F0] text-[#3B281E] flex flex-col">
        <Header
          bagCount={totals.itemCount}
          onOpenBag={() => setBagOpen(true)}
          onOpenProfile={() => openProfile('orders')}
        />

        <main className="flex-1">
          <Hero
            onExplore={() => scrollTo('collection')}
            onBundle={() => scrollTo('bundles')}
          />

          <CollectionSection
            products={PRODUCTS}
            favorites={favorites}
            onSelectProduct={(product, swatchIndex) => {
              setActiveProduct(product);
              setActiveSwatchIdx(swatchIndex);
            }}
            onQuickAdd={(product, swatchIndex) =>
              addProductToBag(
                product,
                product.sizes[0] || 'Standard',
                product.price,
                swatchIndex,
                1,
                '',
                true
              )
            }
            onToggleFavorite={handleToggleFavorite}
          />

          <BundleBuilderSection
            onAddBundle={(bundle) => {
              setCart((prev) =>
                addItemToCart(prev, {
                  productId: 'custom-matching-tech-set',
                  name: bundle.name,
                  categoryLabel: 'Bundles',
                  price: bundle.bundlePrice,
                  image: bundle.image,
                  size: bundle.sizeSummary,
                  colorName: bundle.colorName,
                  colorHex: bundle.colorHex,
                  giftNote: bundle.giftNote || undefined,
                  isBundle: true,
                  bundleItems: bundle.bundleItems,
                  bundleDiscount: bundle.discount,
                })
              );
              setBagOpen(true);
            }}
          />

          <CraftSection />

          <CustomOrderSection
            user={user}
            onRequestCreated={(record) => setCustomOrders((prev) => [record, ...prev])}
            onOpenProfileCustom={() => openProfile('custom')}
          />

          <FaqFooter onOpenProfile={() => openProfile('orders')} />
        </main>

        <ProductModal
          product={activeProduct}
          initialSwatchIndex={activeSwatchIdx}
          isFavorite={
            activeProduct ? favorites.some((f) => f.productId === activeProduct.id) : false
          }
          onClose={() => setActiveProduct(null)}
          onToggleFavorite={handleToggleFavorite}
          onAddToBag={(product, sizeLabel, unitPrice, swatchIndex, qty, giftNote) =>
            addProductToBag(product, sizeLabel, unitPrice, swatchIndex, qty, giftNote, true)
          }
        />

        <BagCheckoutDrawer
          open={bagOpen}
          items={cart}
          user={user}
          isOnline={isOnline}
          onClose={() => setBagOpen(false)}
          onUpdateQty={(key, nextQty) =>
            setCart((prev) => updateCartItemQuantity(prev, key, nextQty))
          }
          onRemoveItem={(key) => setCart((prev) => updateCartItemQuantity(prev, key, 0))}
          onClearCart={() => setCart([])}
          onOrderConfirmed={(order) => setOrders((prev) => [order, ...prev])}
          onOpenTrackOrder={() => openProfile('orders')}
          onSignIn={handleSignIn}
        />

        <OrdersDrawer
          open={profileOpen}
          initialTab={profileTab}
          user={user}
          favorites={favorites}
          orders={orders}
          customOrders={customOrders}
          loading={loadingHistory}
          onClose={() => setProfileOpen(false)}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onRefresh={() => refreshHistory(user)}
          onRemoveFavorite={(productId) => {
            setFavorites((prev) => prev.filter((f) => f.productId !== productId));
            if (user && user.emailVerified) {
              void removeUserFavorite(user, productId);
            }
          }}
          onAddFavoriteToBag={(product, colorName) => {
            const idx = Math.max(
              0,
              product.swatches.findIndex((s) => s.name === colorName)
            );
            addProductToBag(
              product,
              product.sizes[0] || 'Standard',
              product.price,
              idx,
              1,
              '',
              true
            );
            setProfileOpen(false);
          }}
        />

        <AuthSheet
          open={authSheetOpen}
          reason={authSheetReason}
          onClose={() => setAuthSheetOpen(false)}
          onSignIn={handleSignIn}
          onContinueGuest={() => {}}
        />

        {/* Quiet ephemeral feedback toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#3B281E] text-[#FFF9F0] text-xs font-medium shadow-lg animate-fade whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
