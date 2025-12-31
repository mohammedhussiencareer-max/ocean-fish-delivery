import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect } from "wouter";
import CartDrawer from "./components/CartDrawer";
import NotificationBanner from "./components/NotificationBanner";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import BackToTop from "./components/BackToTop";
import CookieConsent from "./components/CookieConsent";
import InstallPrompt from "./components/InstallPrompt";
import ErrorBoundary from "./components/ErrorBoundary";
import ScrollToTop from "./components/ScrollToTop";
import { useBackNavigation } from "./hooks/useBackNavigation";
import { CartProvider } from "./contexts/CartContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AdminProvider, useAdmin } from "./contexts/AdminContext";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import ProductDetails from "./pages/ProductDetails";
import Sides from "./pages/Sides";
import SideDetails from "./pages/SideDetails";
import OrderTracking from "./pages/OrderTracking";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminSettings from "./pages/admin/Settings";
import FishManager from "./pages/admin/FishManager";
import DriversManager from "./pages/admin/DriversManager";
import CustomersManager from "./pages/admin/CustomersManager";
import FollowUps from "./pages/admin/FollowUps";
import Analytics from "./pages/admin/Analytics";
import MessageTemplates from "./pages/admin/MessageTemplates";
import DriverLogin from "./pages/driver/Login";
import DriverDashboard from "./pages/driver/Dashboard";
import MyOrders from "./pages/MyOrders";
import VerifyMagicLink from "./pages/VerifyMagicLink";

// Protected route wrapper for admin pages
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAdmin();

  if (!isAuthenticated) {
    return <Redirect to="/admin/login" />;
  }

  return <Component />;
}

// Back navigation guard - prevents back button from closing the app
function BackNavigationGuard() {
  useBackNavigation('/menu');
  return null;
}

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/menu" component={Menu} />
      <Route path="/product/:id" component={ProductDetails} />
      <Route path="/sides" component={Sides} />
      <Route path="/side/:id" component={SideDetails} />
      <Route path="/track/:trackingNumber" component={OrderTracking} />
      <Route path="/track" component={OrderTracking} />
      <Route path="/profile" component={Profile} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/my-orders" component={MyOrders} />
      <Route path="/verify/:token" component={VerifyMagicLink} />

      {/* Admin routes */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} />
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute component={AdminProducts} />
      </Route>
      <Route path="/admin/fish">
        <ProtectedRoute component={FishManager} />
      </Route>
      <Route path="/admin/drivers">
        <ProtectedRoute component={DriversManager} />
      </Route>
      <Route path="/admin/customers">
        <ProtectedRoute component={CustomersManager} />
      </Route>
      <Route path="/admin/follow-ups">
        <ProtectedRoute component={FollowUps} />
      </Route>
      <Route path="/admin/analytics">
        <ProtectedRoute component={Analytics} />
      </Route>
      <Route path="/admin/templates">
        <ProtectedRoute component={MessageTemplates} />
      </Route>
      <Route path="/admin/orders">
        <ProtectedRoute component={AdminOrders} />
      </Route>
      <Route path="/admin/settings">
        <ProtectedRoute component={AdminSettings} />
      </Route>

      {/* Driver routes */}
      <Route path="/driver/login" component={DriverLogin} />
      <Route path="/driver" component={DriverDashboard} />

      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        switchable={true}
      >
        <AdminProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <CartDrawer />
              <NotificationBanner />
              <FloatingWhatsApp />
              <BackToTop />
              <CookieConsent />
              <InstallPrompt />
              <ScrollToTop />
              <BackNavigationGuard />
              <Router />
            </TooltipProvider>
          </CartProvider>
        </AdminProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
