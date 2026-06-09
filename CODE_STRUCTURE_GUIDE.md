# Code Structure Guide - Design & API Architecture

> **⚠️ OUTDATED (May 2026):** This guide describes an older **Motive Crew** team-management app. The current codebase is an **e-commerce grocery delivery app (Rageed/Ragheed)**.  
> **For AI assistants and up-to-date architecture, use [`AI_PROJECT_GUIDE.md`](./AI_PROJECT_GUIDE.md) instead.**

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Project Structure](#project-structure)
3. [API Service Architecture](#api-service-architecture)
4. [Design System & Theming](#design-system--theming)
5. [State Management](#state-management)
6. [Navigation Structure](#navigation-structure)
7. [Component Patterns](#component-patterns)
8. [Hook Patterns for API Calls](#hook-patterns-for-api-calls)
9. [Key Design Patterns](#key-design-patterns)

---

## 🎯 Project Overview

**Rageed** (Motive Crew) is a React Native mobile application for managing:
- Social events and activities
- Team contributions and expenses
- Monthly collections
- Announcements and corporate feed
- Polls and voting
- Member management

**Tech Stack:**
- React Native 0.82.1
- TypeScript
- React Navigation (Drawer + Stack + Bottom Tabs)
- TanStack React Query (data fetching)
- Axios-like custom API client
- AsyncStorage (token persistence)
- React Context (Auth & Theme)

---

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── feed/           # Feed-specific components
│   ├── LoadingComponent.tsx
│   └── ToastConfig.tsx
├── context/            # React Context providers
│   ├── AuthContext.tsx
│   └── ThemeContext.tsx
├── hooks/             # Custom React hooks (API data fetching)
│   ├── useDashboard.ts
│   ├── useEvents.ts
│   ├── useCurrentUser.ts
│   └── ...
├── navigation/        # Navigation configuration
│   ├── MainNavigator.tsx
│   ├── DrawerNavigator.tsx
│   ├── AuthNavigator.tsx
│   └── CustomDrawerContent.tsx
├── screens/           # Screen components
│   ├── LoginScreen.tsx
│   ├── HomeScreen.tsx
│   └── ...
├── services/          # API and external services
│   ├── api.ts         # Main API client
│   └── upload.ts
├── theme/             # Design system
│   ├── colors.ts
│   └── themes.ts
├── types/             # TypeScript type definitions
└── utils/             # Utility functions
```

---

## 🔌 API Service Architecture

### Core API Client (`src/services/api.ts`)

The app uses a **custom API client** that mimics axios but uses native `fetch` to avoid React Native issues with chunked transfer encoding.

#### Key Features:

1. **Base URL Configuration**
   ```typescript
   // Automatically switches between dev/prod
   const API_BASE_URL = getBaseURL();
   // Production: https://motive-crew-backend-production.up.railway.app
   ```

2. **Authentication Headers**
   ```typescript
   // Automatically adds Bearer token from AsyncStorage
   private async getHeaders() {
     const token = await AsyncStorage.getItem('token');
     if (token) {
       headers.Authorization = `Bearer ${token}`;
     }
   }
   ```

3. **HTTP Methods**
   - `api.get(url, config)` - GET requests with query params
   - `api.post(url, data, config)` - POST requests (supports FormData)
   - `api.put(url, data, config)` - PUT requests
   - `api.patch(url, data, config)` - PATCH requests
   - `api.delete(url, config)` - DELETE requests

4. **Error Handling**
   - Automatic Toast notifications on errors
   - Network error detection
   - Response body parsing with fallbacks
   - Detailed logging for debugging

5. **Response Format**
   ```typescript
   {
     data: T,           // Response body
     status: number,    // HTTP status
     statusText: string,
     headers: Headers,
     config: { url }
   }
   ```

#### Example Usage:
```typescript
// In a hook or component
const response = await api.get('/api/v1/dashboard', {
  params: { month: 1, year: 2024 }
});

const dashboardData = response.data;
```

---

## 🎨 Design System & Theming

### Color System (`src/theme/colors.ts`)

```typescript
export const colors = {
  primary: '#19b5fe',      // Blue
  secondary: '#faa74a',    // Orange
  white: '#ffffff',
  black: '#000000',
  gray: '#8E8E93',
  lightGray: '#E5E5EA',
  darkGray: '#3A3A3C',
  success: '#34C759',
  error: '#FF3B30',
  warning: '#FF9500',
  info: '#007AFF',
};
```

### Theme Context (`src/context/ThemeContext.tsx`)

**Features:**
- Light/Dark mode support
- System theme detection
- Persistent theme preference (AsyncStorage)
- Dynamic theme switching

**Usage:**
```typescript
const { theme, toggleTheme } = useTheme();
const palette = theme.colors;

// Access theme colors
<View style={{ backgroundColor: palette.background }}>
  <Text style={{ color: palette.text }}>Hello</Text>
</View>
```

### Design Patterns in Screens

#### 1. **Gradient Backgrounds** (LoginScreen)
```typescript
<LinearGradient
  colors={['#0F67FE', '#FC8C4C']}
  start={{x: 0, y: 0}}
  end={{x: 1, y: 1}}
>
  {/* Content */}
</LinearGradient>
```

#### 2. **Animated Components**
- Uses `react-native-reanimated` and `Animated` API
- Spring animations for interactions
- Stagger animations for sequential elements

#### 3. **Card-Based Layout**
- Rounded corners (12-32px)
- Shadow/elevation for depth
- Border styling for definition

#### 4. **Icon System**
- `react-native-vector-icons` (MaterialIcons, Feather)
- Consistent sizing (16-32px)
- Color theming

---

## 🔄 State Management

### 1. **React Query** (Server State)

Used for all API data fetching with automatic:
- Caching
- Refetching
- Loading states
- Error handling
- Background updates

**Setup in App.tsx:**
```typescript
const queryClient = new QueryClient();
<QueryClientProvider client={queryClient}>
  {/* App */}
</QueryClientProvider>
```

### 2. **React Context** (Client State)

#### AuthContext (`src/context/AuthContext.tsx`)
- Manages authentication state
- Token storage (AsyncStorage)
- Login/Signup/Logout functions
- Auto-checks auth status on app start

**Usage:**
```typescript
const { isAuthenticated, login, logout } = useAuth();
```

#### ThemeContext (`src/context/ThemeContext.tsx`)
- Theme preference management
- System theme detection
- Theme switching

---

## 🧭 Navigation Structure

### Navigation Hierarchy

```
App.tsx
└── MainNavigator (Root Stack)
    ├── Auth (AuthNavigator)
    │   ├── Login
    │   ├── Signup
    │   └── TeamSelection
    └── Main (DrawerNavigator)
        ├── Home (BottomTabNavigator)
        ├── MonthlyCollection
        ├── Activities
        ├── Expenses
        ├── Summary
        ├── MembersList
        ├── Polls
        ├── Notifications
        ├── Profile
        └── Settings
```

### Navigation Types

1. **Stack Navigator** - Screen transitions
2. **Drawer Navigator** - Side menu navigation
3. **Bottom Tab Navigator** - Tab-based navigation

### Custom Drawer (`CustomDrawerContent.tsx`)

- User profile header
- Sectioned menu items (Main/Settings)
- Role-based menu items (Admin-only)
- Gradient header design
- Theme-aware styling

---

## 🧩 Component Patterns

### 1. **LoadingComponent** (`src/components/LoadingComponent.tsx`)

Reusable loading indicator with:
- Overlay mode (Modal)
- Custom messages
- Theme-aware styling
- Optional icon support

**Usage:**
```typescript
<LoadingComponent
  message="Loading dashboard..."
  overlay={true}
  showIcon={false}
/>
```

### 2. **Screen Components Pattern**

Typical screen structure:
```typescript
const ScreenName: React.FC = () => {
  // 1. Hooks (data fetching, navigation, theme)
  const { data, isLoading } = useCustomHook();
  const { theme } = useTheme();
  const navigation = useNavigation();
  
  // 2. Memoized styles
  const styles = useMemo(() => createStyles(theme), [theme]);
  
  // 3. Handlers
  const handleAction = () => { /* ... */ };
  
  // 4. Render helpers
  const renderItem = ({ item }) => { /* ... */ };
  
  // 5. Early returns (loading, error)
  if (isLoading) return <LoadingComponent />;
  if (error) return <ErrorView />;
  
  // 6. Main render
  return (
    <ScrollView style={styles.container}>
      {/* Content */}
    </ScrollView>
  );
};
```

### 3. **Toast Notifications**

Using `react-native-toast-message`:
```typescript
Toast.show({
  type: 'success', // 'error' | 'info' | 'success'
  text1: 'Title',
  text2: 'Message',
});
```

---

## 🪝 Hook Patterns for API Calls

### Standard Hook Structure

All data-fetching hooks follow this pattern:

```typescript
// src/hooks/useDashboard.ts
export const useDashboard = (params?: {month?: number; year?: number}) =>
  useQuery<DashboardData, Error>({
    queryKey: ['dashboard', params?.month, params?.year],
    queryFn: async (): Promise<DashboardData> => {
      const response = await api.get('/api/v1/dashboard', {
        params: { month: params?.month, year: params?.year }
      });
      
      // Handle response structure
      let responseData = response.data;
      if (responseData?.data) {
        responseData = responseData.data; // Unwrap nested data
      }
      
      return responseData;
    },
    retry: 1,
  });
```

### Hook Features:

1. **Query Keys** - Unique identifiers for caching
   ```typescript
   queryKey: ['events', filters.status, filters.type, filters.page]
   ```

2. **Type Safety** - Full TypeScript support
   ```typescript
   useQuery<DashboardData, Error>({ ... })
   ```

3. **Error Handling** - Graceful fallbacks
   ```typescript
   // Returns default data instead of throwing
   return defaultDashboardData;
   ```

4. **Response Parsing** - Handles various backend formats
   ```typescript
   // Backend may return: { data: {...} } or directly {...}
   const data = response.data.data ?? response.data;
   ```

### Available Hooks:

- `useDashboard()` - Dashboard summary data
- `useEvents(filters)` - Events list with filters
- `useCurrentUser()` - Current user profile
- `useMembers()` - Team members list
- `useExpenses()` - Expenses data
- `useMonthlyCollection()` - Collection data
- `useAnnouncements()` - Announcements
- `useCorporateFeed()` - Feed posts
- `usePolls()` - Polls and votes
- `useNotifications()` - User notifications

### Using Hooks in Components:

```typescript
const HomeScreen = () => {
  // Fetch data
  const { data, isLoading, error, refetch } = useDashboard();
  
  // Access nested data
  const summary = data?.summary;
  const upcomingEvent = data?.upcomingEvent;
  
  // Handle loading/error states
  if (isLoading) return <LoadingComponent />;
  if (error) return <ErrorView />;
  
  // Pull-to-refresh
  <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
  
  return (/* UI */);
};
```

---

## 🎯 Key Design Patterns

### 1. **Separation of Concerns**

- **Services** (`api.ts`) - API communication
- **Hooks** (`use*.ts`) - Data fetching logic
- **Screens** - UI and user interactions
- **Components** - Reusable UI pieces
- **Context** - Global state management

### 2. **Type Safety**

- TypeScript interfaces for all API responses
- Type-safe navigation with `RootStackParamList`
- Typed hooks with generics

### 3. **Error Resilience**

- Default data fallbacks in hooks
- Network error detection
- User-friendly error messages
- Retry mechanisms

### 4. **Performance Optimizations**

- `useMemo` for expensive computations
- `useCallback` for stable function references
- React Query caching
- Image optimization with `resolveAssetUrl`

### 5. **Accessibility**

- Safe area handling (`SafeAreaView`, `useSafeAreaInsets`)
- Keyboard avoidance (`KeyboardAvoidingView`)
- Touch target sizes (`hitSlop`)

### 6. **Consistent Styling**

- Theme-based color system
- Consistent spacing (8px grid)
- Reusable style functions
- Platform-specific adjustments

---

## 📝 API Endpoint Patterns

### Common Endpoints:

```
POST   /api/v1/auth/login
POST   /api/v1/auth/signup
GET    /api/v1/dashboard?month=1&year=2024
GET    /api/v1/events?status=upcoming&page=0&size=50
GET    /api/v1/members
GET    /api/v1/expenses
GET    /api/v1/collections
GET    /api/v1/announcements
GET    /api/v1/feed
GET    /api/v1/polls
GET    /api/v1/notifications
```

### Response Format:

Most endpoints return:
```typescript
{
  statusCode: number,
  message: string,
  error: boolean,
  data: { /* actual data */ }
}
```

Or directly:
```typescript
{ /* actual data */ }
```

The hooks handle both formats automatically.

---

## 🔐 Authentication Flow

1. **Login** (`LoginScreen.tsx`)
   ```typescript
   await login(email, password);
   // → Calls api.post('/api/v1/auth/login')
   // → Stores token in AsyncStorage
   // → Updates AuthContext
   // → Navigates to Main app
   ```

2. **Token Management**
   - Stored in AsyncStorage (`token` key)
   - Automatically added to API requests
   - Checked on app startup
   - Removed on logout

3. **Protected Routes**
   - `MainNavigator` checks `isAuthenticated`
   - Redirects to Auth if not logged in

---

## 🎨 UI Component Examples

### Input Field (LoginScreen pattern):
```typescript
<Animated.View style={[styles.inputWrapper, { /* focus styles */ }]}>
  <Feather name="mail" size={20} color={colors.primary} />
  <TextInput
    style={styles.input}
    value={email}
    onChangeText={setEmail}
    onFocus={() => handleFocus('email')}
  />
</Animated.View>
```

### Card Component (HomeScreen pattern):
```typescript
<TouchableOpacity style={styles.summaryCard} onPress={handlePress}>
  <Text style={styles.cardIcon}>💰</Text>
  <Text style={styles.cardValue}>{value}</Text>
  <Text style={styles.cardTitle}>{title}</Text>
</TouchableOpacity>
```

### Button with Gradient:
```typescript
<TouchableOpacity onPress={handleAction}>
  <LinearGradient
    colors={['#0F67FE', '#2D9CFF', '#FC8C4C']}
    style={styles.button}
  >
    <Text style={styles.buttonText}>Action</Text>
  </LinearGradient>
</TouchableOpacity>
```

---

## 🚀 Best Practices Observed

1. ✅ **Consistent error handling** across all API calls
2. ✅ **Type safety** with TypeScript
3. ✅ **Separation of concerns** (hooks, services, components)
4. ✅ **Reusable components** (LoadingComponent, etc.)
5. ✅ **Theme-aware styling** throughout
6. ✅ **Loading states** for all async operations
7. ✅ **Pull-to-refresh** on list screens
8. ✅ **Safe area handling** for all screens
9. ✅ **Accessibility considerations** (hitSlop, etc.)
10. ✅ **Performance optimization** (memoization, caching)

---

## 📚 Additional Resources

- **React Query Docs**: https://tanstack.com/query/latest
- **React Navigation**: https://reactnavigation.org/
- **React Native Vector Icons**: https://github.com/oblador/react-native-vector-icons
- **Linear Gradient**: https://github.com/react-native-linear-gradient/react-native-linear-gradient

---

This guide provides a comprehensive overview of the codebase architecture. Each section can be explored in detail by examining the corresponding source files.

