import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Package,
  ShoppingBag,
  Settings,
  Truck,
  LogOut,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  AlertCircle,
  X,
  RotateCw,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useNavigation } from '../../context/NavigationContext';
import { auth, db } from '../../lib/firebase';
import { AdminLogin } from './AdminLogin';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import { AdminSettings } from './AdminSettings';
import { AdminShipping } from './AdminShipping';

type AdminTab = 'products' | 'orders' | 'settings' | 'shipping';

const PRIMARY_OWNER_EMAIL = 'obadonimalvis89@gmail.com';

export const AdminDashboard: React.FC = () => {
  const { products, orders, dbError, clearDbError, refreshFromSupabase, isLoading } = useStore();
  const { navigateToHome } = useNavigation();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user || !user.email || !user.emailVerified) {
        setIsAuthenticated(false);
        setAuthChecking(false);
        return;
      }
      const email = user.email.toLowerCase();
      if (email === PRIMARY_OWNER_EMAIL) {
        setIsAuthenticated(true);
        setAuthChecking(false);
        refreshFromSupabase();
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'admins', email));
        const ok = snap.exists();
        setIsAuthenticated(ok);
        if (ok) refreshFromSupabase();
      } catch {
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    });
    return () => unsub();
  }, [refreshFromSupabase]);

  const handleLogout = async () => {
    await signOut(auth);
    setIsAuthenticated(false);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-onyx flex items-center justify-center text-zinc-400 font-mono text-xs">
        Verifying admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onLogin={() => {
          setIsAuthenticated(true);
          refreshFromSupabase();
        }}
      />
    );
  }

  const outOfStockCount = products.filter((p) => p.inStock === false).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  return (
    <div className="min-h-screen bg-onyx text-white pt-5 sm:pt-12 pb-28 md:pb-20 px-4 sm:px-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 border-b border-white/10 mb-5 sm:mb-8">
        <div>
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-mono text-brand-purple-light uppercase tracking-widest font-bold">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span>Athletic You Portal</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-heading font-black text-white mt-0.5 sm:mt-1">
            STORE CMS & ADMIN
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={navigateToHome}
            className="flex-1 md:flex-none min-h-[44px] px-3.5 sm:px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 border border-white/10 transition-colors cursor-pointer"
          >
            <span>Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLogout}
            className="min-h-[44px] px-3.5 sm:px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 font-mono text-xs font-bold flex items-center justify-center gap-1.5 border border-red-500/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Database Error Banner */}
      <AnimatePresence>
        {dbError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 sm:mb-8 p-4 sm:p-5 rounded-2xl bg-red-500/15 border-2 border-red-500/40 text-red-300 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-red-500/20 text-red-400 shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-xs uppercase font-bold text-red-400">
                  <span>Database Write/Sync Failure</span>
                </div>
                <p className="text-xs sm:text-sm font-mono text-white mt-1 break-all bg-black/40 p-2.5 rounded-xl border border-red-500/20">
                  {dbError}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                onClick={() => refreshFromSupabase()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-white font-mono text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border border-red-500/30"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Retry Sync</span>
              </button>
              <button
                onClick={clearDbError}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Stat Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="p-3.5 sm:p-4 rounded-2xl bg-onyx-surface/60 border border-white/6">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Catalog
          </span>
          <div className="text-lg sm:text-2xl font-price font-extrabold text-white">
            {products.length} Items
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-2xl bg-onyx-surface/60 border border-white/6">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Orders
          </span>
          <div className="text-lg sm:text-2xl font-price font-extrabold text-white">
            {orders.length}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-2xl bg-onyx-surface/60 border border-white/6">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Pending
          </span>
          <div className={`text-lg sm:text-2xl font-price font-extrabold ${pendingOrdersCount > 0 ? 'text-amber-400' : 'text-white'}`}>
            {pendingOrdersCount}
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-2xl bg-onyx-surface/60 border border-white/6">
          <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
            Out of Stock
          </span>
          <div className={`text-lg sm:text-2xl font-price font-extrabold ${outOfStockCount > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
            {outOfStockCount}
          </div>
        </div>
      </div>

      {/* Desktop Tab Navigation */}
      <div className="hidden md:flex items-center gap-2 overflow-x-auto pb-2 mb-8 border-b border-white/8 scrollbar-none">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-5 py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'products'
              ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
              : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Hardware Inventory</span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/40 text-[10px]">
            {products.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-5 py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'orders'
              ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
              : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Customer Orders</span>
          {pendingOrdersCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black font-extrabold text-[10px]">
              {pendingOrdersCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-5 py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
              : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Bank & Store Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('shipping')}
          className={`px-5 py-3 rounded-2xl font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'shipping'
              ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20'
              : 'bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Shipping Rates</span>
        </button>
      </div>

      {/* Main Tab Panels */}
      <div>
        {activeTab === 'products' && <AdminProducts />}
        {activeTab === 'orders' && <AdminOrders />}
        {activeTab === 'settings' && <AdminSettings />}
        {activeTab === 'shipping' && <AdminShipping />}
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Admin navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-onyx-surface/95 backdrop-blur-xl border-t border-white/10 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => setActiveTab('products')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'products'
                ? 'bg-brand-purple/20 text-brand-purple-light'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Products</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`relative min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-brand-purple/20 text-brand-purple-light'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {pendingOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-black font-extrabold text-[9px] flex items-center justify-center">
                  {pendingOrdersCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Orders</span>
          </button>

          <button
            onClick={() => setActiveTab('shipping')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'shipping'
                ? 'bg-brand-purple/20 text-brand-purple-light'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Truck className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Shipping</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-brand-purple/20 text-brand-purple-light'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
