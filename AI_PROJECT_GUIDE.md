# AI Project Guide — Rageed (Ragheed) Mobile App

> **Purpose:** This document is written for AI coding assistants (Cursor, Copilot, etc.) that need to understand the codebase quickly and make correct changes without reading every file.
>
> **Last reviewed:** May 2026  
> **Important:** `CODE_STRUCTURE_GUIDE.md` is **outdated** (describes a different “Motive Crew” team app). Trust **this file** and the actual source under `src/`.

---

## 1. What This App Is (Business)

| Field | Value |
|--------|--------|
| **App names** | Package: `rageed` · UI brand: **Wikidenia** / **Ragheed** (comments vary) |
| **Type** | React Native **e-commerce** mobile app |
| **Domain** | Online ordering & delivery of **vegetables, groceries, and related products** in **Saudi Arabia** |
| **Legal entity** | Raghed Sole Proprietorship (see `src/cond.md`, policy screens) |
| **Backend** | Laravel-style REST API at `https://raghedapps.com/rageed/public` |

### Core user journeys

1. **Auth** — Email/password login, signup with phone OTP, Google sign-in, forgot/reset password.
2. **Browse** — Home banners, categories, popular deals, product search, product details.
3. **Cart** — Add/update/remove items, view cart tab, calculate totals with shipping method.
4. **Checkout** — Select delivery address (map), delivery time slot, payment method (credit card), final review, place order.
5. **Orders** — Order history, active order bar on home, track order timeline.
6. **Account** — Profile, addresses, credit cards, favorites, notifications, transactions, settings (language, currency, theme).

---

## 2. Tech Stack

| Layer | Technology |
|--------|------------|
| Framework | React Native **0.82.1**, React **19.1.1** |
| Language | TypeScript |
| Navigation | `@react-navigation` — Root Stack → Auth \| Main Drawer → Bottom Tabs + stack screens |
| Server state | **TanStack React Query** v5 |
| HTTP | Custom **fetch** client in `src/services/api.ts` (axios-like API, avoids RN chunked-encoding bugs) |
| Local storage | `@react-native-async-storage/async-storage` |
| i18n | `i18next` + `react-i18next` — **English** and **Arabic** (manual RTL via `LanguageContext`, not `I18nManager.forceRTL`) |
| Push | Firebase Messaging (`@react-native-firebase/messaging`) |
| Maps / location | `react-native-maps`, `react-native-geolocation-service` |
| Auth extras | Google Sign-In |

---

## 3. Repository Layout

```
raghed/                          # repo root (folder name)
├── App.tsx                      # Root: providers, splash, network gate, NavigationContainer
├── index.js                     # RN entry; registers background FCM handler
├── package.json                 # name: "rageed"
├── android/ ios/                # native projects
├── assets/                      # images, icons
└── src/
    ├── components/              # UI building blocks
    │   ├── auth/                # Login/signup inputs, OTP, Google button
    │   ├── cart/                # Cart rows, address/card selectors, order summary
    │   ├── ecommerce/           # ProductCard, BannerCarousel, SearchBar, skeletons
    │   ├── address/             # Address form, delivery pill, map helpers
    │   ├── navigation/          # LuxuryTabBar, DrawerItem
    │   ├── permissions/         # Location/notification permission modals
    │   └── policy/              # Terms/privacy layout components
    ├── config/                  # google.ts, navigationTransitions.ts
    ├── constants/policies/      # Static legal text (en/ar)
    ├── context/                 # Global React state (see §5)
    ├── data/                    # mockEcommerceData, mockProductDetails (types + fallbacks)
    ├── hooks/                   # React Query hooks — one domain per file
    ├── i18n/                    # i18n setup + locales/en.json, ar.json
    ├── navigation/              # MainNavigator, AuthNavigator, DrawerNavigator, BottomTabNavigator
    ├── screens/                 # Full-page views (see §6)
    ├── services/                # API wrappers (cart, orders, address, etc.)
    ├── theme/                   # colors.ts, themes.ts (light/dark)
    ├── types/                   # Navigation param lists, shared types
    └── utils/                   # media URLs, currency format, wishlist, RTL helpers
```

### Files to ignore for feature work

- `*.backup`, `MainNavigator.tsx.backup`, `AuthContext.tsx.backup`, `App.tsx.backup`
- `src/screens/testts.tsx`, `src/services/srore code.tsx` (typo filename)
- `src/screens/HomeScreen.tsx` — legacy dashboard screen; **home tab uses `MainScreen.tsx`**
- `src/hooks/useDashboard.ts` — legacy team-dashboard hook

---

## 4. App Bootstrap (`App.tsx`)

Provider nesting order (outer → inner):

```
QueryClientProvider
  → SafeAreaProvider
    → ThemeProvider
      → LanguageProvider
        → CurrencyProvider
          → AuthProvider
            → NetworkProvider
              → NotificationProvider
                → CartProvider
                  → AppContent + Toast
```

**`AppContent` flow:**

1. `SplashScreen` until animation finishes.
2. If no internet → `NoInternetScreen`.
3. If checking network / auth / language → `LoadingComponent`.
4. Else → single `NavigationContainer` + `MainNavigator`.

Google Sign-In is configured once in `App` via `googleAuthService.configure(GOOGLE_WEB_CLIENT_ID)`.

---

## 5. Global State (Contexts)

| Context | File | Responsibility |
|---------|------|----------------|
| `AuthContext` | `context/AuthContext.tsx` | `isAuthenticated`, `token`, login/signup/OTP/logout, Google auth |
| `CartContext` | `context/CartContext.tsx` | Cart items query, count, invalidate on logout |
| `ThemeContext` | `context/ThemeContext.tsx` | Light/dark theme, persisted preference |
| `LanguageContext` | `context/LanguageContext.tsx` | `en` \| `ar`, `isRTL`, wraps i18n `t()` |
| `CurrencyContext` | `context/CurrencyContext.tsx` | `SAR` \| `USD` \| `JOD`, `formatFromSar()` |
| `NetworkContext` | `context/NetworkContext.tsx` | `isInternetReachable` via NetInfo |
| `NotificationContext` | `context/NotificationContext.tsx` | FCM token, deep-link style navigation refs |

**Auth token storage:** AsyncStorage key `'token'`. API sends `Accept-Language` via `getApiLanguage()` from `src/i18n/index.ts` (synced with `rageed.language.preference` and in-memory i18n).

---

## 6. Navigation Map

```
Root Stack (MainNavigator)
├── Auth → AuthNavigator (Stack)
│   ├── Login
│   ├── Signup
│   ├── ForgotPassword → PasswordResetOTP → ResetPassword
│   └── OTPVerification
└── Main → DrawerNavigator
    ├── Home → BottomTabNavigator
    │   ├── HomeTab      → MainScreen        ← primary shop home
    │   ├── CategoriesTab → CategoriesListScreen
    │   ├── FavoritesTab  → FavoritesScreen
    │   ├── CartTab       → CartScreen
    │   └── ProfileTab    → ProfileScreen
    ├── Notifications
    ├── Search              (hidden from drawer)
    ├── ProductDetails      (hidden)
    ├── Reviews / AddReview (hidden)
    ├── CategoriesList / AllProducts (hidden)
    ├── AboutMe, MyAddress, AddEditAddress, SelectLocation
    ├── MyOrders, CreditCards, AddEditCreditCard, Transactions
    ├── Checkout → FinalReview → TrackOrder
    └── PrivacyPolicyScreen, TermsConditionsScreen
```

**Auth switching:** `MainNavigator` watches `isAuthenticated` and dispatches `CommonActions.reset` to `Auth` or `Main` (iOS uses longer delay to avoid Fabric crashes).

**Types:** All route params are in `src/types/index.ts` (`RootStackParamList`, `AuthStackParamList`, `MainStackParamList`, `BottomTabParamList`).

---

## 7. API Client (`src/services/api.ts`)

- **Base URL:** `https://raghedapps.com/rageed/public` (dev and prod currently point here).
- **Auth header:** `Authorization: Bearer {token}` when token exists.
- **Language header:** `Accept-Language: ar|en`.
- **Methods:** `api.get`, `api.post`, `api.put`, `api.patch`, `api.delete` — return `{ data, status, statusText, headers, config }`.
- **Errors:** Toast via i18n + thrown `Error` with `error.response`.
- **FormData:** Used for avatar upload; `Content-Type` is stripped for multipart.

### Response shape handling (critical for hooks)

Backend responses are **inconsistent**. Hooks typically unwrap in this order:

```typescript
const root = response.data;
const list = root?.data?.data ?? root?.data ?? root;
```

Always check `Array.isArray(...)` before mapping.

### Image URLs

Use `resolveAssetUrl(path)` from `src/utils/media.ts`:

- Absolute URLs pass through.
- `/uploads/...` → `{API_BASE_URL}/api/v1/uploads/...`

---

## 8. API Endpoints (by domain)

### Authentication

| Method | Path | Used in |
|--------|------|---------|
| POST | `/api/auth/login` | AuthContext |
| POST | `/api/auth/signup` | AuthContext |
| POST | `/api/verify-otp` | AuthContext, PasswordResetOTPScreen |
| POST | `/api/generate-otp` | OTP screens, forgot password |
| POST | `/api/auth/reset-password` | ResetPasswordScreen |
| POST | `/api/auth/google-login` or `/api/auth/google` | AuthContext, useGoogleAuth |
| POST | `/api/auth/logout` | AuthContext |

### Catalog & search

| Method | Path | Hook / screen |
|--------|------|----------------|
| GET | `/api/categories` | useCategories |
| GET | `/api/banners` | useBanners |
| GET | `/api/popular-deals` | usePopularDeals |
| GET | `/api/items?id={id}` | useProductDetails |
| GET | `/api/items?category_id=` | useItems, useProductSearch |

### Favorites

| Method | Path | Hook |
|--------|------|------|
| GET | `/api/favorites/list` | useFavorites |
| POST | `/api/favorites/add` | useFavoriteActions |
| DELETE | `/api/favorites/{id}` | useFavoriteActions |

### Cart

| Method | Path | Service |
|--------|------|---------|
| GET | `/api/cart/items` | cartService |
| POST | `/api/cart/add` | cartService |
| PATCH | `/api/cart/update-quantity` | cartService |
| DELETE | `/api/cart/remove` | cartService |
| POST | `/api/cart/total` | cartService (shipping_method_id + items) |

### Orders

| Method | Path | Service |
|--------|------|---------|
| POST | `/api/orders/create` | orderService |
| GET | `/api/orders/list` | orderService |
| GET | `/api/profile/orders` | orderService (active order) |
| GET | `/api/orders/{id}` | orderService |

### Addresses

| Method | Path | addressService |
|--------|------|----------------|
| GET | `/api/addresses/list` | list |
| POST | `/api/addresses/add` | create |
| PATCH | `/api/addresses/update/{id}` | update / set default |
| DELETE | `/api/addresses/delete/{id}` | delete |

### Credit cards

| Method | Path |
|--------|------|
| GET | `/api/credit-cards/list` |
| POST | `/api/credit-cards/add` |
| PATCH | `/api/credit-cards/update/{id}` |
| PATCH | `/api/credit-cards/{id}` (set default) |

### Shipping

| Method | Path |
|--------|------|
| GET | `/api/shipping-methods` |

### Profile & reviews

| Method | Path |
|--------|------|
| GET | `/api/profile` |
| PATCH | `/api/profile/update` |
| GET/POST | `/api/reviews` |

### Notifications (legacy v1 paths still used)

| Method | Path |
|--------|------|
| GET | `/api/v1/notifications` |
| PUT | `/api/v1/notifications/{id}/read` |
| PUT | `/api/v1/notifications/read-all` |
| DELETE | `/api/v1/notifications` or `/{id}` |

---

## 9. Data-Fetching Hooks (React Query)

| Hook | Query key | Endpoint |
|------|-----------|----------|
| `useCategories` | `['categories']` | `/api/categories` |
| `useBanners` | `['banners']` | `/api/banners` |
| `usePopularDeals` | `['popular-deals']` | `/api/popular-deals` |
| `useItems(categoryId)` | `['items', categoryId]` | `/api/items` |
| `useProductDetails(id)` | `['product-details', id]` | `/api/items?id=` |
| `useProductSearch(query)` | search key | `/api/items` |
| `useFavorites` | `['favorites']` | `/api/favorites/list` |
| `useCurrentUser` | `['current-user']` | `/api/profile` |
| `useActiveOrder` | active order key | `/api/profile/orders` |
| `useNotifications` | notifications key | `/api/v1/notifications` |
| Cart (in CartContext) | `['cart', 'items']` | `/api/cart/items` |

**Cart mutations:** `useCartActions` → `cartService` + invalidates `CART_ITEMS_QUERY_KEY`.

**Pattern for new hooks:** Copy `usePopularDeals.ts` or `useCategories.ts` — try/catch, return `[]` on error for list endpoints to avoid white screens.

---

## 10. Key Screens (what each does)

| Screen | Role |
|--------|------|
| `MainScreen` | E-commerce home: banners, categories, deals, active order bar, add-to-cart |
| `CategoriesListScreen` | All categories grid |
| `AllProductsScreen` | Products filtered by `categoryId` |
| `SearchScreen` | Product search |
| `ProductDetailsScreen` | PDP, quantity, add to cart, go to reviews |
| `CartScreen` | Line items, proceed to checkout |
| `CheckoutScreen` | Address + shipping slot + payment selection |
| `FinalReviewScreen` | Order summary before submit |
| `TrackOrderScreen` | Status timeline after order |
| `MyOrdersScreen` | Past orders list |
| `FavoritesScreen` | Wishlist |
| `ProfileScreen` | User menu / settings entry |
| `AboutMeScreen` | Edit profile, avatar, preferences |
| `MyAddressScreen` / `AddEditAddressScreen` / `SelectLocationScreen` | Address CRUD + map |
| `CreditCardsScreen` / `AddEditCreditCardScreen` | Saved cards |
| `LoginScreen` / `SignupScreen` / OTP flows | Auth |
| `NotificationsScreen` | In-app notifications list |
| `PrivacyPolicyScreen` / `TermsConditionsScreen` | Static legal content |

---

## 11. Checkout / Order Flow (implementation)

```
MainScreen / ProductDetails
  → cartService.addToCart
  → CartScreen
  → navigation.navigate('Checkout')
  → select address (addressService), shipping (shippingTimes.ts), payment (creditCards.ts)
  → cartService.calculateTotals({ items, shipping_method_id })
  → FinalReviewScreen
  → orderService.create({ address_id, shipping_method_id, payment_method_id, items })
  → TrackOrderScreen or MyOrdersScreen
```

**Active order:** `useActiveOrder` reads `/api/profile/orders` and filters statuses in `ACTIVE_STATUS_IDS` (1–6). `IncomingOrderBar` on home shows it.

---

## 12. UI & Theming Conventions

- Import theme: `const { theme } = useTheme(); const palette = theme.colors;`
- Colors base: `src/theme/colors.ts`; full palettes: `src/theme/themes.ts`
- Styles: prefer `useMemo(() => createStyles(theme), [theme])` per screen
- Icons: `react-native-vector-icons` / `MaterialIcons`
- Toasts: `react-native-toast-message` + `src/components/ToastConfig.tsx`
- Loading overlay: `LoadingComponent`
- RTL: use `isRTL` from `LanguageContext` for layout direction, not only `I18nManager`
- Translations: keys in `src/i18n/locales/en.json` and `ar.json`; use `useTranslation()` → `t('key')`

---

## 13. Firebase & Permissions

- Setup notes: `FIREBASE_SETUP.md`
- Background handler: `src/services/backgroundMessageHandler.ts` (registered in `index.js`)
- Permission modals: `src/components/permissions/`
- Notification navigation: `setNotificationNavigationRef` in `NotificationContext`

---

## 14. Common Tasks for AI Agents

| Task | Start here |
|------|------------|
| New API endpoint | `src/services/*.ts` + matching `src/hooks/use*.ts` |
| New screen | `src/screens/` + register in `DrawerNavigator` or `AuthNavigator` + add to `src/types/index.ts` |
| Cart bug | `cart.ts`, `CartContext.tsx`, `useCartActions.ts`, `CartScreen.tsx` |
| Auth bug | `AuthContext.tsx`, `AuthNavigator.tsx`, relevant auth screen |
| Translation | `src/i18n/locales/en.json` + `ar.json` |
| Navigation param | `src/types/index.ts` first, then screen `route.params` |
| Price display | `CurrencyContext` + `formatCurrency.ts` (amounts often stored in SAR) |
| Image not loading | `resolveAssetUrl` in `utils/media.ts` |
| iOS nav crash after login | `MainNavigator.tsx` reset delays; `AuthContext` `applyAuthStateSafely` |

---

## 15. Environment & Run Commands

```bash
npm install
npm start          # Metro
npm run android
npm run ios        # requires: cd ios && bundle exec pod install
```

- Node: `>=20` (see `package.json` engines)
- Android package: `com.rageed` (see `android/app/src/main/java/com/rageed/`)

---

## 16. Naming & Spelling Notes (avoid confusion)

| Term in repo | Meaning |
|--------------|---------|
| `rageed` | npm package / native app id |
| `raghed` | folder name, API host `raghedapps.com` |
| Wikidenia | Comment in `App.tsx` |
| Ragheed | Legal/branding in policies (`cond.md`) |
| `discount_persantage` | API typo — preserved in types |

---

## 17. When Editing Code — Rules

1. **Minimize scope** — Match existing patterns in the nearest file.
2. **Do not trust `CODE_STRUCTURE_GUIDE.md`** for business logic (team/events/expenses are wrong).
3. **Unwrap API responses defensively** — see §7.
4. **Invalidate React Query** after mutations (cart, favorites).
5. **Register new routes** in `types/index.ts` and the correct navigator.
6. **Add i18n keys** for user-visible strings (both `en` and `ar`).
7. **Use `resolveAssetUrl`** for any server-relative image path.
8. **Do not commit** unless the user asks.

---

## 18. Quick Reference — Service Files

| File | Domain |
|------|--------|
| `api.ts` | HTTP client |
| `cart.ts` | Cart CRUD + totals |
| `orders.ts` | Create, list, detail, active |
| `address.ts` | Delivery addresses |
| `creditCards.ts` | Payment cards |
| `shippingTimes.ts` | Delivery slots |
| `reviews.ts` | Product reviews |
| `googleAuth.ts` | Google Sign-In |
| `notificationService.ts` | FCM |
| `currencyService.ts` | FX rates for display |
| `upload.ts` | File uploads |
| `legalDocuments.ts` | Policy fetch helpers |
| `permissions.ts` | OS permission helpers |

---

*End of AI Project Guide. For human onboarding, also see `FIREBASE_SETUP.md`, `NAVIGATION_IMPROVEMENTS.md`, and legal text in `src/cond.md`.*
