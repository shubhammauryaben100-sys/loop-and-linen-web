# Loop & Linen — Handmade Crochet Boutique

A warm, editorial Android storefront for **Loop & Linen**, bringing an Apple-inspired showcase aesthetic in Buttercream, Peach, and Warm Cocoa to handmade crochet laptop covers, earphone cases, hair accessories, and matching tech sets—backed by deferred Google Sign-In, Cloud Firestore sync, a bespoke custom order builder, bundle composer, and shipping status tracker.

## User Review & Critical Decisions

> [!IMPORTANT]
> **Please confirm these details before we start building.**
> - **Confirmed Brand Name**: **Loop & Linen**
> - **Confirmed Color Palette**: **Buttercream, Peach, and Warm Cocoa** (warm light surfaces with WCAG AA-compliant blush-peach accents and grounded espresso-cocoa typography)
> - **Confirmed Accounts & Checkout**: **Guest browsing with deferred Google Sign-In** (Cloud Firestore sync) and a clearly labeled **Demo Checkout** (creates real tracked orders in your profile without charging real cards)
> - **Confirmed Interactive Features**: Search & sort, live yarn color swatch previews, device model size picker for covers, gift note & care guide cards, and a matching tech set bundle builder
> - **Hair Accessory Interpretation**: Your prompt mentioned `"hairlip"`—we've planned this as a **Hair Clips & Ties** collection (floral crochet snap clips, bow barrettes, and silk-soft scrunchies). Let us know if you meant crochet lip balm holders instead, and we can swap or add both!
> - **Firebase Setup Gate**: During the build phase, you will see an AI Studio Firebase consent dialog to provision Firestore and Google Sign-In for your app.
> - **Photography Budget**: To stay within the 5-image generation limit, we will create 1 custom adaptive app icon plus 4 high-resolution studio photographs (hero editorial flat-lay, laptop cover, earphone pouch, and hair accessories) styled in **neutral Oat Linen / off-white yarn** so live `BlendMode.Multiply` color tinting and studio backdrop halos look crisp across every colorway.

---

## 1. Overview & Core Concept

- **What It Does**: A full-featured mobile shopping experience where customers browse curated handmade crochet essentials right away, search and filter by device compatibility, customize colorways and exact device sizes with animated visual previews, compose discounted matching tech bundles, request one-of-a-kind custom pieces, check out seamlessly, save favorites, and track each piece from hook to doorstep.
- **Target Audience / Persona**: Design-conscious students, creatives, and gift shoppers who love tactile, handmade tech accessories presented with the calm polish and effortless clarity of a flagship hardware storefront.
- **Key Value**: Transforms handmade craft shopping from cluttered marketplace listings into a soothing, interactive studio experience with frictionless guest browsing and real cross-device account sync once signed in.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Guest Browsing & Deferred Google Sign-In**:
   - Users land directly on the warm Buttercream **Home Showcase** with zero login friction—they can search products, test yarn swatches, build bundles, and add items to a local guest bag immediately.
   - Tapping **Favorite**, **Proceed to Checkout**, **Submit Custom Order**, or **Profile** prompts a serene **Sign in with Google** sheet. Upon sign-in, any items in the guest bag merge seamlessly into Cloud Firestore alongside the user's synced favorites, custom requests, and order history.
2. **Home Showcase (Apple-Style Editorial Feed)**:
   - Full-bleed hero showcase banner (*"Hand-looped for your everyday tech."*) with soft parallax scroll depth and direct quick-actions.
   - **Compact Search & Sort Bar**: Instant search by product name or device model (e.g., *"MacBook 14"*, *"AirPods 4"*) plus a sort chip (*Featured*, *Price: Low to High*, *Price: High to Low*).
   - Category pill carousel (`All`, `Laptop Covers`, `Earphone Cases`, `Hair Clips & Ties`, `Bundles`).
   - Spotlight carousel of signature pieces with crisp photography, live micro yarn-dot previews, heart favorite toggles, and instant **"Customize"** entry.
   - Interactive **Matching Tech Set Bundle** spotlight card inviting users to pair a laptop sleeve, earphone case, and hair clip for 15% off.
   - Artisan **Care Guide** teaser strip showcasing wash, dry, and fiber-longevity cards.
3. **Interactive Product Detail & Customizer**:
   - Large edge-rounded product studio frame that softly animates its ambient backdrop halo, `BlendMode.Multiply` yarn tint, and badge label when tapping **Live Yarn Swatches** (*Buttercream, Soft Peach, Warm Apricot, Oat Linen, Mocha Cocoa, Dust Rose*).
   - **Device Model Size Picker** tailored by category (e.g., *MacBook Air 13"*, *MacBook Air 15"*, *MacBook Pro 14"*, *MacBook Pro 16"*, *AirPods Pro 2*, *AirPods 4*, *Sony WF-1000XM5*) with automatic fit dimensions and price adjustments.
   - Expandable **Gift Note** composer card (handwritten-style card preview with recipient name and message) and **Care Guide** card (cold hand-wash, flat dry, steam tips, organic combed cotton fiber spec).
   - Edge-to-edge sticky bottom bar (`navigationBarsPadding()`) with animated price readout and **Add to Bag** / **Save** controls.
4. **Matching Tech Set Bundle Builder**:
   - Step-by-step interactive composer: **Step 1** Choose Laptop Sleeve & Model → **Step 2** Choose Earphone Case & Model → **Step 3** Choose Hair Clip/Scrunchie → **Step 4** Sync one yarn colorway across all three or mix & match.
   - Live stacked collage preview, automatic 15% bundle savings calculation, optional gift box note, and one-tap **Add Bundle to Bag**.
5. **Custom Order Request Studio**:
   - Structured, keyboard-aware (`imePadding()`) form to commission bespoke crochet work: Item Category, Device/Dimensions, Desired Yarn Color Chips, Stitch Pattern (*Puffy Daisy*, *Waffle Knit*, *Scallop Shell*, *Minimal Rib*), Target Budget, Preferred Delivery Date, Personal Notes, and an optional **Reference Photo Picker** using the zero-permission Android Photo Picker (`PickVisualMedia`).
   - Selected inspiration photos are compressed and copied into app-private storage (`context.filesDir`) so the thumbnail persists reliably across app restarts, while metadata is synced to Cloud Firestore.
   - Submitting saves the request to Cloud Firestore and surfaces a live status card under **Profile → Custom Requests** (`Submitted` → `Quoted` → `In Progress` → `Ready`).
6. **Bag & Secure Demo Checkout**:
   - Interactive bag with swipe/button quantity steppers, color/model/gift-note summaries, promo/bundle savings line, and clear free-shipping progress bar.
   - Guided checkout screen covering Shipping Address, Delivery Speed (*Standard Studio Mail* vs. *Express Gift Box*), optional handwritten gift message confirmation, and a clearly labeled **Demo Payment** selector (zero real card data stored or charged).
   - **Offline-Aware Feedback**: If the device is offline during Checkout or Custom Order submission, a warm connectivity banner informs the user (*"You're offline — we'll sync your order as soon as you reconnect"*) instead of hanging on a spinner.
   - Order placement animates into a serene confirmation receipt with generated order code, care guide reminder, and one-tap **Track Order** shortcut.
7. **Profile, Favorites & Shipping Status Tracker**:
   - Google account header with avatar, display name, studio membership badge, and Sign Out action (or a clean Sign-In prompt for guests).
   - Segmented tabs for **Favorites** (heart-saved items with quick Add to Bag), **Orders** (live 4-stage animated shipping stepper: *Order Placed* → *Hand-Crocheting* → *Wrapped & Checked* → *Shipped / Delivered* with tracking ID, courier ETA, and interactive care card), and **Custom Requests** (submitted bespoke briefs with persistent local inspiration thumbnails).
   - Adaptive tablet/foldable support switches the bottom `NavigationBar` to a side `NavigationRail` and presents catalog/detail panes side-by-side on wide screens.

### Visual Identity & Theme
- **Aesthetic Direction**: Warm, tactile minimalism—combining Apple Store editorial pacing (generous whitespace, calm hierarchy, studio-lit floating imagery, pill CTAs) with cozy handmade craft warmth.
- **Color Palette & Mood** *(Material 3 Light-First Cozy Theme + Harmonized Warm Dark Cocoa Mode, WCAG AA Verified)*:
  - Light Surface / Background: **Buttercream** (`#FFF9F0`) and **Warm Cream Card** (`#FFF3E4`)
  - Elevated Container: **Soft Linen** (`#FCECD8`) with delicate cocoa hairline borders (`#E8D5C0`)
  - Primary Accent: **Soft Peach** (`#E89D7A`) paired strictly with **Roasted Espresso** (`#3B281E`) on-primary text/icons for high contrast; **Deep Apricot Press** (`#C97450`) for active states and links
  - Secondary Accent: **Warm Cocoa** (`#6E4F3A`) & **Roasted Espresso Text** (`#3B281E`)
  - Muted Metadata & Outlines: **Toasted Taupe** (`#876A56`)
  - Status Tones: **Matcha Sage** (`#6E8F6B`) for Delivered/In Stock, **Honey Butter** (`#D69F4E`) for Hand-Crocheting, **Berry Clay** (`#B5564F`) for errors/alerts.
- **Typography & Hierarchy**:
  - **Display / Editorial Headlines**: *Fraunces* (soft, warm serif with sculptural curves echoing Apple editorial headers and handcrafted softness).
  - **Body / UI / Pricing / Specs**: *Plus Jakarta Sans* (crisp, approachable geometric sans with clear tabular clarity for prices, dimensions, and shipping steps).
  - Bundled locally as static `.ttf` files via `font-util` (no runtime downloadable font dependency).
- **Component Styling & Layout**:
  - Full **Edge-to-Edge** (`enableEdgeToEdge()`) rendering with proper `WindowInsets` (`statusBarsPadding()`, `navigationBarsPadding()`, `imePadding()`).
  - Generous `24.dp`–`28.dp` corner radii on hero/product cards, pill-shaped buttons and category filters, soft tonal elevation instead of heavy drop shadows, and strict `8.dp` spacing grid.
  - Minimum `48.dp × 48.dp` touch targets and descriptive accessibility labels on every icon, swatch, stepper, and chip.
- **Interactive Feedback & Motion**:
  - Native **Predictive Back** gesture support across all nested screens.
  - Spring-based card expansion, smooth color cross-fade (`animateColorAsState`) when switching yarn swatches, staggered `AnimatedVisibility` reveals on scroll/tab switch, animated progress bar fill on the shipping tracker, ripple feedback on all interactive surfaces, and custom warm-illustrated empty states for empty bag, favorites, and orders.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Guest Browsing + Deferred Google Sign-In with Cloud Firestore**
  - *Chosen Approach*: Let users explore the catalog, customize items, and build a local guest bag immediately; trigger Jetpack `CredentialManager` (`GetSignInWithGoogleOption`) only when saving favorites, checking out, submitting custom orders, or opening Profile, then merge guest bag items into Cloud Firestore.
  - *Why*: Eliminates early sign-in drop-off while still delivering real cross-device cloud sync for authenticated users.
- **Decision 2: Demo Checkout Without Live Card Processing**
  - *Chosen Approach*: Build a complete, realistic multi-step checkout flow with shipping validation, delivery options, and gift-note confirmation that records real tracked order documents in Firestore with a prominent **"Demo Checkout — No real payment charged"** badge.
  - *Why*: Allows full end-to-end testing of checkout, receipts, and shipping tracking immediately without requiring merchant keys, Stripe accounts, or handling sensitive PCI payment data.
- **Decision 3: Neutral-Base Studio Photography + Live Yarn Swatch Tinting**
  - *Chosen Approach*: Generate 4 cohesive, high-resolution crochet photographs in neutral **Oat Linen / off-white** yarn, then apply smooth `BlendMode.Multiply` tinting, animated studio backdrop halos, and color-matched material badges rather than generating 20+ static variants.
  - *Why*: Respects the 5-image generation limit while ensuring both light (Buttercream) and dark (Mocha Cocoa) swatches look clean and natural.
- **Decision 4: Persistent Local Thumbnails via Android Photo Picker**
  - *Chosen Approach*: Use the zero-permission `PickVisualMedia` contract to select an inspiration photo, compress and copy a local thumbnail into `context.filesDir`, and store the filename/note metadata in Firestore.
  - *Why*: Keeps the app fully Google Play policy compliant with zero broad storage permissions, avoids unsupported Firebase Storage dependencies, and prevents broken `content://` URIs after app restarts.
- **Decision 5: Local Bundled Fonts & Coil Async Images**
  - *Chosen Approach*: Bundle *Fraunces* and *Plus Jakarta Sans* locally and decode raster images asynchronously with Coil.
  - *Why*: Guarantees crisp offline rendering, smooth 60fps scrolling, and avoids runtime network font failures.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Diagram

```text
┌────────────────────────────────────────────────────────────────────────┐
│                           Presentation Layer                           │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Type-Safe Navigation Compose (@Serializable Routes)             │  │
│  │  Adaptive Shell (NavBar / NavRail) + Predictive Back + AuthSheet │  │
│  │  ┌─────────┬──────────┬──────────┬───────────┬────────────────┐  │  │
│  │  │  Shop   │  Bundle  │  Custom  │  Bag &    │    Profile     │  │  │
│  │  │ &Detail │ Builder  │  Order   │ Checkout  │   & Tracker    │  │  │
│  │  └────┬────┴────┬─────┴────┬─────┴─────┬─────┴───────┬────────┘  │  │
│  └───────┼─────────┼──────────┼───────────┼─────────────┼───────────┘  │
│          ▼         ▼          ▼           ▼             ▼              │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Feature-Scoped ViewModels (StateFlow<UiState>)                   │  │
│  │ CatalogVM • BundleVM • CustomOrderVM • BagCheckoutVM • ProfileVM │  │
│  └──────────────────────────────┬───────────────────────────────────┘  │
└─────────────────────────────────┼──────────────────────────────────────┘
                                  │
┌─────────────────────────────────▼──────────────────────────────────────┐
│                         Data & Integration Layer                       │
│  ┌──────────────────────┐              ┌────────────────────────────┐  │
│  │ Curated Catalog &    │              │   FirebaseAuthRepository   │  │
│  │ Care Guide Registry  │              │  CredentialManager Google  │  │
│  │ (Products, Swatches, │              └─────────────┬──────────────┘  │
│  │  Device Fit Tables)  │                            │                 │
│  └──────────────────────┘              ┌─────────────▼──────────────┐  │
│  ┌──────────────────────┐              │  FirestoreShopRepository   │  │
│  │ Local Thumbnail &    │              │ (Custom Database Instance) │  │
│  │ Guest Bag Store      │              │  Favorites • Bag • Orders  │  │
│  └──────────────────────┘              │     • Custom Requests      │  │
│                                        └─────────────┬──────────────┘  │
└──────────────────────────────────────────────────────┼─────────────────┘
                                                       │
┌──────────────────────────────────────────────────────▼─────────────────┐
│                 Cloud Firestore (Per-User Security Rules)              │
│   /users/{uid}/favorites/{itemId}   /users/{uid}/bag/{lineId}          │
│   /users/{uid}/orders/{orderId}     /users/{uid}/customOrders/{reqId}  │
└────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **CatalogItem (Curated Static Registry)**: Product ID, title, category (`LAPTOP_COVER`, `EARPHONE_CASE`, `HAIR_ACCESSORY`, `BUNDLE`), base price, description, fiber specs, care tips, supported yarn swatches, and device model size options with price deltas.
- **FavoriteRecord** (`/users/{uid}/favorites/{productId}`): Product ID, preferred yarn colorway ID, device model label, and server timestamp.
- **BagLineItem** (`/users/{uid}/bag/{lineId}` + local guest fallback): Product ID (or `BUNDLE`), selected colorway(s), device model(s), quantity, unit price, optional gift note text, bundle component breakdown, and server timestamp.
- **OrderRecord** (`/users/{uid}/orders/{orderId}`): Order number, line item summaries, subtotal, bundle discount, shipping fee, total, shipping address, delivery speed, optional gift note, `shippingStatus` (`ORDER_PLACED`, `CROCHETING`, `WRAPPED`, `SHIPPED`, `DELIVERED`), simulated tracking number, ETA string, and server timestamps.
- **CustomOrderRequest** (`/users/{uid}/customOrders/{requestId}`): Category, target device/size notes, selected yarn colors, stitch pattern, budget estimate, target date, recipient/gift note, attached inspiration photo label + local `filesDir` thumbnail path, `requestStatus` (`SUBMITTED`, `QUOTED`, `IN_PROGRESS`, `READY`), and server timestamps.
- **UserProfile State**: Authenticated UID (or `Guest`), display name, email, and photo URL sourced from Firebase Auth.

### Interactive Component & State Mapping
- **Deferred Sign-In & Account Scoping**: Silent auto sign-in runs once at startup; if unauthenticated, the app enters Guest Mode. Signing in via the on-demand `AuthSheet` merges local guest bag items into `/users/{uid}/bag` and scopes personalized Firestore listeners cleanly via `key(uid)`.
- **Search, Sort, Category Filter & Favorite Heart (`CatalogViewModel`)**: Query text, sort mode, and category pills filter the catalog reactively; tapping the heart prompts sign-in for guests or toggles `/users/{uid}/favorites/{productId}` optimistically with snackbar error recovery.
- **Product Customizer & Care Cards (`CatalogViewModel`)**: Swatch circles mutate `selectedColorwayId` (driving animated swatch preview & price summary), device chips update `selectedModelId`, the gift note toggle validates message length (max 180 chars), and care guide accordions expand smoothly with fiber care tips.
- **Bundle Builder Flow (`BundleViewModel`)**: Step progress state holds selections for laptop sleeve, earphone case, and hair accessory; calculates live 15% discount only when all three slots are populated; persists as a single structured bundle line item in the guest or Firestore bag.
- **Custom Order Form (`CustomOrderViewModel`)**: Real-time field validation checks required category, description, valid budget, and delivery window; saves a compressed local thumbnail to `context.filesDir`; writes a `CustomOrderRequest` document via `FieldValue.serverTimestamp()` (or prompts sign-in first for guests). Shows inline success receipt and navigates cleanly to **Profile → Custom Requests**.
- **Checkout & Shipping Tracker (`BagCheckoutViewModel` & `ProfileViewModel`)**: Validates recipient name, street address, city, postal code, and shipping tier; monitors connectivity state to surface offline banners gracefully; creates an `OrderRecord` with initial `ORDER_PLACED` status and clears the user's bag items in a coordinated batch write. Orders render a live 4-stage shipping progress timeline with a **"Refresh Studio Status"** control and a clearly labeled **"Preview Next Shipping Stage"** helper for testing the live tracker animation.

### Key Sequences, Security & Testing Strategy
- **Strict Per-User Security Rules**: Every Firestore collection resides under `/users/{userId}/...` with `request.auth.uid == userId` ownership checks, explicit field schema validation, server-timestamp checks (`<= request.time`), and length/range bounds for gift notes, prices, quantities, and custom request descriptions.
- **Automated Verification**:
  - **Firestore Security Rule Tests**: JS emulator unit tests covering unauthenticated denial, cross-user denial, and valid/invalid payloads before deployment.
  - **Unit Tests**: JVM unit tests covering the 15% Bundle Builder discount calculation, search/sort filtering, and Checkout/Custom Order form validation.
  - **Compose UI Tests**: Instrumented UI tests verifying the core **Browse → Customize Swatch → Add to Bag → Demo Checkout** happy path.
- **Safe Error Handling**: All Firestore reads and writes return typed `Result<T>` / `UiState.Error` states (re-throwing pure `CancellationException`) so the app never crashes silently on transient network or permission errors.