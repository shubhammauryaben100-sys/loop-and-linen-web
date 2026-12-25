import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import type {
  CartItem,
  CustomOrderInput,
  DeliverySpeed,
  FavoriteItem,
  ShippingFormInput,
  StoredCustomOrder,
  StoredOrder,
} from '../types/shop';
import {
  estimateCustomOrderPrice,
  generateReferenceCode,
  mergeGuestAndCloudCart,
} from '../utils/shopLogic';

const LOCAL_ORDERS_KEY = 'loop_linen_guest_orders_v1';
const LOCAL_CUSTOM_KEY = 'loop_linen_guest_custom_v1';
const LOCAL_FAVORITES_KEY = 'loop_linen_favorites_v1';
const LOCAL_CUSTOM_THUMBS_KEY = 'loop_linen_custom_thumbs_v1';

// Also read legacy keys so earlier orders/requests stay visible
const LEGACY_ORDERS_KEY = 'purl_cloud_guest_orders_v1';
const LEGACY_CUSTOM_KEY = 'purl_cloud_guest_custom_v1';

function readLocalList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocalList<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items.slice(0, 25)));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

function readLocalMap(key: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveCustomThumbnailLocal(requestCode: string, dataUrl?: string): void {
  if (!dataUrl) return;
  try {
    const map = readLocalMap(LOCAL_CUSTOM_THUMBS_KEY);
    map[requestCode] = dataUrl;
    window.localStorage.setItem(LOCAL_CUSTOM_THUMBS_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota errors if thumbnail is too large
  }
}

export function attachCustomThumbnails(list: StoredCustomOrder[]): StoredCustomOrder[] {
  const map = readLocalMap(LOCAL_CUSTOM_THUMBS_KEY);
  return list.map((item) => ({
    ...item,
    referenceThumbnailDataUrl: item.referenceThumbnailDataUrl || map[item.requestCode],
  }));
}

export function loadGuestOrders(): StoredOrder[] {
  return [
    ...readLocalList<StoredOrder>(LOCAL_ORDERS_KEY),
    ...readLocalList<StoredOrder>(LEGACY_ORDERS_KEY),
  ];
}

export function loadGuestCustomOrders(): StoredCustomOrder[] {
  const combined = [
    ...readLocalList<StoredCustomOrder>(LOCAL_CUSTOM_KEY),
    ...readLocalList<StoredCustomOrder>(LEGACY_CUSTOM_KEY),
  ];
  return attachCustomThumbnails(combined);
}

export function loadLocalFavorites(): FavoriteItem[] {
  return readLocalList<FavoriteItem>(LOCAL_FAVORITES_KEY);
}

export function saveLocalFavorites(items: FavoriteItem[]): void {
  writeLocalList(LOCAL_FAVORITES_KEY, items);
}

function isTransientOfflineError(error: unknown): boolean {
  const code =
    error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  if (code === 'unavailable') return true;
  if (error instanceof Error) {
    return (
      error.message.includes('the client is offline') ||
      error.message.includes('Could not reach Cloud Firestore backend')
    );
  }
  return false;
}

// ---- Favorites sync (/users/{uid}/favorites/{productId}) ----
export async function fetchUserFavorites(user: User): Promise<FavoriteItem[]> {
  const path = `users/${user.uid}/favorites`;
  try {
    const snap = await getDocs(query(collection(db, 'users', user.uid, 'favorites'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      const updatedAtIso =
        data.updatedAt && typeof data.updatedAt.toDate === 'function'
          ? data.updatedAt.toDate().toISOString()
          : new Date().toISOString();
      return {
        productId: String(data.productId || d.id),
        colorId: String(data.colorId || 'buttercream'),
        colorName: String(data.colorName || 'Buttercream'),
        deviceLabel: String(data.deviceLabel || ''),
        updatedAtIso,
      };
    });
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return loadLocalFavorites();
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserFavorite(user: User, fav: FavoriteItem): Promise<void> {
  const path = `users/${user.uid}/favorites/${fav.productId}`;
  try {
    await setDoc(doc(db, 'users', user.uid, 'favorites', fav.productId), {
      productId: fav.productId.slice(0, 80),
      colorId: fav.colorId.slice(0, 40),
      colorName: fav.colorName.slice(0, 40),
      deviceLabel: fav.deviceLabel.slice(0, 60),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (!isTransientOfflineError(error)) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }
}

export async function removeUserFavorite(user: User, productId: string): Promise<void> {
  const path = `users/${user.uid}/favorites/${productId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'favorites', productId));
  } catch (error) {
    if (!isTransientOfflineError(error)) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

// ---- Guest bag merge into Cloud Firestore (/users/{uid}/bag/{lineId}) ----
export async function syncAndMergeUserBag(user: User, guestItems: CartItem[]): Promise<CartItem[]> {
  const path = `users/${user.uid}/bag`;
  try {
    const snap = await getDocs(query(collection(db, 'users', user.uid, 'bag'), limit(20)));
    const cloudItems: CartItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        key: String(data.key || d.id),
        productId: String(data.productId || ''),
        name: String(data.name || ''),
        categoryLabel: String(data.categoryLabel || ''),
        price: Number(data.price || 0),
        image: String(data.image || ''),
        size: String(data.size || ''),
        colorName: String(data.colorName || ''),
        colorHex: String(data.colorHex || '#F5E8C8'),
        quantity: Number(data.quantity || 1),
        giftNote: data.giftNote ? String(data.giftNote) : undefined,
        isBundle: Boolean(data.isBundle),
        bundleDiscount: data.bundleDiscount ? Number(data.bundleDiscount) : undefined,
      };
    });

    const merged = mergeGuestAndCloudCart(guestItems, cloudItems);
    if (guestItems.length > 0) {
      await Promise.all(
        merged.slice(0, 20).map((item) =>
          setDoc(doc(db, 'users', user.uid, 'bag', safeDocId(item.key)), {
            key: item.key.slice(0, 120),
            productId: item.productId.slice(0, 80),
            name: item.name.slice(0, 100),
            categoryLabel: item.categoryLabel.slice(0, 40),
            price: item.price,
            image: item.image.slice(0, 200),
            size: item.size.slice(0, 60),
            colorName: item.colorName.slice(0, 40),
            colorHex: item.colorHex.slice(0, 20),
            quantity: Math.max(1, Math.min(10, item.quantity)),
            giftNote: (item.giftNote || '').slice(0, 180),
            isBundle: Boolean(item.isBundle),
            bundleDiscount: item.bundleDiscount || 0,
            updatedAt: serverTimestamp(),
          })
        )
      );
    }
    return merged;
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return guestItems;
    }
    // Fail gracefully for bag merge so browsing is never interrupted
    console.warn('Could not merge cloud bag:', error);
    return guestItems;
  }
}

export function safeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100) || 'item';
}

// ---- Orders ----
export async function createOrderRecord(params: {
  user: User | null;
  shipping: ShippingFormInput;
  paymentMethod: 'card_demo' | 'cod';
  cardLast4: string;
  items: CartItem[];
  subtotal: number;
  bundleDiscount: number;
  shippingFee: number;
  tax: number;
  total: number;
  deliverySpeed: DeliverySpeed;
  giftNote?: string;
}): Promise<StoredOrder> {
  const {
    user,
    shipping,
    paymentMethod,
    cardLast4,
    items,
    subtotal,
    bundleDiscount,
    shippingFee,
    tax,
    total,
    deliverySpeed,
    giftNote,
  } = params;
  const orderNumber = generateReferenceCode('LL');
  const trackingNumber = `LLIN-${Math.floor(100000 + Math.random() * 899999)}`;
  const etaLabel =
    deliverySpeed === 'express_gift' ? 'Estimated 2–4 business days' : 'Estimated 4–7 business days';

  const cleanItems = items.slice(0, 20).map((item) => ({
    name: item.name.slice(0, 100),
    size: item.size.slice(0, 60),
    colorName: item.colorName.slice(0, 40),
    price: item.price,
    quantity: item.quantity,
    ...(item.giftNote ? { giftNote: item.giftNote.slice(0, 180) } : {}),
  }));

  const localBase: StoredOrder = {
    id: orderNumber,
    orderNumber,
    userId: user?.uid,
    customerName: shipping.customerName.trim().slice(0, 80),
    customerEmail: shipping.customerEmail.trim().slice(0, 120),
    phone: shipping.phone.trim().slice(0, 24),
    address: shipping.address.trim().slice(0, 180),
    city: shipping.city.trim().slice(0, 80),
    postalCode: shipping.postalCode.trim().slice(0, 20),
    paymentMethod,
    cardLast4: paymentMethod === 'card_demo' ? cardLast4.slice(0, 4) : '',
    deliverySpeed,
    giftNote: (giftNote || '').trim().slice(0, 180),
    trackingNumber,
    etaLabel,
    bundleDiscount,
    items: cleanItems,
    subtotal,
    shipping: shippingFee,
    tax,
    total,
    status: 'confirmed',
    createdAtIso: new Date().toISOString(),
    source: 'local',
  };

  if (user && user.emailVerified) {
    const path = 'orders';
    try {
      const docRef = await addDoc(collection(db, path), {
        orderNumber,
        userId: user.uid,
        customerName: localBase.customerName,
        customerEmail: localBase.customerEmail,
        phone: localBase.phone,
        address: localBase.address,
        city: localBase.city,
        postalCode: localBase.postalCode,
        paymentMethod,
        cardLast4: localBase.cardLast4,
        items: cleanItems,
        subtotal,
        shipping: shippingFee,
        tax,
        total,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ...localBase, id: docRef.id, source: 'cloud' };
    } catch (error) {
      if (!isTransientOfflineError(error)) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }
  }

  const existing = readLocalList<StoredOrder>(LOCAL_ORDERS_KEY);
  writeLocalList(LOCAL_ORDERS_KEY, [localBase, ...existing]);
  return localBase;
}

export async function fetchUserOrders(user: User): Promise<StoredOrder[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const createdAtIso =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString();
        return {
          id: d.id,
          orderNumber: String(data.orderNumber || d.id),
          userId: String(data.userId || user.uid),
          customerName: String(data.customerName || ''),
          customerEmail: String(data.customerEmail || ''),
          phone: String(data.phone || ''),
          address: String(data.address || ''),
          city: String(data.city || ''),
          postalCode: String(data.postalCode || ''),
          paymentMethod: (data.paymentMethod === 'cod' ? 'cod' : 'card_demo') as 'cod' | 'card_demo',
          cardLast4: String(data.cardLast4 || ''),
          items: Array.isArray(data.items) ? data.items : [],
          subtotal: Number(data.subtotal || 0),
          shipping: Number(data.shipping || 0),
          tax: Number(data.tax || 0),
          total: Number(data.total || 0),
          status: (data.status || 'confirmed') as StoredOrder['status'],
          trackingNumber: data.trackingNumber ? String(data.trackingNumber) : `LLIN-${d.id.slice(0, 6).toUpperCase()}`,
          etaLabel: data.etaLabel ? String(data.etaLabel) : 'Estimated 4–7 business days',
          createdAtIso,
          source: 'cloud' as const,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---- Custom Orders ----
export async function createCustomOrderRecord(
  user: User | null,
  input: CustomOrderInput,
  thumbnailDataUrl?: string
): Promise<StoredCustomOrder> {
  const requestCode = generateReferenceCode('CR');
  const estimatedPrice = estimateCustomOrderPrice(input.itemType, input.stitchStyle);

  saveCustomThumbnailLocal(requestCode, thumbnailDataUrl);

  const localBase: StoredCustomOrder = {
    id: requestCode,
    requestCode,
    userId: user?.uid,
    itemType: input.itemType,
    deviceModel: input.deviceModel.trim().slice(0, 80),
    primaryColor: input.primaryColor.trim().slice(0, 40),
    accentColor: input.accentColor.trim().slice(0, 40),
    stitchStyle: input.stitchStyle,
    notes: input.notes.trim().slice(0, 600),
    customerName: input.customerName.trim().slice(0, 80),
    customerEmail: input.customerEmail.trim().slice(0, 120),
    targetDate: input.targetDate.trim().slice(0, 20),
    targetBudget: input.targetBudget?.trim().slice(0, 40),
    referenceImageLabel: input.referenceImageLabel?.trim().slice(0, 80),
    referenceThumbnailDataUrl: thumbnailDataUrl,
    estimatedPrice,
    status: 'submitted',
    createdAtIso: new Date().toISOString(),
    source: 'local',
  };

  if (user && user.emailVerified) {
    const path = 'customOrders';
    try {
      const docRef = await addDoc(collection(db, path), {
        requestCode,
        userId: user.uid,
        itemType: localBase.itemType,
        deviceModel: localBase.deviceModel,
        primaryColor: localBase.primaryColor,
        accentColor: localBase.accentColor,
        stitchStyle: localBase.stitchStyle,
        notes: localBase.notes,
        customerName: localBase.customerName,
        customerEmail: localBase.customerEmail,
        targetDate: localBase.targetDate,
        estimatedPrice,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ...localBase, id: docRef.id, source: 'cloud' };
    } catch (error) {
      if (!isTransientOfflineError(error)) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }
  }

  const existing = readLocalList<StoredCustomOrder>(LOCAL_CUSTOM_KEY);
  writeLocalList(LOCAL_CUSTOM_KEY, [localBase, ...existing]);
  return localBase;
}

export async function fetchUserCustomOrders(user: User): Promise<StoredCustomOrder[]> {
  const path = 'customOrders';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', user.uid),
      limit(25)
    );
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => {
        const data = d.data();
        const createdAtIso =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toISOString()
            : new Date().toISOString();
        return {
          id: d.id,
          requestCode: String(data.requestCode || d.id),
          userId: String(data.userId || user.uid),
          itemType: data.itemType,
          deviceModel: String(data.deviceModel || ''),
          primaryColor: String(data.primaryColor || ''),
          accentColor: String(data.accentColor || ''),
          stitchStyle: data.stitchStyle,
          notes: String(data.notes || ''),
          customerName: String(data.customerName || ''),
          customerEmail: String(data.customerEmail || ''),
          targetDate: String(data.targetDate || ''),
          estimatedPrice: Number(data.estimatedPrice || 0),
          status: (data.status || 'submitted') as StoredCustomOrder['status'],
          createdAtIso,
          source: 'cloud' as const,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
    return attachCustomThumbnails(list);
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
