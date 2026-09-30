# AIRBNB DIAGNOSTIC REPORT
Generated: 2026-07-07T20:03:22.866Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━


## 1. PROJECT STRUCTURE

### 1a. Root directory layout
DIR  .agents
FILE .env.example
FILE .env.local
FILE .env.local.example
FILE .env.production.template
FILE .eslintrc.color-system.js
FILE .gitattributes
DIR  .github
FILE .gitignore
DIR  .idea
DIR  .next-final
FILE AUDIT_EXECUTIVE_SUMMARY.md
FILE BACKEND_INTEGRATION_GUIDE.md
DIR  bnb-backend
DIR  bnb-mobile
DIR  brain
FILE COMBINED_MARKDOWN.md
FILE CONTRIBUTING.md
FILE DEPLOYMENT.md
FILE DEPLOYMENT_PACKAGE_INDEX.md
FILE DEPLOYMENT_READY.md
FILE DEPLOYMENT_RUNBOOK.md
FILE DEPLOY_QUICK_START.md
FILE docker-compose.yml
FILE Dockerfile
DIR  docs
FILE ENVIRONMENT_SETUP.md
FILE eslint.config.js
FILE FEATURE_PERMISSIONS.md
FILE FINAL_SUMMARY.md
FILE GIT_COMMIT_MESSAGE.md
FILE IMPLEMENTATION_COMPLETE.md
FILE IMPLEMENTATION_COMPLETE_PASSWORD_SYSTEM.md
FILE IMPLEMENTATION_SUMMARY.md
FILE IMPLEMENTATION_SUMMARY_PHASE3.md
DIR  infra
DIR  k8s
FILE lighthouserc.json
FILE LOGIN_FLOWS_REAL_WORLD.md
FILE MESSAGING_API.md
FILE MESSAGING_IMPLEMENTATION.md
FILE middleware-old.ts
FILE middleware.ts
FILE next-env.d.ts
FILE next.config.js
FILE OPTIONAL_FEATURES.md
FILE package-lock.json
FILE package.json
FILE PASSWORD_CHANGE_SYSTEM.md
DIR  perf
DIR  platform-tools
DIR  playwright-report
FILE playwright.config.ts
FILE postcss.config.js
FILE PROGRESS_MAP.md
DIR  public
FILE QUICK_DEPLOYMENT_GUIDE.md
FILE QUICK_START_DEPLOYMENT.md
FILE QUICK_START_PASSWORD_TESTING.md
FILE railway.toml
FILE README.md
FILE ROUTING_FIX_TECHNICAL.md
FILE scratch-audit.ts
DIR  scripts
FILE SECURITY_AND_GIT_SETUP.md
FILE SECURITY_AUDIT.md
FILE SECURITY_VERIFICATION_COMPLETE.md
DIR  shared
DIR  src
FILE START_HERE.md
FILE SUPER_ADMIN_ASSESSMENT.md
FILE SUPER_ADMIN_IMPLEMENTATION_COMPLETE.md
FILE SUPER_ADMIN_TESTING_GUIDE.md
FILE tailwind.config.js
FILE temp.txt
DIR  test-results
FILE test.css
FILE TESTING_CHECKLIST.md
DIR  tests
FILE tmp-dev.out.log
FILE TROUBLESHOOTING.md
FILE tsconfig.json
FILE tsconfig.tsbuildinfo
FILE vercel.json
FILE verify-search-bar.spec.ts
FILE vitest.config.ts

### 1b. Frontend src/ depth-2 tree
📁 app/
  📁 about/
    📄 page.tsx
  📁 accessibility/
    📄 page.tsx
  📁 admin/
    📁 ai/
    📁 ai-tools/
    📁 analytics/
    📁 archives/
    📁 assets/
    📁 audit/
    📁 bookings/
    📁 checkin-monitor/
    📁 clients/
    📁 content/
    📁 dashboard/
    📁 expenses/
    📄 layout.tsx
    📁 login/
    📁 login-hidden/
    📁 marketing/
    📄 page.tsx
    📁 payments/
    📁 register/
    📁 reports/
    📁 reviews/
    📁 security/
    📁 settings/
    📁 team/
    📁 users/
  📁 aircover/
    📄 page.tsx
  📁 amenities/
    📄 page.tsx
  📁 anti-discrimination/
    📄 page.tsx
  📁 api/
    📁 ai-availability/
    📁 ai-chat/
    📁 ai-provider/
    📁 cloudinary/
    📁 intelligence/
    📁 placeholder/
  📄 app-shell.tsx
  📁 auth/
    📁 callback/
    📄 page.tsx
  📁 become-owner/
    📄 page.tsx
  📁 booking/
    📁 flow/
  📁 careers/
    📄 page.tsx
  📁 chat/
    📄 page.tsx
  📁 checkout/
    📁 payment/
    📁 success/
    📁 [id]/
  📁 disputes/
    📄 page.tsx
  📁 eco/
    📄 page.tsx
  📄 error.tsx
  📁 experiences/
    📄 page.tsx
    📁 [id]/
  📁 explore/
    📄 page.tsx
  📁 faq/
    📄 page.tsx
  📁 forgot-password/
    📄 page.tsx
  📁 gift-cards/
    📄 page.tsx
  📄 globals.css
  📁 help/
    📁 cancellation-policy/
    📁 getting-started/
    📁 reviews-guide/
    📁 safety-security/
  📁 host/
    📁 bookings/
    📁 calendar/
    📁 co-hosts/
    📁 cohost/
    📁 earnings/
    📁 homes/
    📄 layout.tsx
    📁 listings/
    📄 loading.tsx
    📄 page.tsx
    📁 pricing/
    📁 resources/
  📁 how-it-works/
    📄 page.tsx
  📄 layout.tsx
  📁 legal/
    📁 privacy/
    📁 terms/
  📄 loading.tsx
  📁 login/
    📄 page.tsx
  📁 messaging/
    📄 page.tsx
  📁 monetization/
    📄 page.tsx
  📁 my-bookings/
    📄 loading.tsx
    📄 page.tsx
    📁 [id]/
  📁 newsroom/
    📄 page.tsx
  📄 not-found.tsx
  📁 notifications/
    📄 page.tsx
  📄 page.tsx
  📁 performance/
    📄 page.tsx
  📁 press/
    📄 page.tsx
  📁 pricing/
    📄 page.tsx
  📁 profile/
    📁 achievements/
    📄 loading.tsx
    📄 page.tsx
    📁 verify/
  📄 providers.tsx
  📁 register/
    📄 page.tsx
  📁 reset-password/
    📄 page.tsx
  📁 reviews/
    📄 page.tsx
    📁 submit/
  📁 rooms/
    📄 page.tsx
    📁 [id]/
  📁 saved/
    📄 page.tsx
  📁 security/
    📄 page.tsx
  📁 services/
    📄 page.tsx
    📁 [id]/
  📁 status/
    📄 page.tsx
  📁 subscription/
    📄 page.tsx
  📁 super-admin/
    📁 analytics/
    📁 audit-logs/
    📁 bookings/
    📁 health/
    📁 hosts/
    📄 layout.tsx
    📄 page.tsx
    📁 payments/
    📁 properties/
    📁 settings/
    📁 subscriptions/
    📁 system/
    📁 users/
  📁 super-admin-login/
    📄 page.tsx
  📁 support/
    📁 emergency/
    📄 page.tsx
  📁 your-experience/
    📄 page.tsx
  📁 your-home/
    📄 page.tsx
  📁 your-service/
    📄 page.tsx
📁 components/
  📁 admin/
    📄 AdminImageUpload.tsx
    📄 AdminLoginWrapper.tsx
    📄 Badge.tsx
    📄 ChartCard.tsx
    📄 ConfirmModal.tsx
    📄 DataTable.tsx
    📄 EnhancedAdminDashboard.tsx
    📄 GatekeeperModal.tsx
    📄 HiddenAdminLogin.tsx
    📄 KPIStatCard.tsx
    📄 NotificationDropdown.tsx
    📄 PerformanceDashboard.tsx
    📄 ResetPasswordModal.tsx
    📄 SuperAdminDashboard.tsx
    📄 SuperAdminGatekeeper.tsx
    📄 SwitchUserMenu.tsx
    📄 UserManagementTable.tsx
  📁 auth/
    📄 ChangePasswordModal.tsx
    📄 CommunityCommitment.tsx
    📄 PasswordStrengthIndicator.tsx
  📁 booking/
    📄 BookingCard.tsx
    📄 BookingWidget.tsx
    📄 EnhancedBookingWidget.tsx
    📄 MobileBookingWidget.tsx
  📁 bookings/
    📄 CheckoutModal.tsx
  📄 CancellationPolicy.tsx
  📁 chat/
    📄 Chat.tsx
  📁 common/
    📄 CurrencyConverter.tsx
    📄 EcoScore.tsx
    📄 GatedFeature.tsx
    📄 I18nDashboard.tsx
    📄 LanguageDetectionPrompt.tsx
    📄 LanguageSwitcher.tsx
    📄 NotificationDropdown.tsx
    📄 RoleBasedNav.tsx
    📄 SustainabilityTags.tsx
    📄 TranslationComponent.tsx
    📄 ViewToggle.tsx
  📁 dev/
    📄 DevTools.tsx
  📁 examples/
    📄 ServicesListExample.tsx
  📁 experiences/
    📄 EnhancedExperienceCard.tsx
  📄 FavoriteButton.tsx
  📄 GlobalShareModal.tsx
  📁 host/
    📄 HostOptimizationTips.tsx
    📄 SmartPricingAssistant.tsx
  📁 intelligence/
    📄 AIChatbot.tsx
    📄 AvailabilitySuggestions.tsx
    📄 RecommendedForYou.tsx
    📄 SmartStayIntelligence.tsx
  📁 layout/
    📄 AdminSidebar.tsx
    📄 AdminTopbar.tsx
    📄 AuthLoadingWrapper.tsx
    📄 Footer.tsx
    📄 Header.tsx
    📄 MobileBottomNav.tsx
    📄 MobileFooter.tsx
    📄 Navbar.tsx
    📄 UnifiedNavigation.tsx
  📁 lazy/
    📄 LazyComponents.tsx
  📁 listing/
    📄 ListingWizard.tsx
  📁 maps/
    📄 GooglePlacesAutocomplete.tsx
    📄 InteractiveMap.tsx
    📄 MapboxMap.tsx
  📁 messaging/
    📄 UnifiedMessagingExample.tsx
  📁 notifications/
    📄 NotificationCenter.tsx
  📁 pricing/
    📄 SubscriptionPlans.tsx
  📁 profile/
    📄 MobileProfile.tsx
  📁 providers/
    📄 ModalOverlayProvider.tsx
  📄 Providers.tsx
  📁 reviews/
    📄 DeepReviewSystem.tsx
  📁 rooms/
    📄 LocationPrompt.tsx
    📄 MapComponent.tsx
    📄 RoomCard.tsx
    📄 RoomGallery.tsx
    📄 SimpleMap.tsx
    📄 WebMapView.tsx
  📁 search/
    📄 AiSearchInput.tsx
    📄 AiSearchModal.tsx
    📄 DesktopSearchBar.test.tsx
    📄 DesktopSearchBar.tsx
    📄 EnhancedFilterSystem.tsx
    📄 EnhancedFilterSystemWrapper.tsx
    📄 GuestSelect.tsx
    📄 LocationSearchModal.tsx
    📄 LocationSuggestions.tsx
    📄 MobileSearchFilter.tsx
    📄 ModernDatePicker.tsx
    📄 SingleDatePicker.tsx
  📁 sections/
    📄 MobileHero.tsx
  📁 security/
    📄 SecurityMonitoring.tsx
  📄 ServiceCard.tsx
  📁 services/
    📄 EnhancedServiceCard.tsx
  📄 ShareModal.tsx
  📁 subscription/
    📄 SubscriptionManager.tsx
  📁 ui/
    📄 Alert.tsx
    📄 Avatar.tsx
    📄 Badge.tsx
    📄 Button.tsx
    📄 Card.tsx
    📄 Checkbox.tsx
    📄 CloudinaryImage.tsx
    📄 CloudinaryUpload.tsx
    📄 CurrencySelector.tsx
    📄 DatePicker.tsx
    📄 Drawer.tsx
    📄 Empty.tsx
    📄 EnvironmentSwitcher.tsx
    📄 Error.tsx
    📄 ErrorBoundary.tsx
    📄 FilterChip.tsx
    📄 ImageUpload.tsx
    📄 index.ts
    📄 Input.tsx
    📄 LanguageSelector.tsx
    📄 MobileCard.tsx
    📄 MobileForms.tsx
    📄 MobileToast.tsx
    📄 Modal.tsx
    📄 Pagination.tsx
    📄 PhoneInput.tsx
    📄 PriceDisplay.tsx
    📄 PriceRangeSlider.tsx
    📄 Progress.tsx
    📄 Rating.tsx
    📄 Select.tsx
    📄 Skeleton.tsx
    📄 Spinner.tsx
    📄 Switch.tsx
    📄 Textarea.tsx
    📄 Toast.tsx
  📁 weather/
    📄 WeatherWidget.tsx
📁 hooks/
  📄 useAccessibility.ts
  📄 useAdminData.ts
  📄 useAdminUsers.tsx
  📄 useAuth.tsx
  📄 useCompliance.ts
  📄 useFavorites.tsx
  📄 useFraudDetection.ts
  📄 useHostingWizard.ts
  📄 useLocalization.ts
  📄 useLocationSearch.ts
  📄 useMobileGestures.ts
  📄 useMonetization.ts
  📄 useNotifications.ts
  📄 usePerformanceOptimization.ts
  📄 useRealTimeMessaging.ts
  📄 useRoleAccess.ts
  📄 useShareModal.tsx
  📄 useSmartPricing.ts
  📄 useSocket.ts
  📄 useSubscription.ts
  📄 useTranslation.tsx
  📄 useUnifiedAuth.tsx
  📄 useUnifiedQuery.ts
📁 lib/
  📄 accessibility-test.ts
  📄 accessibility.tsx
  📄 admin-auth.ts
  📁 ai/
    📄 providerConfig.ts
    📄 providers.ts
  📄 auth-redirect.ts
  📄 cloudinary.ts
  📄 environment.ts
  📄 feature-flags.ts
  📄 performance-monitor.ts
  📄 performance.ts
  📄 production-config.ts
  📄 query-client.ts
  📄 security.ts
  📄 shared-utils.ts
  📁 supabase/
    📄 client.ts
    📄 server.ts
  📄 supabase-session.ts
  📄 unified-api.ts
  📄 utils.ts
  📄 websocket-manager.ts
📄 middleware.ts
📁 services/
  📁 admin/
    📄 api.ts
  📄 api.ts
  📄 contentDistribution.ts
  📄 currency.service.ts
  📄 exchangeRates.ts
  📄 hostApi.ts
  📄 maps.ts
  📄 platform-api.ts
  📄 translation.service.ts
📁 stores/
  📄 useAuthStore.ts
  📄 useBookingStore.ts
  📄 useUIStore.ts
📁 styles/
  📄 mobile-enhancements.css
  📄 theme.css
📁 tokens/
  📄 design-tokens.ts
📁 types/
  📄 index.ts
  📄 shared-types.ts
📁 utils/
  📄 localeDetection.ts
  📁 supabase/
    📄 client.ts
    📄 index.ts
    📄 middleware.ts
    📄 server.ts
📁 __tests__/
  📄 setup.ts
  📄 smoke.test.ts

### 1c. Backend src/ depth-2 tree
📄 app.ts
📁 config/
  📄 env.ts
  📄 supabase.ts
📁 controllers/
  📄 admin.controller.ts
  📄 auth-email-otp.controller.ts
  📄 auth-otp.controller.ts
  📄 auth-password.controller.ts
  📄 auth.controller.ts
  📄 bookings.controller.ts
  📄 favorites.controller.ts
  📄 messages.controller.ts
  📄 notifications.controller.ts
  📄 payments.controller.ts
  📄 reviews.controller.ts
  📄 rooms.controller.ts
  📄 search.controller.ts
  📄 subscriptions.controller.ts
  📄 super-admin.controller.ts
  📄 users.controller.ts
📁 middleware/
  📄 auth.middleware.ts
  📄 errorHandler.ts
  📄 permissions.middleware.ts
  📄 security.middleware.ts
  📄 super-admin.middleware.ts
  📄 validate.ts
📁 routes/
  📄 admin.routes.ts
  📄 auth-password.routes.ts
  📄 auth.routes.ts
  📄 bookings.routes.ts
  📄 cloudinary.routes.ts
  📄 favorites.routes.ts
  📄 host.ts
  📄 messages.routes.ts
  📄 notifications.routes.ts
  📄 payments.routes.ts
  📄 recommendations.routes.ts
  📄 reviews.routes.ts
  📄 rooms.routes.ts
  📄 search.routes.ts
  📄 subscriptions.routes.ts
  📄 super-admin.routes.ts
  📄 users.routes.ts
📄 server.ts
📁 services/
  📄 admin.service.ts
  📄 ai.service.ts
  📄 auth-password.service.ts
  📄 bookings.service.ts
  📄 cloudinary.service.ts
  📄 favorites.service.ts
  📄 HostService.ts
  📄 messages.service.ts
  📄 notifications.service.ts
  📄 payments.service.ts
  📄 recommendations.service.ts
  📄 reviews.service.ts
  📄 rooms.service.ts
  📄 scheduled-jobs.service.ts
  📄 search.service.ts
  📄 subscriptions.service.ts
  📄 supabase-auth.service.ts
  📄 super-admin.service.ts
  📄 users.service.ts
📁 types/
  📄 database.ts
  📄 supabase.ts
📁 utils/
  📄 healthCheck.ts
  📄 logger.ts
  📄 password-validator.ts
  📄 scheduler.ts

### 1d. Mobile src/ depth-2 tree
📁 api/
  📄 client.ts
  📄 supabase.ts
📁 components/
  📁 arvr/
    📄 ARVRFeatures.js
  📄 AuthGuard.js
  📁 bookings/
    📄 EditBookingModal.js
  📄 CheckoutBottomSheet.tsx
  📁 common/
    📄 AppInput.js
    📄 CurrencySelector.js
    📄 LanguageSelector.js
  📁 gestures/
    📄 AdvancedGestureHandler.js
  📁 notifications/
    📄 NotificationSystem.js
  📁 rooms/
    📄 RoomCard.js
    📄 RoomMapView.js
    📄 RoomMapView.web.js
  📁 ui/
    📄 Button.js
    📄 Card.js
    📄 ErrorBoundary.js
    📄 index.js
    📄 Input.js
    📄 LoadingSpinner.js
    📄 Skeleton.tsx
  📁 weather/
    📄 WeatherWidget.js
📁 config/
  📄 api.js
📁 constants/
  📄 colors.js
📁 hooks/
  📄 useAdminData.js
  📄 useAnimation.js
  📄 useAuth.js
  📄 useAuthEnhanced.js
  📄 useAuthFallback.js
  📄 useAuthWrapper.js
  📄 useGestures.js
  📄 useSubscription.js
  📄 useTranslation.tsx
📁 lib/
  📄 supabase.js
📁 navigation/
  📄 EnhancedNavigation.js
📁 screens/
  📄 AddRoomScreen.js
  📄 AdminAssetsScreen.js
  📄 BookingDetailsScreen.js
  📄 BookingFlowScreen.js
  📄 CalendarScreen.js
  📄 ChatScreen.js
  📄 CheckoutScreen.js
  📄 EarningsScreen.js
  📄 EnhancedHomeScreen.js
  📄 ExperienceBookingScreen.js
  📄 ExperienceDetailsScreen.js
  📄 ExperiencesScreen.js
  📄 ExploreScreen.js
  📄 ForgotPasswordScreen.js
  📄 HostDashboardScreen.js
  📄 LoginScreen.js
  📄 MyBookingsScreen.js
  📄 NavigationScreen.js
  📄 OnboardingScreen.js
  📄 PaymentStatusScreen.js
  📄 PricingScreen.js
  📄 ProfileScreen.js
  📄 RegisterScreen.js
  📄 ResetPasswordScreen.js
  📄 ReviewsScreen.js
  📄 RoomDetailsScreen.js
  📄 SavedScreen.js
  📄 SecurityCenterScreen.js
  📄 SubscriptionScreen.js
  📄 TestScreen.js
  📄 TwoFactorScreen.js
  📄 UserManagementScreen.js
📁 services/
  📁 ai/
    📄 AIEngine.js
    📄 AIPropertyManagement.js
    📄 ChatbotAI.js
    📄 MLPersonalization.js
  📄 amenityService.js
  📁 analytics/
    📄 AnalyticsEngine.js
  📄 api.js
  📁 auth/
    📄 BiometricAuth.js
  📁 blockchain/
    📄 BlockchainPayments.js
    📄 CryptoPayments.js
    📄 DecentralizedIdentity.js
    📄 SmartContracts.js
  📄 bookingService.js
  📄 categoryService.js
  📄 contentService.js
  📄 contentService.safe.js
  📄 experienceService.js
  📄 navigationService.js
  📁 notifications/
    📄 PushNotifications.js
    📄 SimpleNotifications.js
  📄 notificationService.js
  📁 offline/
    📄 OfflineManager.js
  📄 paymentService.js
  📄 paymentServiceEnhanced.js
  📁 search/
    📄 AISearchEngine.js
  📄 subscriptionService.js
  📄 weatherService.js
📁 stubs/
  📄 react-native-maps.js
📁 theme/
  📄 colors.js
  📄 commonStyles.js
  📄 design-tokens.ts
  📄 index.js
  📄 useTheme.js
📁 types/
  📄 declarations.d.ts
📁 utils/
  📄 animations.js
  📄 authRedirect.js
  📄 imageUtils.js

### 1e. Package.json scripts

#### frontend scripts:
{
  "dev": "next dev -p 3000 --webpack",
  "dev:development": "copy .env.development .env.local && next dev -p 3000 --webpack",
  "dev:production": "copy .env.production .env.local && next dev -p 3000 --webpack",
  "dev:staging": "copy .env.staging .env.local && next dev -p 3000 --webpack",
  "build": "next build --webpack",
  "build:development": "copy .env.development .env.local && next build --webpack",
  "build:production": "copy .env.production .env.local && next build --webpack",
  "build:staging": "copy .env.staging .env.local && next build --webpack",
  "start": "next start",
  "start:development": "copy .env.development .env.local && next start",
  "start:production": "copy .env.production .env.local && next start",
  "start:staging": "copy .env.staging .env.local && next start",
  "dev:all": "powershell -NoProfile -ExecutionPolicy Bypass -File scripts/start-all.ps1",
  "lint": "eslint src --ext .ts,.tsx",
  "lint:fix": "eslint src --ext .ts,.tsx --fix",
  "type-check": "tsc --noEmit",
  "build:analyze": "ANALYZE=true next build",
  "perf:audit": "npm run build && npx lighthouse http://localhost:3000 --output=html --output-path=./lighthouse-report",
  "test:perf": "npm run build && npm run start",
  "size-check": "npm run build",
  "supabase:auth:check": "node scripts/supabase-web-auth-check.mjs",
  "supabase:rls:check": "node scripts/supabase-rls-role-check.mjs",
  "supabase:link": "npm --prefix bnb-backend run supabase:link",
  "supabase:db:push": "npm --prefix bnb-backend run supabase:db:push",
  "stack:check": "node scripts/stack-readiness-check.mjs",
  "env:dev": "copy .env.development .env.local",
  "env:prod": "copy .env.production .env.local",
  "env:staging": "copy .env.staging .env.local",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}

#### bnb-backend scripts:
{
  "seed:dev": "node scripts/seed-supabase-test-users.mjs",
  "seed:dev-users": "node scripts/seed-supabase-test-users.mjs",
  "seed:roles": "node scripts/seed-supabase-test-users.mjs",
  "seed:dev-custom": "cross-env SUPABASE_TEST_USER_PASSWORD=${npm_config_password:-TestPassword123!} node scripts/seed-supabase-test-users.mjs",
  "seed:test-users": "ts-node scripts/seed-test-users.ts",
  "test:verify": "ts-node scripts/verify-credentials.ts",
  "test:cleanup": "ts-node scripts/cleanup-test-users.ts",
  "seed:verify": "node scripts/seed-supabase-test-users.mjs verify",
  "seed:delete": "node scripts/seed-supabase-test-users.mjs delete",
  "test:api": "tsx tests/integration.test.ts",
  "migrate:auth": "npm run supabase:db:push",
  "build": "tsc",
  "type-check": "tsc --noEmit",
  "start": "node dist/server.js",
  "dev": "tsx src/server.ts",
  "test": "tsx tests/integration.test.ts",
  "test:integration": "tsx tests/integration.test.ts",
  "test:e2e": "tsx tests/integration.test.ts",
  "postinstall": "node -e \"console.log('Supabase-only backend: no Prisma generate step')\"",
  "supabase:link": "npx supabase link --project-ref tdinzhvuanppoitiweqt",
  "supabase:db:push": "npx supabase db push",
  "seed:production": "node -e \"throw new Error('Create production users through Supabase Auth admin workflows, not dev seeds.')\""
}

#### bnb-mobile scripts:
{
  "start": "expo start --clear",
  "android": "expo run:android",
  "ios": "expo run:ios",
  "web": "expo start --web --clear",
  "type-check": "tsc --noEmit",
  "build:web": "expo build:web"
}


## 2. DEPENDENCIES & VERSIONS

### 2a. Frontend key packages
next: ^16.2.7
react: latest
react-dom: ^19.2.6
typescript: latest
tailwindcss: ^3.4.0
@supabase/supabase-js: ^2.37.0
@tanstack/react-query: ^5.90.21
zustand: ^5.0.14
framer-motion: ^12.25.0
lucide-react: latest
zod: NOT INSTALLED
axios: ^1.16.1

### 2b. Backend key packages
express: ^4.18.2
typescript: ^5.3.3
@supabase/supabase-js: ^2.37.0
zod: ^3.22.4
jsonwebtoken: NOT INSTALLED
bcryptjs: NOT INSTALLED
cors: ^2.8.5
dotenv: ^16.3.1
multer: ^2.1.1
axios: ^1.6.2
ts-node: ^10.9.2

### 2c. Mobile key packages
react-native: 0.81.5
expo: ~54.0.35
@supabase/supabase-js: ^2.37.0
expo-router: ~6.0.24
expo-localization: NOT INSTALLED
i18n-js: NOT INSTALLED
react-native-mmkv: NOT INSTALLED
zustand: NOT INSTALLED
axios: ^1.6.2


## 3. TYPESCRIPT ERRORS

### 3a. Frontend TypeScript errors


Total frontend TS errors: 0

### 3b. Backend TypeScript errors


Total backend TS errors: 0

### 3c. Mobile TypeScript errors


Total mobile TS errors: 0


## 4. ROUTE & PAGE MAP

### 4a. All frontend pages (App Router)
/
\about
\accessibility
\admin
\admin\ai
\admin\ai-tools
\admin\analytics
\admin\archives
\admin\assets
\admin\assets\add
\admin\audit
\admin\bookings
\admin\checkin-monitor
\admin\clients
\admin\clients\[id]
\admin\content
\admin\dashboard
\admin\expenses
\admin\login
\admin\login-hidden
\admin\marketing
\admin\payments
\admin\register
\admin\reports
\admin\reviews
\admin\security
\admin\settings
\admin\settings\subscription
\admin\team
\admin\users
\aircover
\amenities
\anti-discrimination
\auth
\become-owner
\booking\flow
\careers
\chat
\checkout\[id]
\checkout\payment\[id]
\checkout\success
\disputes
\eco
\experiences
\experiences\[id]
\explore
\faq
\forgot-password
\gift-cards
\help\cancellation-policy
\help\getting-started
\help\reviews-guide
\help\safety-security
\host
\host\bookings
\host\calendar
\host\co-hosts
\host\cohost
\host\earnings
\host\homes
\host\homes\create
\host\listings
\host\pricing
\host\resources
\how-it-works
\legal\privacy
\legal\terms
\login
\messaging
\monetization
\my-bookings
\my-bookings\[id]\itinerary
\newsroom
\notifications
\performance
\press
\pricing
\profile
\profile\achievements
\profile\verify
\register
\reset-password
\reviews
\reviews\submit
\rooms
\rooms\[id]
\rooms\[id]\reviews
\saved
\security
\services
\services\[id]
\status
\subscription
\super-admin
\super-admin-login
\super-admin\analytics
\super-admin\audit-logs
\super-admin\bookings
\super-admin\health
\super-admin\hosts
\super-admin\payments
\super-admin\properties
\super-admin\settings
\super-admin\subscriptions
\super-admin\system
\super-admin\users
\support
\support\emergency
\your-experience
\your-home
\your-service

### 4b. All frontend layouts
src\app\admin\layout.tsx
src\app\host\layout.tsx
src\app\layout.tsx
src\app\super-admin\layout.tsx

### 4c. Pages with loading.tsx
src\app\host\loading.tsx
src\app\loading.tsx
src\app\my-bookings\loading.tsx
src\app\profile\loading.tsx
src\app\rooms\[id]\loading.tsx

### 4d. Pages with error.tsx
src\app\error.tsx
src\app\rooms\[id]\error.tsx

### 4e. Pages MISSING loading.tsx
  MISSING → src\app\about\page.tsx
  MISSING → src\app\accessibility\page.tsx
  MISSING → src\app\admin\ai\page.tsx
  MISSING → src\app\admin\ai-tools\page.tsx
  MISSING → src\app\admin\analytics\page.tsx
  MISSING → src\app\admin\archives\page.tsx
  MISSING → src\app\admin\assets\add\page.tsx
  MISSING → src\app\admin\assets\page.tsx
  MISSING → src\app\admin\audit\page.tsx
  MISSING → src\app\admin\bookings\page.tsx
  MISSING → src\app\admin\checkin-monitor\page.tsx
  MISSING → src\app\admin\clients\page.tsx
  MISSING → src\app\admin\clients\[id]\page.tsx
  MISSING → src\app\admin\content\page.tsx
  MISSING → src\app\admin\dashboard\page.tsx
  MISSING → src\app\admin\expenses\page.tsx
  MISSING → src\app\admin\login\page.tsx
  MISSING → src\app\admin\login-hidden\page.tsx
  MISSING → src\app\admin\marketing\page.tsx
  MISSING → src\app\admin\page.tsx
  MISSING → src\app\admin\payments\page.tsx
  MISSING → src\app\admin\register\page.tsx
  MISSING → src\app\admin\reports\page.tsx
  MISSING → src\app\admin\reviews\page.tsx
  MISSING → src\app\admin\security\page.tsx
  MISSING → src\app\admin\settings\page.tsx
  MISSING → src\app\admin\settings\subscription\page.tsx
  MISSING → src\app\admin\team\page.tsx
  MISSING → src\app\admin\users\page.tsx
  MISSING → src\app\aircover\page.tsx
  MISSING → src\app\amenities\page.tsx
  MISSING → src\app\anti-discrimination\page.tsx
  MISSING → src\app\auth\page.tsx
  MISSING → src\app\become-owner\page.tsx
  MISSING → src\app\booking\flow\page.tsx
  MISSING → src\app\careers\page.tsx
  MISSING → src\app\chat\page.tsx
  MISSING → src\app\checkout\payment\[id]\page.tsx
  MISSING → src\app\checkout\success\page.tsx
  MISSING → src\app\checkout\[id]\page.tsx
  MISSING → src\app\disputes\page.tsx
  MISSING → src\app\eco\page.tsx
  MISSING → src\app\experiences\page.tsx
  MISSING → src\app\experiences\[id]\page.tsx
  MISSING → src\app\explore\page.tsx
  MISSING → src\app\faq\page.tsx
  MISSING → src\app\forgot-password\page.tsx
  MISSING → src\app\gift-cards\page.tsx
  MISSING → src\app\help\cancellation-policy\page.tsx
  MISSING → src\app\help\getting-started\page.tsx
  MISSING → src\app\help\reviews-guide\page.tsx
  MISSING → src\app\help\safety-security\page.tsx
  MISSING → src\app\host\bookings\page.tsx
  MISSING → src\app\host\calendar\page.tsx
  MISSING → src\app\host\co-hosts\page.tsx
  MISSING → src\app\host\cohost\page.tsx
  MISSING → src\app\host\earnings\page.tsx
  MISSING → src\app\host\homes\create\page.tsx
  MISSING → src\app\host\homes\page.tsx
  MISSING → src\app\host\listings\page.tsx
  MISSING → src\app\host\pricing\page.tsx
  MISSING → src\app\host\resources\page.tsx
  MISSING → src\app\how-it-works\page.tsx
  MISSING → src\app\legal\privacy\page.tsx
  MISSING → src\app\legal\terms\page.tsx
  MISSING → src\app\login\page.tsx
  MISSING → src\app\messaging\page.tsx
  MISSING → src\app\monetization\page.tsx
  MISSING → src\app\my-bookings\[id]\itinerary\page.tsx
  MISSING → src\app\newsroom\page.tsx
  MISSING → src\app\notifications\page.tsx
  MISSING → src\app\performance\page.tsx
  MISSING → src\app\press\page.tsx
  MISSING → src\app\pricing\page.tsx
  MISSING → src\app\profile\achievements\page.tsx
  MISSING → src\app\profile\verify\page.tsx
  MISSING → src\app\register\page.tsx
  MISSING → src\app\reset-password\page.tsx
  MISSING → src\app\reviews\page.tsx
  MISSING → src\app\reviews\submit\page.tsx
  MISSING → src\app\rooms\page.tsx
  MISSING → src\app\rooms\[id]\reviews\page.tsx
  MISSING → src\app\saved\page.tsx
  MISSING → src\app\security\page.tsx
  MISSING → src\app\services\page.tsx
  MISSING → src\app\services\[id]\page.tsx
  MISSING → src\app\status\page.tsx
  MISSING → src\app\subscription\page.tsx
  MISSING → src\app\super-admin\analytics\page.tsx
  MISSING → src\app\super-admin\audit-logs\page.tsx
  MISSING → src\app\super-admin\bookings\page.tsx
  MISSING → src\app\super-admin\health\page.tsx
  MISSING → src\app\super-admin\hosts\page.tsx
  MISSING → src\app\super-admin\page.tsx
  MISSING → src\app\super-admin\payments\page.tsx
  MISSING → src\app\super-admin\properties\page.tsx
  MISSING → src\app\super-admin\settings\page.tsx
  MISSING → src\app\super-admin\subscriptions\page.tsx
  MISSING → src\app\super-admin\system\page.tsx
  MISSING → src\app\super-admin\users\page.tsx
  MISSING → src\app\super-admin-login\page.tsx
  MISSING → src\app\support\emergency\page.tsx
  MISSING → src\app\support\page.tsx
  MISSING → src\app\your-experience\page.tsx
  MISSING → src\app\your-home\page.tsx
  MISSING → src\app\your-service\page.tsx

### 4f. Pages MISSING error.tsx
  MISSING → src\app\about\page.tsx
  MISSING → src\app\accessibility\page.tsx
  MISSING → src\app\admin\ai\page.tsx
  MISSING → src\app\admin\ai-tools\page.tsx
  MISSING → src\app\admin\analytics\page.tsx
  MISSING → src\app\admin\archives\page.tsx
  MISSING → src\app\admin\assets\add\page.tsx
  MISSING → src\app\admin\assets\page.tsx
  MISSING → src\app\admin\audit\page.tsx
  MISSING → src\app\admin\bookings\page.tsx
  MISSING → src\app\admin\checkin-monitor\page.tsx
  MISSING → src\app\admin\clients\page.tsx
  MISSING → src\app\admin\clients\[id]\page.tsx
  MISSING → src\app\admin\content\page.tsx
  MISSING → src\app\admin\dashboard\page.tsx
  MISSING → src\app\admin\expenses\page.tsx
  MISSING → src\app\admin\login\page.tsx
  MISSING → src\app\admin\login-hidden\page.tsx
  MISSING → src\app\admin\marketing\page.tsx
  MISSING → src\app\admin\page.tsx
  MISSING → src\app\admin\payments\page.tsx
  MISSING → src\app\admin\register\page.tsx
  MISSING → src\app\admin\reports\page.tsx
  MISSING → src\app\admin\reviews\page.tsx
  MISSING → src\app\admin\security\page.tsx
  MISSING → src\app\admin\settings\page.tsx
  MISSING → src\app\admin\settings\subscription\page.tsx
  MISSING → src\app\admin\team\page.tsx
  MISSING → src\app\admin\users\page.tsx
  MISSING → src\app\aircover\page.tsx
  MISSING → src\app\amenities\page.tsx
  MISSING → src\app\anti-discrimination\page.tsx
  MISSING → src\app\auth\page.tsx
  MISSING → src\app\become-owner\page.tsx
  MISSING → src\app\booking\flow\page.tsx
  MISSING → src\app\careers\page.tsx
  MISSING → src\app\chat\page.tsx
  MISSING → src\app\checkout\payment\[id]\page.tsx
  MISSING → src\app\checkout\success\page.tsx
  MISSING → src\app\checkout\[id]\page.tsx
  MISSING → src\app\disputes\page.tsx
  MISSING → src\app\eco\page.tsx
  MISSING → src\app\experiences\page.tsx
  MISSING → src\app\experiences\[id]\page.tsx
  MISSING → src\app\explore\page.tsx
  MISSING → src\app\faq\page.tsx
  MISSING → src\app\forgot-password\page.tsx
  MISSING → src\app\gift-cards\page.tsx
  MISSING → src\app\help\cancellation-policy\page.tsx
  MISSING → src\app\help\getting-started\page.tsx
  MISSING → src\app\help\reviews-guide\page.tsx
  MISSING → src\app\help\safety-security\page.tsx
  MISSING → src\app\host\bookings\page.tsx
  MISSING → src\app\host\calendar\page.tsx
  MISSING → src\app\host\co-hosts\page.tsx
  MISSING → src\app\host\cohost\page.tsx
  MISSING → src\app\host\earnings\page.tsx
  MISSING → src\app\host\homes\create\page.tsx
  MISSING → src\app\host\homes\page.tsx
  MISSING → src\app\host\listings\page.tsx
  MISSING → src\app\host\page.tsx
  MISSING → src\app\host\pricing\page.tsx
  MISSING → src\app\host\resources\page.tsx
  MISSING → src\app\how-it-works\page.tsx
  MISSING → src\app\legal\privacy\page.tsx
  MISSING → src\app\legal\terms\page.tsx
  MISSING → src\app\login\page.tsx
  MISSING → src\app\messaging\page.tsx
  MISSING → src\app\monetization\page.tsx
  MISSING → src\app\my-bookings\page.tsx
  MISSING → src\app\my-bookings\[id]\itinerary\page.tsx
  MISSING → src\app\newsroom\page.tsx
  MISSING → src\app\notifications\page.tsx
  MISSING → src\app\performance\page.tsx
  MISSING → src\app\press\page.tsx
  MISSING → src\app\pricing\page.tsx
  MISSING → src\app\profile\achievements\page.tsx
  MISSING → src\app\profile\page.tsx
  MISSING → src\app\profile\verify\page.tsx
  MISSING → src\app\register\page.tsx
  MISSING → src\app\reset-password\page.tsx
  MISSING → src\app\reviews\page.tsx
  MISSING → src\app\reviews\submit\page.tsx
  MISSING → src\app\rooms\page.tsx
  MISSING → src\app\rooms\[id]\reviews\page.tsx
  MISSING → src\app\saved\page.tsx
  MISSING → src\app\security\page.tsx
  MISSING → src\app\services\page.tsx
  MISSING → src\app\services\[id]\page.tsx
  MISSING → src\app\status\page.tsx
  MISSING → src\app\subscription\page.tsx
  MISSING → src\app\super-admin\analytics\page.tsx
  MISSING → src\app\super-admin\audit-logs\page.tsx
  MISSING → src\app\super-admin\bookings\page.tsx
  MISSING → src\app\super-admin\health\page.tsx
  MISSING → src\app\super-admin\hosts\page.tsx
  MISSING → src\app\super-admin\page.tsx
  MISSING → src\app\super-admin\payments\page.tsx
  MISSING → src\app\super-admin\properties\page.tsx
  MISSING → src\app\super-admin\settings\page.tsx
  MISSING → src\app\super-admin\subscriptions\page.tsx
  MISSING → src\app\super-admin\system\page.tsx
  MISSING → src\app\super-admin\users\page.tsx
  MISSING → src\app\super-admin-login\page.tsx
  MISSING → src\app\support\emergency\page.tsx
  MISSING → src\app\support\page.tsx
  MISSING → src\app\your-experience\page.tsx
  MISSING → src\app\your-home\page.tsx
  MISSING → src\app\your-service\page.tsx

### 4g. Backend API routes
C:\Dev\AIRBnB\bnb-backend\src\middleware\validate.ts:6: * Usage: router.post('/endpoint', validateRequest({ body: schema }), controller)
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:36: router.get('/stats', getPlatformStats);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:42: router.get('/users', getAllUsers);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:48: router.get('/bookings', getAllBookings);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:54: router.get('/payments', getAllPayments);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:60: router.get('/rooms', getAllRooms);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:66: router.post('/users/:userId/deactivate', validateRequest({ params: anyUuidParams }), deactivateUser);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:67: router.post('/users/:userId/activate', validateRequest({ params: anyUuidParams }), activateUser);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:73: router.post('/rooms/:roomId/ban', banRoom);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:74: router.post('/rooms/:roomId/unban', unbanRoom);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:75: router.post('/reviews/:reviewId/hide', hideReview);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:81: router.post('/reviews/:reviewId/unhide', unhideReview);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:87: router.get('/analytics/payments', getPaymentAnalytics);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:93: router.get('/analytics/bookings', getBookingAnalytics);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:99: router.get('/expenses', getExpenses);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:105: router.post('/expenses', createExpense);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:111: router.delete('/expenses/:id', deleteExpense);
C:\Dev\AIRBnB\bnb-backend\src\routes\admin.routes.ts:117: router.get('/expense-categories', getExpenseCategories);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth-password.routes.ts:23: router.post('/forgot-password', handleForgotPassword);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth-password.routes.ts:27: router.post('/reset-password', handleResetPassword);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth-password.routes.ts:35: router.post(
C:\Dev\AIRBnB\bnb-backend\src\routes\auth-password.routes.ts:47: router.post(
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:23: router.post('/login', authController.deprecatedJwtAuth);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:24: router.post('/signup', authController.deprecatedJwtAuth);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:25: router.post('/google/login', authController.deprecatedJwtAuth);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:26: router.post('/refresh-token', authController.deprecatedJwtAuth);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:27: router.post('/logout', authController.logout);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:28: router.get('/me', authenticate, authController.getMe);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:29: router.patch('/profile', authenticate, validateRequest({ body: updateProfileSchema }), authController.updateProfile);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:32: router.post('/phone/request-otp', otpRateLimiter, validateRequest({ body: otpRequestSchema }), authOtpController.requestOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:33: router.post('/phone/verify', otpRateLimiter, validateRequest({ body: otpVerifySchema }), authOtpController.verifyOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:36: router.post('/email/request-otp', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authEmailOtpController.requestEmailOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:37: router.post('/email/verify', otpRateLimiter, validateRequest({ body: otpVerifySchema }), authEmailOtpController.verifyEmailOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:40: router.post('/forgot-password', otpRateLimiter, validateRequest({ body: forgotPasswordSchema }), authController.forgotPassword);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:41: router.post('/reset-password', validateRequest({ body: resetPasswordSchema }), authController.resetPassword);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:44: router.post('/send-otp', authenticate, authEmailOtpController.requestEmailOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:45: router.post('/verify-otp', authenticate, authEmailOtpController.verifyEmailOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:46: router.post('/send-phone-otp', authenticate, authOtpController.requestOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:47: router.post('/verify-phone-otp', authenticate, authOtpController.verifyOtp);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:50: router.post('/verify-identity', authenticate, authController.submitIdentityVerification);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:53: router.post('/change-password', authenticate, validateRequest({ body: changePasswordSchema }), authPasswordController.handleChangePassword);
C:\Dev\AIRBnB\bnb-backend\src\routes\auth.routes.ts:56: router.post(
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:24: router.post('/', validateRequest({ body: createBookingSchema }), createBooking);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:30: router.get('/check-availability', checkAvailability);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:36: router.get('/my', getUserBookings);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:42: router.get('/host', getHostBookings);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:48: router.get('/admin/date-range', requireSuperAdmin, getBookingsByDateRange);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:54: router.get('/:id', getBooking);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:60: router.patch('/:id/status', validateRequest({ body: updateBookingStatusSchema }), updateBookingStatus);
C:\Dev\AIRBnB\bnb-backend\src\routes\bookings.routes.ts:66: router.delete('/:id', cancelBooking);

### 4h. Mobile screens
C:\Dev\AIRBnB\bnb-mobile\app\(tabs)\inbox.tsx
C:\Dev\AIRBnB\bnb-mobile\app\(tabs)\index.tsx
C:\Dev\AIRBnB\bnb-mobile\app\(tabs)\profile.tsx
C:\Dev\AIRBnB\bnb-mobile\app\(tabs)\trips.tsx
C:\Dev\AIRBnB\bnb-mobile\app\rooms\[id].tsx


## 5. DESIGN SYSTEM & COLOR VIOLATIONS

### 5a. Blue/purple/indigo focus rings
No instances found
Count: 0

### 5b. Blue/purple background classes
No instances found
Count: 0

### 5c. Blue border/text classes
No instances found

### 5d. Hardcoded hex colors NOT in brand palette
C:\Dev\AIRBnB\src\app\admin\page.tsx:153: tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:158: tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:163: backgroundColor: '#403D39',
C:\Dev\AIRBnB\src\app\admin\page.tsx:167: color: '#FFFCF2'
C:\Dev\AIRBnB\src\app\admin\page.tsx:169: itemStyle={{ color: '#FFFCF2' }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:173: wrapperStyle={{ paddingTop: '20px', fontSize: '12px', color: '#CCC5B9' }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:176: <Bar dataKey="expenses" name="Expenses" fill="#CCC5B9" radius={[6, 6, 0, 0]} />
C:\Dev\AIRBnB\src\app\admin\page.tsx:192: tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:197: tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 500 }}
C:\Dev\AIRBnB\src\app\admin\page.tsx:201: backgroundColor: '#403D39',
C:\Dev\AIRBnB\src\app\admin\page.tsx:205: color: '#FFFCF2'
C:\Dev\AIRBnB\src\app\admin\page.tsx:215: activeDot={{ r: 8, stroke: '#FFFCF2', strokeWidth: 2 }}
C:\Dev\AIRBnB\src\app\admin\reports\page.tsx:189: <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} />
C:\Dev\AIRBnB\src\app\admin\reports\page.tsx:190: <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#CCC5B9', fontWeight: 600 }} />
C:\Dev\AIRBnB\src\app\admin\reports\page.tsx:193: backgroundColor: '#403D39',
C:\Dev\AIRBnB\src\app\admin\reports\page.tsx:197: color: '#FFFCF2'
C:\Dev\AIRBnB\src\app\api\placeholder\route.ts:24: <rect width="100%" height="100%" fill="#374151"/>
C:\Dev\AIRBnB\src\app\api\placeholder\route.ts:25: <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#9CA3AF" text-anchor="middle" dy=".3em">
C:\Dev\AIRBnB\src\app\globals.css:98: --color-brand-deeper: #B83500;
C:\Dev\AIRBnB\src\app\globals.css:100: --color-brand-lighter: #FFF8F5;
C:\Dev\AIRBnB\src\app\globals.css:117: --color-success-dark: #065C2D;
C:\Dev\AIRBnB\src\app\globals.css:118: --color-success-surface: #E6F5EC;
C:\Dev\AIRBnB\src\app\globals.css:119: --color-success-border: #A3D9B8;
C:\Dev\AIRBnB\src\app\globals.css:124: --color-warning-dark: #6B3C07;
C:\Dev\AIRBnB\src\app\globals.css:125: --color-warning-surface: #FDF3E3;
C:\Dev\AIRBnB\src\app\globals.css:126: --color-warning-border: #F5C97A;
C:\Dev\AIRBnB\src\app\globals.css:127: --color-warning-icon: #C47D0E;
C:\Dev\AIRBnB\src\app\globals.css:131: --color-error-dark: #991B1B;
C:\Dev\AIRBnB\src\app\globals.css:132: --color-error-surface: #FEF2F2;
C:\Dev\AIRBnB\src\app\globals.css:133: --color-error-border: #FCA5A5;

### 5e. Tailwind config brand color check
        brand: {
          DEFAULT:  '#FF5A1F',
          500:      '#FF5A1F',
        surface: {
          surface: '#E6F5EC',
          surface: '#FDF3E3',
          surface: '#FEF2F2',
          surface: '#DBEAFE',
          accent: '#FF5A1F',
          500: '#FF5A1F',
        'skeleton': 'skeleton 1.5s ease-in-out infinite',
        skeleton: {

### 5f. globals.css — CSS variables check
  accent-color: var(--color-brand);
  --color-brand: #FF5A1F;
  --color-brand-dark: #E04A0F;
  --color-brand-deeper: #B83500;
  --color-brand-light: #FF7A45;
  --color-brand-lighter: #FFF8F5;
  --bnb-accent: var(--color-brand);
/* ─── PHASE 1 ADDITIONS ─────────────────────────────────────── */
  --color-surface:        #F8F9FA;
  --color-surface-card:   #FFFFFF;
  --color-surface-input:  #FFFFFF;
  --color-surface-200:    #F1F3F5;
  --color-surface-300:    #E9ECEF;
  --color-surface-400:    #DEE2E6;
*:focus:not(:focus-visible) {
*:focus-visible {
input[type="range"] { accent-color: #FF5A1F; cursor: pointer; }
  .focus-visible-ring {


## 6. UI COMPONENT INVENTORY

### 6a. All UI components (src/components/ui/)
  Alert.tsx
  Avatar.tsx
  Badge.tsx
  Button.tsx
  Card.tsx
  Checkbox.tsx
  CloudinaryImage.tsx
  CloudinaryUpload.tsx
  CurrencySelector.tsx
  DatePicker.tsx
  Drawer.tsx
  Empty.tsx
  EnvironmentSwitcher.tsx
  Error.tsx
  ErrorBoundary.tsx
  FilterChip.tsx
  ImageUpload.tsx
  Input.tsx
  LanguageSelector.tsx
  MobileCard.tsx
  MobileForms.tsx
  MobileToast.tsx
  Modal.tsx
  Pagination.tsx
  PhoneInput.tsx
  PriceDisplay.tsx
  PriceRangeSlider.tsx
  Progress.tsx
  Rating.tsx
  Select.tsx
  Skeleton.tsx
  Spinner.tsx
  Switch.tsx
  Textarea.tsx
  Toast.tsx
  index.ts

### 6b. Shared components
src/components/shared/ not found

### 6c. Header component
C:\Dev\AIRBnB\src\components\layout\Header.tsx

### 6d. Footer component
C:\Dev\AIRBnB\src\components\layout\Footer.tsx

### 6e. Skeleton component usage
Files: C:\Dev\AIRBnB\src\components\ui\Skeleton.tsx
Usage instances: 115

### 6f. Pages using raw animate-pulse (not Skeleton component)
C:\Dev\AIRBnB\src\app\admin\ai\page.tsx:424: <Brain className="w-12 h-12 text-bnb-accent animate-pulse mx-auto" />
C:\Dev\AIRBnB\src\app\admin\ai-tools\page.tsx:32: <div className={clsx("w-2 h-2 rounded-full animate-pulse", isAiActive ? "bg-white" : "bg-bnb-silver/40")} />
C:\Dev\AIRBnB\src\app\admin\clients\[id]\page.tsx:38: if (isLoading) return <div className="p-20 text-center animate-pulse text-bnb-silver">Fetching client profile...</div>;
C:\Dev\AIRBnB\src\app\admin\payments\page.tsx:254: <Zap className="w-5 h-5 text-bnb-accent animate-pulse" />
C:\Dev\AIRBnB\src\app\amenities\page.tsx:208: <div key={index} className="animate-pulse">
C:\Dev\AIRBnB\src\app\checkout\payment\[id]\page.tsx:123: <div className="min-h-screen flex items-center justify-center bg-bnb-dark px-6 text-bnb-silver animate-pulse">
C:\Dev\AIRBnB\src\app\checkout\success\page.tsx:75: <div className="min-h-screen bg-bnb-dark pt-40 pb-20 px-6 flex items-center justify-center text-bnb-silver animate-pulse">
C:\Dev\AIRBnB\src\app\checkout\success\page.tsx:184: <div className="min-h-screen bg-bnb-dark pt-40 pb-20 px-6 flex items-center justify-center text-bnb-silver animate-pulse">
C:\Dev\AIRBnB\src\app\checkout\[id]\page.tsx:121: if (loading) return <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">Initializing Secure Checkout...</div>;
C:\Dev\AIRBnB\src\app\disputes\page.tsx:262: <div key={i} className="glass-panel rounded-2xl border border-white/5 p-5 h-28 animate-pulse bg-white/5" />
C:\Dev\AIRBnB\src\app\explore\page.tsx:463: <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
C:\Dev\AIRBnB\src\app\explore\page.tsx:464: <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-bnb-accent/10 rounded-full blur-2xl animate-pulse delay-500" />
C:\Dev\AIRBnB\src\app\explore\page.tsx:529: <span className="ml-2 px-2 py-0.5 bg-bnb-accent text-white text-xs rounded-full animate-pulse">
C:\Dev\AIRBnB\src\app\explore\page.tsx:1125: <div className="absolute top-0 left-0 right-0 z-20 h-1 bg-gradient-to-r from-transparent via-bnb-accent to-transparent animate-pulse" />
C:\Dev\AIRBnB\src\app\host\bookings\page.tsx:128: <div key={i} className="glass-panel rounded-2xl p-6 animate-pulse">
C:\Dev\AIRBnB\src\app\host\cohost\page.tsx:240: <div key={i} className="glass-panel rounded-2xl border border-white/5 h-24 animate-pulse bg-white/5" />
C:\Dev\AIRBnB\src\app\host\earnings\page.tsx:226: <div className="h-8 w-48 bg-white/10 rounded animate-pulse" />
C:\Dev\AIRBnB\src\app\host\earnings\page.tsx:229: <div key={i} className="glass-panel rounded-2xl p-5 border border-white/5 h-28 animate-pulse bg-white/5" />
C:\Dev\AIRBnB\src\app\host\earnings\page.tsx:232: <div className="glass-panel rounded-2xl p-6 border border-white/5 h-56 animate-pulse bg-white/5" />
C:\Dev\AIRBnB\src\app\host\homes\page.tsx:130: <div key={i} className="glass-panel rounded-2xl overflow-hidden animate-pulse">
C:\Dev\AIRBnB\src\app\my-bookings\page.tsx:103: <div key={i} className="glass-panel p-8 rounded-[40px] border-white/5 animate-pulse">
C:\Dev\AIRBnB\src\app\page.tsx:186: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent group-hover:animate-pulse" />
C:\Dev\AIRBnB\src\app\reviews\page.tsx:333: <div className="min-h-screen bg-bnb-dark flex items-center justify-center text-bnb-silver animate-pulse">
C:\Dev\AIRBnB\src\app\rooms\page.tsx:21: loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-white/45 uppercase tracking-widest font-bold">Initializing Maps...</div>
C:\Dev\AIRBnB\src\app\rooms\page.tsx:510: <div className="text-bnb-silver/40 uppercase tracking-widest font-bold animate-pulse">
C:\Dev\AIRBnB\src\app\rooms\page.tsx:514: [1,2,3].map(i => <div key={i} className="h-96 bg-white/5 animate-pulse rounded-[40px]" />)
C:\Dev\AIRBnB\src\app\rooms\[id]\reviews\page.tsx:81: if (loading) return <div className="min-h-screen bg-bnb-dark flex items-center justify-center animate-pulse text-bnb-silver">Loading Verified Reviews...</div>;
C:\Dev\AIRBnB\src\app\saved\page.tsx:141: <div className="animate-pulse text-bnb-silver">Loading your favorites...</div>
C:\Dev\AIRBnB\src\app\security\page.tsx:445: <div key={i} className="animate-pulse p-6 rounded-2xl bg-white/[0.02] border border-white/5">
C:\Dev\AIRBnB\src\app\security\page.tsx:535: <div key={i} className="animate-pulse p-4 rounded-2xl bg-white/[0.02]">
C:\Dev\AIRBnB\src\app\services\page.tsx:386: <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
C:\Dev\AIRBnB\src\app\services\page.tsx:387: <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-brand/5 rounded-full blur-2xl animate-pulse delay-500" />
C:\Dev\AIRBnB\src\app\services\page.tsx:388: <div className="absolute bottom-20 right-10 w-40 h-40 bg-brand/5 rounded-full blur-3xl animate-pulse delay-1000" />
C:\Dev\AIRBnB\src\app\services\page.tsx:634: <div key={index} className="animate-pulse">
C:\Dev\AIRBnB\src\app\services\[id]\page.tsx:338: <div className="absolute top-20 left-10 w-32 h-32 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse" />
C:\Dev\AIRBnB\src\app\services\[id]\page.tsx:339: <div className="absolute bottom-20 right-10 w-40 h-40 bg-bnb-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
C:\Dev\AIRBnB\src\app\super-admin\analytics\page.tsx:65: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\analytics\page.tsx:68: <div key={i} className="glass-panel rounded-2xl p-5 h-28 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\audit-logs\page.tsx:69: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\audit-logs\page.tsx:70: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\bookings\page.tsx:85: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\bookings\page.tsx:86: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\health\page.tsx:42: degraded: { dot: 'bg-bnb-accent animate-pulse', text: 'text-bnb-accent', label: 'Degraded' },
C:\Dev\AIRBnB\src\app\super-admin\health\page.tsx:100: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\health\page.tsx:102: {[...Array(6)].map((_, i) => <div key={i} className="glass-panel rounded-2xl h-28 animate-pulse" />)}
C:\Dev\AIRBnB\src\app\super-admin\health\page.tsx:157: <span className="w-2 h-2 rounded-full bg-error animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\hosts\page.tsx:84: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\hosts\page.tsx:85: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\page.tsx:86: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\page.tsx:89: <div key={i} className="glass-panel rounded-2xl p-5 h-28 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\page.tsx:243: <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\payments\page.tsx:80: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\payments\page.tsx:81: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\properties\page.tsx:68: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\properties\page.tsx:69: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\app\super-admin\subscriptions\page.tsx:49: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\subscriptions\page.tsx:51: {[...Array(3)].map((_, i) => <div key={i} className="glass-panel rounded-2xl h-48 animate-pulse" />)}
C:\Dev\AIRBnB\src\app\super-admin\users\page.tsx:103: <div className="h-8 bg-bnb-silver/10 rounded-lg animate-pulse w-48" />
C:\Dev\AIRBnB\src\app\super-admin\users\page.tsx:104: <div className="glass-panel rounded-2xl h-96 animate-pulse" />
C:\Dev\AIRBnB\src\components\admin\DataTable.tsx:25: <div className="w-full space-y-4 animate-pulse p-8">
C:\Dev\AIRBnB\src\components\admin\EnhancedAdminDashboard.tsx:278: <div key={i} className="animate-pulse">
C:\Dev\AIRBnB\src\components\common\GatedFeature.tsx:22: if (isLoading) return <div className="animate-pulse bg-white/5 h-10 rounded-xl" />;
C:\Dev\AIRBnB\src\components\common\LanguageDetectionPrompt.tsx:33: <Globe size={32} className="animate-pulse" />
C:\Dev\AIRBnB\src\components\common\LanguageSwitcher.tsx:123: <div className={`animate-pulse ${className}`}>
C:\Dev\AIRBnB\src\components\common\NotificationDropdown.tsx:125: <div className="p-10 text-center text-bnb-silver/40 animate-pulse uppercase text-[10px] font-bold tracking-widest">
C:\Dev\AIRBnB\src\components\experiences\EnhancedExperienceCard.tsx:325: <div className="animate-pulse">
C:\Dev\AIRBnB\src\components\FavoriteButton.tsx:100: className={`${sizeClasses[size]} ${loading ? 'animate-pulse' : ''}`}
C:\Dev\AIRBnB\src\components\intelligence\AIChatbot.tsx:167: <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:54: <div className="w-8 h-8 rounded-xl bg-white/5 animate-pulse" />
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:55: <div className="h-5 w-48 rounded-lg bg-white/5 animate-pulse" />
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:59: <div key={i} className="rounded-3xl bg-white/5 animate-pulse aspect-[3/4]" />
C:\Dev\AIRBnB\src\components\intelligence\SmartStayIntelligence.tsx:135: <div className="w-16 h-16 rounded-full bg-bnb-accent/20 flex items-center justify-center text-bnb-accent mb-6 animate-pulse">
C:\Dev\AIRBnB\src\components\rooms\RoomCard.tsx:81: <div className="absolute top-0 left-0 right-0 z-20 h-1 bg-gradient-to-r from-transparent via-bnb-accent to-transparent animate-pulse" />
C:\Dev\AIRBnB\src\components\rooms\RoomCard.tsx:125: <Sparkles size={12} className="text-bnb-accent animate-pulse" />
C:\Dev\AIRBnB\src\components\rooms\SimpleMap.tsx:160: <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-white/45 uppercase tracking-widest font-bold">
C:\Dev\AIRBnB\src\components\rooms\WebMapView.tsx:10: loading: () => <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-white/45 uppercase tracking-widest font-bold">Loading map...</div>
C:\Dev\AIRBnB\src\components\rooms\WebMapView.tsx:28: <div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-white/45 uppercase tracking-widest font-bold">
C:\Dev\AIRBnB\src\components\rooms\WebMapView.tsx:35: <Suspense fallback={<div className="w-full h-full bg-bnb-dark/50 animate-pulse flex items-center justify-center text-white/45 uppercase tracking-widest font-bold">Loading map...</div>}>
C:\Dev\AIRBnB\src\components\search\AiSearchInput.tsx:91: <Sparkles className="w-5 h-5 text-[#FF5A1F] animate-pulse" />
C:\Dev\AIRBnB\src\components\ui\Skeleton.tsx:14: 'animate-pulse rounded-lg border border-neutral-200 bg-neutral-200 shadow-inner',
C:\Dev\AIRBnB\src\components\weather\WeatherWidget.tsx:194: compact ? 'animate-pulse' : 'animate-pulse',
Count: 81

### 6g. White skeleton backgrounds (contrast issue)
C:\Dev\AIRBnB\src\app\admin\users\page.tsx:166: className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium flex items-center gap-2"
C:\Dev\AIRBnB\src\components\admin\AdminImageUpload.tsx:147: <div className="w-full bg-gray-200 rounded-full h-2">
C:\Dev\AIRBnB\src\components\admin\EnhancedAdminDashboard.tsx:279: <div className="h-32 bg-gray-200 rounded-lg"></div>
C:\Dev\AIRBnB\src\components\admin\SwitchUserMenu.tsx:46: className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-medium transition-colors"
C:\Dev\AIRBnB\src\components\common\EcoScore.tsx:152: <div className="w-full bg-gray-200 rounded-full h-2">
C:\Dev\AIRBnB\src\components\common\LanguageSwitcher.tsx:124: <div className="h-10 w-32 bg-gray-200 rounded-lg"></div>
C:\Dev\AIRBnB\src\components\common\SustainabilityTags.tsx:117: : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
C:\Dev\AIRBnB\src\components\listing\ListingWizard.tsx:1308: : 'bg-gray-200'
C:\Dev\AIRBnB\src\components\ui\CloudinaryImage.tsx:215: 'flex items-center justify-center bg-gray-200 text-gray-500',
C:\Dev\AIRBnB\src\components\ui\CloudinaryUpload.tsx:287: <div className="w-full bg-gray-200 rounded-full h-2">


## 7. NAVIGATION & LAYOUT COMPLETENESS

### 7a. Root-level pages (no route group)
C:\Dev\AIRBnB\src\app\about\page.tsx
C:\Dev\AIRBnB\src\app\accessibility\page.tsx
C:\Dev\AIRBnB\src\app\admin\page.tsx
C:\Dev\AIRBnB\src\app\aircover\page.tsx
C:\Dev\AIRBnB\src\app\amenities\page.tsx
C:\Dev\AIRBnB\src\app\anti-discrimination\page.tsx
C:\Dev\AIRBnB\src\app\auth\page.tsx
C:\Dev\AIRBnB\src\app\become-owner\page.tsx
C:\Dev\AIRBnB\src\app\careers\page.tsx
C:\Dev\AIRBnB\src\app\chat\page.tsx
C:\Dev\AIRBnB\src\app\disputes\page.tsx
C:\Dev\AIRBnB\src\app\eco\page.tsx
C:\Dev\AIRBnB\src\app\experiences\page.tsx
C:\Dev\AIRBnB\src\app\explore\page.tsx
C:\Dev\AIRBnB\src\app\faq\page.tsx
C:\Dev\AIRBnB\src\app\forgot-password\page.tsx
C:\Dev\AIRBnB\src\app\gift-cards\page.tsx
C:\Dev\AIRBnB\src\app\host\page.tsx
C:\Dev\AIRBnB\src\app\how-it-works\page.tsx
C:\Dev\AIRBnB\src\app\login\page.tsx
C:\Dev\AIRBnB\src\app\messaging\page.tsx
C:\Dev\AIRBnB\src\app\monetization\page.tsx
C:\Dev\AIRBnB\src\app\my-bookings\page.tsx
C:\Dev\AIRBnB\src\app\newsroom\page.tsx
C:\Dev\AIRBnB\src\app\notifications\page.tsx
C:\Dev\AIRBnB\src\app\performance\page.tsx
C:\Dev\AIRBnB\src\app\press\page.tsx
C:\Dev\AIRBnB\src\app\pricing\page.tsx
C:\Dev\AIRBnB\src\app\profile\page.tsx
C:\Dev\AIRBnB\src\app\register\page.tsx
C:\Dev\AIRBnB\src\app\reset-password\page.tsx
C:\Dev\AIRBnB\src\app\reviews\page.tsx
C:\Dev\AIRBnB\src\app\rooms\page.tsx
C:\Dev\AIRBnB\src\app\saved\page.tsx
C:\Dev\AIRBnB\src\app\security\page.tsx
C:\Dev\AIRBnB\src\app\services\page.tsx
C:\Dev\AIRBnB\src\app\status\page.tsx
C:\Dev\AIRBnB\src\app\subscription\page.tsx
C:\Dev\AIRBnB\src\app\super-admin\page.tsx
C:\Dev\AIRBnB\src\app\super-admin-login\page.tsx
C:\Dev\AIRBnB\src\app\support\page.tsx
C:\Dev\AIRBnB\src\app\your-experience\page.tsx
C:\Dev\AIRBnB\src\app\your-home\page.tsx
C:\Dev\AIRBnB\src\app\your-service\page.tsx

### 7b. Route groups detected
No route groups

### 7c. Layout files — Header/Footer presence
src\app\admin\layout.tsx | Header: ❌ | Footer: ❌
src\app\host\layout.tsx | Header: ❌ | Footer: ❌
src\app\layout.tsx | Header: ❌ | Footer: ❌
src\app\super-admin\layout.tsx | Header: ✅ | Footer: ❌


## 8. AI-WASHING INSTANCES

### 8a. Sparkle/magic icons
C:\Dev\AIRBnB\src\app\admin\ai\page.tsx:61: Sparkles,
C:\Dev\AIRBnB\src\app\admin\ai\page.tsx:477: { id: 'features', label: 'AI Features', icon: <Sparkles className="w-4 h-4" /> },
C:\Dev\AIRBnB\src\app\admin\ai-tools\page.tsx:4: import { Sparkles, MessageSquare, Bot, Zap, Settings, ArrowRight, ShieldCheck, Globe, Languages } from 'lucide-react';
C:\Dev\AIRBnB\src\app\admin\ai-tools\page.tsx:18: <Sparkles className="w-3 h-3" /> {t('host.enterprise_intelligence')}
C:\Dev\AIRBnB\src\app\admin\ai-tools\page.tsx:125: <Sparkles size={80} className="text-bnb-accent" />
C:\Dev\AIRBnB\src\app\admin\layout.tsx:9: import { Lock, Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\app\admin\layout.tsx:125: <Sparkles size={16} /> Upgrade to Pro
C:\Dev\AIRBnB\src\app\admin\page.tsx:10: Sparkles
C:\Dev\AIRBnB\src\app\admin\page.tsx:97: <Sparkles className="text-bnb-accent" size={20} />
C:\Dev\AIRBnB\src\app\chat\page.tsx:8: import { ArrowLeft, Search, MessageSquare, Send, Sparkles, Trash2, X } from 'lucide-react';
C:\Dev\AIRBnB\src\app\explore\page.tsx:5: import { Search, MapPin, Calendar, Users, Filter, Home, Briefcase, Compass, Star, Clock, DollarSign, ChevronRight, Heart, Shield, Award, Wifi, Car, Dumbbell, Utensils, Waves, Mountain, Trees, Building, Camera, Sparkles, Zap, X, SlidersHorizontal, Grid3x3, Loader2, TrendingUp, Navigation, Loader } from 'lucide-react';
C:\Dev\AIRBnB\src\app\explore\page.tsx:507: <Sparkles className="w-4 h-4 text-bnb-accent" />
C:\Dev\AIRBnB\src\app\explore\page.tsx:749: {location.type === 'hidden' && '✨'}
C:\Dev\AIRBnB\src\app\explore\page.tsx:1083: <Sparkles className="w-4 h-4 text-bnb-accent" />
C:\Dev\AIRBnB\src\app\host\pricing\page.tsx:9: AlertCircle, Loader2, Info, ChevronDown, BarChart3, Calendar, Sparkles
C:\Dev\AIRBnB\src\app\host\pricing\page.tsx:384: <Sparkles className="w-4 h-4 text-bnb-accent" />
C:\Dev\AIRBnB\src\app\host\pricing\page.tsx:396: {isGeneratingSuggestion ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
C:\Dev\AIRBnB\src\app\my-bookings\[id]\itinerary\page.tsx:5: import { ChevronLeft, MapPin, Clock, Calendar, Zap, Sparkles, CheckCircle2 } from 'lucide-react';
C:\Dev\AIRBnB\src\app\my-bookings\[id]\itinerary\page.tsx:62: <Sparkles className="text-bnb-accent" />
C:\Dev\AIRBnB\src\app\page.tsx:13: import { Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\app\page.tsx:186: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent group-hover:animate-pulse" />
C:\Dev\AIRBnB\src\app\rooms\page.tsx:10: import { Search, MapPin, Compass, Star, Laptop, Heart, Users, Mountain, Calendar, SlidersHorizontal, Home, Filter, X, Sparkles, DollarSign } from 'lucide-react';
C:\Dev\AIRBnB\src\app\rooms\page.tsx:295: <Sparkles className="w-4 h-4 text-bnb-accent" />
C:\Dev\AIRBnB\src\app\rooms\[id]\page.tsx:25: Sparkles,
C:\Dev\AIRBnB\src\app\rooms\[id]\page.tsx:341: <Sparkles size={24} />
C:\Dev\AIRBnB\src\components\common\GatedFeature.tsx:2: import { Lock, Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\components\common\GatedFeature.tsx:55: <Sparkles size={10} className="text-bnb-accent fill-bnb-accent" />
C:\Dev\AIRBnB\src\components\host\HostOptimizationTips.tsx:8: Sparkles, Loader2, ChevronDown, ChevronUp,
C:\Dev\AIRBnB\src\components\host\HostOptimizationTips.tsx:80: <Sparkles className="w-3.5 h-3.5" />
C:\Dev\AIRBnB\src\components\host\HostOptimizationTips.tsx:157: {categoryIcon[tip.category] ?? <Sparkles className="w-3.5 h-3.5" />}
C:\Dev\AIRBnB\src\components\host\SmartPricingAssistant.tsx:4: import { Sparkles, TrendingUp, DollarSign, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
C:\Dev\AIRBnB\src\components\host\SmartPricingAssistant.tsx:69: <Sparkles className="w-5 h-5 text-bnb-accent" />
C:\Dev\AIRBnB\src\components\host\SmartPricingAssistant.tsx:149: <Sparkles className="w-4 h-4 text-bnb-accent" /> AI Reasoning
C:\Dev\AIRBnB\src\components\intelligence\AIChatbot.tsx:5: import { Sparkles, X, Send, RotateCcw, ChevronDown, Bot } from 'lucide-react';
C:\Dev\AIRBnB\src\components\intelligence\AIChatbot.tsx:162: <Sparkles className="w-4 h-4 text-white" />
C:\Dev\AIRBnB\src\components\intelligence\AIChatbot.tsx:332: <Sparkles className="w-5 h-5" />
C:\Dev\AIRBnB\src\components\intelligence\AvailabilitySuggestions.tsx:8: Sparkles, ChevronDown, ChevronUp, Loader2, AlertTriangle
C:\Dev\AIRBnB\src\components\intelligence\AvailabilitySuggestions.tsx:95: <Sparkles className="w-3.5 h-3.5" />
C:\Dev\AIRBnB\src\components\intelligence\AvailabilitySuggestions.tsx:181: {iconMap[insight.icon] ?? <Sparkles className="w-4 h-4" />}
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:9: import { Sparkles, Star, MapPin, ChevronRight, TrendingUp } from 'lucide-react';
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:75: <Sparkles className="w-4 h-4" />
C:\Dev\AIRBnB\src\components\intelligence\RecommendedForYou.tsx:137: <Sparkles className="w-2.5 h-2.5 text-bnb-accent flex-shrink-0" />
C:\Dev\AIRBnB\src\components\intelligence\SmartStayIntelligence.tsx:4: import { Sparkles, TrendingUp, Zap, ShieldCheck, Lock, ChevronRight, BarChart3, AlertCircle } from 'lucide-react';
C:\Dev\AIRBnB\src\components\intelligence\SmartStayIntelligence.tsx:51: <Sparkles size={24} />
C:\Dev\AIRBnB\src\components\intelligence\SmartStayIntelligence.tsx:121: <Sparkles size={24} />
C:\Dev\AIRBnB\src\components\layout\AdminSidebar.tsx:16: Sparkles,
C:\Dev\AIRBnB\src\components\layout\AdminSidebar.tsx:54: { name: 'AI Concierge', href: '/admin/ai-tools', icon: Sparkles },
C:\Dev\AIRBnB\src\components\layout\Navbar.tsx:6: import { Menu, X, Bell, User, LogOut, ChevronDown, ShieldCheck, XCircle, Globe, Sparkles, MessageSquare, Award, AlertTriangle, Umbrella, Search, Home, Calendar, Heart, Settings, Compass, Briefcase, Plus } from 'lucide-react';
C:\Dev\AIRBnB\src\components\layout\Navbar.tsx:382: <Sparkles className="w-4 h-4" /> Upgrade Plan
C:\Dev\AIRBnB\src\components\layout\Navbar.tsx:550: <Sparkles className="w-4 h-4 inline mr-2" />
C:\Dev\AIRBnB\src\components\rooms\RoomCard.tsx:8: import { ArrowRight, Star, Heart, MapPin, Sparkles, Lock, ShieldCheck, Zap, MessageCircle } from 'lucide-react';
C:\Dev\AIRBnB\src\components\rooms\RoomCard.tsx:125: <Sparkles size={12} className="text-bnb-accent animate-pulse" />
C:\Dev\AIRBnB\src\components\search\AiSearchInput.tsx:4: import { Sparkles, ArrowRight, Loader2, X } from 'lucide-react';
C:\Dev\AIRBnB\src\components\search\AiSearchInput.tsx:91: <Sparkles className="w-5 h-5 text-[#FF5A1F] animate-pulse" />
C:\Dev\AIRBnB\src\components\search\AiSearchInput.tsx:139: <Sparkles className="w-3 h-3" />
C:\Dev\AIRBnB\src\components\search\AiSearchInput.tsx:148: Powered by <Sparkles className="w-4 h-4 text-[#FF5A1F]" /> Smart Stay Intelligence
C:\Dev\AIRBnB\src\components\search\AiSearchModal.tsx:5: import { Search, X, Sparkles, Loader2 } from 'lucide-react';
C:\Dev\AIRBnB\src\components\search\AiSearchModal.tsx:59: <Sparkles className="h-5 w-5" />
C:\Dev\AIRBnB\src\components\search\DesktopSearchBar.tsx:5: import { Search, Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\components\search\DesktopSearchBar.tsx:62: <Sparkles className={clsx("w-4 h-4", mode === 'ai' ? "text-brand-primary" : "text-text-secondary")} />
C:\Dev\AIRBnB\src\components\search\EnhancedFilterSystem.tsx:7: Utensils, Waves, Mountain, Trees, Building, Camera, Filter, Home, Briefcase, Compass, Sparkles,
C:\Dev\AIRBnB\src\components\search\EnhancedFilterSystem.tsx:41: { id: 'unique', label: 'Unique Stay', icon: <Sparkles className="w-5 h-5" /> },
C:\Dev\AIRBnB\src\components\search\LocationSuggestions.tsx:6: MapPin, Clock, TrendingUp, Navigation, Search, X, ChevronRight, Sparkles,
C:\Dev\AIRBnB\src\components\search\ModernDatePicker.tsx:5: import { Calendar, ChevronLeft, ChevronRight, X, Check, Clock, Sun, Moon, Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\components\search\ModernDatePicker.tsx:122: { label: 'This weekend', days: 2, icon: <Sparkles className="w-4 h-4" /> },
C:\Dev\AIRBnB\src\components\search\SingleDatePicker.tsx:5: import { Calendar, ChevronLeft, ChevronRight, X, Check, Clock, Sun, Moon, Sparkles } from 'lucide-react';
C:\Dev\AIRBnB\src\components\search\SingleDatePicker.tsx:79: { label: 'This weekend', days: 2, icon: <Sparkles className="w-4 h-4" /> },
C:\Dev\AIRBnB\src\components\sections\MobileHero.tsx:6: import { Search, MapPin, Calendar, Users, Sparkles, TrendingUp, Compass } from 'lucide-react';
C:\Dev\AIRBnB\src\components\sections\MobileHero.tsx:145: { icon: Sparkles, label: 'Iconic' },
Count: 69

### 8b. AI-label strings in JSX
C:\Dev\AIRBnB\src\app\explore\page.tsx:508: <span className="text-xs font-bold text-bnb-cream uppercase tracking-wider">AI-Powered Search</span>
C:\Dev\AIRBnB\src\app\page.tsx:187: AI Magic Search
C:\Dev\AIRBnB\src\app\rooms\page.tsx:178: // Handle AI Search Query
C:\Dev\AIRBnB\src\app\rooms\page.tsx:291: {/* AI Filter Chips */}
C:\Dev\AIRBnB\src\components\search\AiSearchModal.tsx:60: AI Magic Search
C:\Dev\AIRBnB\src\components\search\DesktopSearchBar.test.tsx:50: const aiToggle = screen.getByTitle('Switch to AI Search');
C:\Dev\AIRBnB\src\components\search\DesktopSearchBar.tsx:60: title={mode === 'manual' ? "Switch to AI Search" : "Switch to Manual Search"}

### 8c. Hardcoded trending badges
C:\Dev\AIRBnB\src\app\explore\page.tsx:1084: <span className="text-xs font-bold text-bnb-accent uppercase tracking-wider">Trending</span>


## 9. i18n TRANSLATION AUDIT

### 9a. Translation files present
No translation files found

### 9b. Key count per language file

### 9c. Missing namespaces vs English baseline
  en.json not found — cannot diff


## 10. ENVIRONMENT VARIABLES

### 10a. Env vars referenced in Frontend code
NEXT_PUBLIC_GOOGLE_CLIENT_ID
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SUPABASE_URL
process.env.AI_MODEL
process.env.AI_PROVIDER
process.env.ANTHROPIC_API_KEY
process.env.API_KEY
process.env.CLOUDINARY_API_KEY
process.env.CLOUDINARY_API_SECRET
process.env.CLOUDINARY_CLOUD_NAME
process.env.EXPO_PUBLIC_API_BASE_URL
process.env.EXPO_PUBLIC_APP_URL
process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME
process.env.EXPO_PUBLIC_DEBUG_MODE
process.env.EXPO_PUBLIC_ENABLE_DEV_TOOLS
process.env.EXPO_PUBLIC_ENABLE_LOGGING
process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA
process.env.EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITORING
process.env.EXPO_PUBLIC_ENABLE_SUPER_ADMIN
process.env.EXPO_PUBLIC_FEATURE_ANALYTICS
process.env.EXPO_PUBLIC_FEATURE_ENHANCED_SEARCH
process.env.EXPO_PUBLIC_FEATURE_NEW_BOOKING
process.env.EXPO_PUBLIC_FEATURE_REALTIME
process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID
process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
process.env.EXPO_PUBLIC_MAPBOX_TOKEN
process.env.EXPO_PUBLIC_WS_URL
process.env.MISTRAL_API_BASE_URL
process.env.MISTRAL_API_KEY
process.env.NEXT_PUBLIC_AI_ASSISTANT_URL
process.env.NEXT_PUBLIC_AI_MODEL
process.env.NEXT_PUBLIC_AI_PROVIDER
process.env.NEXT_PUBLIC_ALLOW_ADMIN_UI
process.env.NEXT_PUBLIC_API_TOKEN
process.env.NEXT_PUBLIC_API_URL
process.env.NEXT_PUBLIC_APP_URL
process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY
process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
process.env.NEXT_PUBLIC_DEBUG_MODE
process.env.NEXT_PUBLIC_ENABLE_DEBUG_MODE
process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS
process.env.NEXT_PUBLIC_ENABLE_LOGGING
process.env.NEXT_PUBLIC_ENABLE_MOCK_DATA
process.env.NEXT_PUBLIC_ENABLE_PERFORMANCE_MONITORING
process.env.NEXT_PUBLIC_ENABLE_SUPER_ADMIN
process.env.NEXT_PUBLIC_ENV
process.env.NEXT_PUBLIC_FEATURE_ANALYTICS
process.env.NEXT_PUBLIC_FEATURE_ENHANCED_SEARCH
process.env.NEXT_PUBLIC_FEATURE_NEW_BOOKING
process.env.NEXT_PUBLIC_FEATURE_REALTIME
process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY
process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN
process.env.NEXT_PUBLIC_MAPBOX_STYLE_URL
process.env.NEXT_PUBLIC_MAPBOX_TOKEN
process.env.NEXT_PUBLIC_SOCKET_URL
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
process.env.NEXT_PUBLIC_SUPABASE_URL
process.env.NEXT_PUBLIC_WS_URL
process.env.NODE_ENV
process.env.OPENAI_API_BASE_URL
process.env.OPENAI_API_KEY

### 10b. .env files present (Frontend)
  .env.local (4455 bytes)
  .env.example (4024 bytes)

### 10c. .env files present (Backend)
  .env (7971 bytes)
  .env.example (6419 bytes)

### 10d. Critical env vars — SET or MISSING
Frontend (.env.local):
  ❌ NEXT_PUBLIC_SUPABASE_URL
  ❌ NEXT_PUBLIC_SUPABASE_ANON_KEY
  ✅ SUPABASE_SERVICE_ROLE_KEY
Backend (.env):
  ✅ SUPABASE_URL
  ✅ SUPABASE_SERVICE_ROLE_KEY
  ✅ SUPABASE_ANON_KEY
  ✅ MPESA_CONSUMER_KEY
  ✅ MPESA_CONSUMER_SECRET
  ✅ MPESA_SHORTCODE
  ✅ MPESA_PASSKEY
  ✅ JWT_SECRET
  ✅ CLOUDINARY_CLOUD_NAME
  ✅ SENDGRID_API_KEY


## 11. DATABASE STATE

### 11a. Migration files
supabase/migrations/ not found

### 11b. Tables referenced in code
  amenities
  audit_logs
  blocked_users
  bookings
  co_host_invitations
  co_host_permissions
  conversations
  expense_categories
  expenses
  messages
  notifications
  payments
  payouts
  profiles
  reviews
  room_images
  rooms
  subscription_plans
  subscriptions
  users

### 11c. Seed scripts present
C:\Dev\AIRBnB\bnb-backend\scripts\seed-test-users.ts
C:\Dev\AIRBnB\bnb-backend\supabase\migrations\0016_seed.sql


## 12. TEST INFRASTRUCTURE

### 12a. Test files (all stacks)
C:\Dev\AIRBnB\bnb-backend\tests\integration.test.ts
C:\Dev\AIRBnB\src\components\search\DesktopSearchBar.test.tsx
C:\Dev\AIRBnB\src\__tests__\smoke.test.ts
C:\Dev\AIRBnB\tests\datepickers.spec.ts
C:\Dev\AIRBnB\verify-search-bar.spec.ts

### 12b. Backend test/script files
  cleanup-test-users.ts
  seed-supabase-test-users.mjs
  seed-test-users.ts
  verify-credentials.ts

### 12c. Backend test result

> bnb-backend@1.0.0 test
> tsx tests/integration.test.ts

==============================================
🚀 RUNNING HEARTH API INTEGRATION TESTS
==============================================

🔄 Authenticating test users via Supabase...
❌ Setup failed. Did you run the seed script?

❌ TEST SUITE FAILED
Failed to login client.test@bnb.app: Invalid login credentials
Assertion failed: !(handle->flags & UV_HANDLE_CLOSING), file src\win\async.c, line 94



## 13. CODE QUALITY SIGNALS

### 13a. 'any' type usage
Total 'any' usages: 512
  512x — C

### 13b. console.log count
Total: 304

### 13c. TODO / FIXME / HACK comments
C:\Dev\AIRBnB\src\app\admin\register\page.tsx:170: placeholder="+254 7XX XXXXX"
C:\Dev\AIRBnB\src\app\checkout\payment\[id]\page.tsx:173: <Input label="Confirm Payment Number" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XXXXXXXX" leftIcon={Smartphone} />
C:\Dev\AIRBnB\src\app\host\co-hosts\page.tsx:33: // TODO: Replace with real API call to GET /api/v1/host/co-hosts
C:\Dev\AIRBnB\src\app\host\co-hosts\page.tsx:67: // TODO: Call API to POST /api/v1/host/co-hosts/invite
C:\Dev\AIRBnB\src\app\host\co-hosts\page.tsx:192: // TODO: Handle remove co-host
C:\Dev\AIRBnB\src\app\host\co-hosts\page.tsx:241: // TODO: Update permissions
C:\Dev\AIRBnB\src\app\super-admin\system\page.tsx:88: // TODO: Persist remaining system settings through an API when available.
C:\Dev\AIRBnB\bnb-backend\src\services\auth-password.service.ts:261: // TODO: Integrate with email service (SendGrid, Resend, etc.)
C:\Dev\AIRBnB\bnb-backend\src\services\HostService.ts:176: // TODO: Send invitation email to the co-host
C:\Dev\AIRBnB\bnb-backend\src\services\notifications.service.ts:213: // TODO: Implement email sending (SendGrid, AWS SES, etc.)
C:\Dev\AIRBnB\bnb-backend\src\services\notifications.service.ts:239: // TODO: Implement SMS sending (Twilio, AWS SNS, etc.)
C:\Dev\AIRBnB\bnb-backend\src\services\payments.service.ts:112: // Accept: +254XXXXXXXXX, 254XXXXXXXXX, 07XXXXXXXXX
C:\Dev\AIRBnB\bnb-backend\src\services\payments.service.ts:114: /^\+254\d{9}$/, // +254XXXXXXXXX
C:\Dev\AIRBnB\bnb-backend\src\services\payments.service.ts:115: /^254\d{9}$/, // 254XXXXXXXXX
C:\Dev\AIRBnB\bnb-backend\src\services\payments.service.ts:116: /^07\d{8}$/, // 07XXXXXXXXX (Kenya format)
C:\Dev\AIRBnB\bnb-backend\src\services\payments.service.ts:130: 'Invalid phone number format. Use +254XXXXXXXXX, 254XXXXXXXXX, or 07XXXXXXXXX for Kenya'
C:\Dev\AIRBnB\bnb-backend\src\services\scheduled-jobs.service.ts:205: // TODO: Implement payment retry logic
C:\Dev\AIRBnB\bnb-backend\src\services\super-admin.service.ts:85: subscriptions: { active: 0 }, // TODO: Implement subscriptions
Count: 18

### 13d. Mock/fake data left in code
C:\Dev\AIRBnB\src\components\dev\DevTools.tsx:44: const [mockDataEnabled, setMockDataEnabled] = useState(shouldUseMockData());
C:\Dev\AIRBnB\src\components\dev\DevTools.tsx:131: const newValue = !mockDataEnabled;
C:\Dev\AIRBnB\src\components\dev\DevTools.tsx:246: <Badge variant={mockDataEnabled ? 'warning' : 'neutral'}>
C:\Dev\AIRBnB\src\components\dev\DevTools.tsx:247: {mockDataEnabled ? 'ON' : 'OFF'}
C:\Dev\AIRBnB\src\lib\environment.ts:69: enableMockData: process.env.NEXT_PUBLIC_ENABLE_MOCK_DATA === 'true',
C:\Dev\AIRBnB\src\lib\environment.ts:154: enableMockData: process.env.EXPO_PUBLIC_ENABLE_MOCK_DATA === 'true',
C:\Dev\AIRBnB\src\lib\feature-flags.ts:24: OTP_MOCK_MODE: {
C:\Dev\AIRBnB\src\lib\feature-flags.ts:25: key: 'OTP_MOCK_MODE',
C:\Dev\AIRBnB\src\lib\feature-flags.ts:157: ENABLE_MOCK_DATA: {
C:\Dev\AIRBnB\src\lib\feature-flags.ts:158: key: 'ENABLE_MOCK_DATA',
C:\Dev\AIRBnB\src\styles\theme.css:5: - No hardcoded values should exist outside this file.

### 13e. useEffect with empty dependency arrays
C:\Dev\AIRBnB\src\app\super-admin\analytics\page.tsx:60: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\audit-logs\page.tsx:47: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\bookings\page.tsx:56: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\page.tsx:81: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\payments\page.tsx:62: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\properties\page.tsx:39: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\super-admin\subscriptions\page.tsx:44: useEffect(() => { load(); }, []);
C:\Dev\AIRBnB\src\app\support\page.tsx:33: useEffect(() => { searchHelp(''); }, []);
Count: 8


## 14. MOBILE-SPECIFIC AUDIT

### 14a. Mobile theme/token files
C:\Dev\AIRBnB\bnb-mobile\src\constants\colors.js
C:\Dev\AIRBnB\bnb-mobile\src\theme\colors.js

### 14b. Mobile screen list
No screens found

### 14c. Mobile navigation layouts
C:\Dev\AIRBnB\bnb-mobile\app\(tabs)\_layout.tsx
C:\Dev\AIRBnB\bnb-mobile\app\_layout.tsx


## 15. SUMMARY SCORECARD
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

| Category                        | Count             | Status                            |
|---------------------------------|-------------------|-----------------------------------|
| Frontend TypeScript Errors      | 0     | ✅ PASS        |
| Backend TypeScript Errors       | 0     | ✅ PASS        |
| Color Violations (blue/purple)  | 0      | ✅ PASS         |
| AI-Washing Instances            | 76         | ⚠️  REVIEW               |
| Pages Missing loading.tsx       | 106  | ⚠️  REVIEW      |
| Pages Missing error.tsx         | 109    | ⚠️  REVIEW        |
| TypeScript 'any' usages         | 512        | ⚠️  REVIEW     |
| TODO/FIXME/HACK comments        | 18       | ⚠️  REVIEW    |
| Translation files               | 0/4       | ⚠️  REVIEW      |
| Tables referenced in code       | 20         | ℹ️  INFO                          |
| Test files                      | 5       | ✅ OK    |

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Report complete. Generated: 2026-07-07T20:03:22.866Z