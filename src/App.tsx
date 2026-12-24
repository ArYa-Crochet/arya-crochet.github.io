/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminPinModal } from './components/AdminPinModal';
import { OrderModal } from './components/OrderModal';
import { Storefront } from './components/Storefront';
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './data/defaults';
import { FilterTab, Product, StoreSettings } from './types/store';
import {
  createStoreProduct,
  deleteStoreProduct,
  fetchStoreProducts,
  loadAdminPin,
  loadProducts,
  loadSettings,
  saveAdminPin,
  saveProducts,
  saveSettings,
  subscribeStoreProducts,
  updateStoreProduct,
} from './utils/storage';

function hasAdminUrlTrigger(): boolean {
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#admin' || params.get('admin') === '1';
}

function clearAdminUrlTrigger(): void {
  const url = new URL(window.location.href);
  let changed = false;

  if (url.hash.toLowerCase() === '#admin') {
    url.hash = '';
    changed = true;
  }

  if (url.searchParams.has('admin')) {
    url.searchParams.delete('admin');
    changed = true;
  }

  if (changed) {
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
}

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [settings, setSettings] = useState<StoreSettings>(() => loadSettings());
  const [adminPin, setAdminPin] = useState<string>(() => loadAdminPin());
  const [activeFilter, setActiveFilter] = useState<FilterTab>('Semua');
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const syncProducts = useCallback(async () => {
    const result = await fetchStoreProducts();
    setProducts(result.products);
  }, []);

  useEffect(() => {
    void syncProducts();
    const unsubscribe = subscribeStoreProducts(() => {
      void syncProducts();
    });
    return unsubscribe;
  }, [syncProducts]);

  const handleOpenAdmin = useCallback(() => {
    if (isAdminAuthenticated) {
      setIsAdminView(true);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      setIsPinModalOpen(true);
    }
  }, [isAdminAuthenticated]);

  // Trigger akses admin rahasia lewat URL `#admin` atau `?admin=1`
  useEffect(() => {
    if (hasAdminUrlTrigger()) {
      handleOpenAdmin();
    }

    const handleHashChange = () => {
      if (hasAdminUrlTrigger()) {
        handleOpenAdmin();
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [handleOpenAdmin]);

  const handleCreateProduct = async (
    input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>
  ) => {
    const result = await createStoreProduct(input, products);
    if (result.ok) {
      setProducts(result.products);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleUpdateProduct = async (
    id: string,
    input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>
  ) => {
    const result = await updateStoreProduct(id, input, products);
    if (result.ok) {
      setProducts(result.products);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleDeleteProduct = async (id: string) => {
    const result = await deleteStoreProduct(id, products);
    if (result.ok) {
      setProducts(result.products);
    }
    return { ok: result.ok, error: result.error };
  };

  const handleSaveSettings = (nextSettings: StoreSettings) => {
    const result = saveSettings(nextSettings);
    if (result.ok) {
      setSettings(nextSettings);
    }
    return result;
  };

  const handleSaveAdminPin = (nextPin: string) => {
    const result = saveAdminPin(nextPin);
    if (result.ok) {
      setAdminPin(nextPin.trim());
    }
    return result;
  };

  const handleResetDefaults = () => {
    saveProducts(DEFAULT_PRODUCTS);
    saveSettings(DEFAULT_SETTINGS);
    setProducts(DEFAULT_PRODUCTS);
    setSettings(DEFAULT_SETTINGS);
  };

  const handleClosePinModal = () => {
    setIsPinModalOpen(false);
    clearAdminUrlTrigger();
  };

  const handlePinSuccess = () => {
    setIsAdminAuthenticated(true);
    setIsPinModalOpen(false);
    setIsAdminView(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToStore = () => {
    setIsAdminView(false);
    clearAdminUrlTrigger();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    setIsAdminView(false);
    clearAdminUrlTrigger();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (isAdminView && isAdminAuthenticated) {
    return (
      <AdminDashboard
        products={products}
        settings={settings}
        onCreateProduct={handleCreateProduct}
        onUpdateProduct={handleUpdateProduct}
        onDeleteProduct={handleDeleteProduct}
        onSaveSettings={handleSaveSettings}
        adminPin={adminPin}
        onSaveAdminPin={handleSaveAdminPin}
        onResetDefaults={handleResetDefaults}
        onBackToStore={handleBackToStore}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <>
      <Storefront
        products={products}
        settings={settings}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onSelectOrderProduct={setOrderProduct}
        onOpenAdmin={handleOpenAdmin}
      />

      <OrderModal
        product={orderProduct}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setOrderProduct(null)}
      />

      <AdminPinModal
        isOpen={isPinModalOpen}
        currentPin={adminPin}
        onClose={handleClosePinModal}
        onSuccess={handlePinSuccess}
      />
    </>
  );
}
