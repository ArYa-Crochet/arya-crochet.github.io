import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types/store';
import {
  formatRupiah,
  getProductStockLabel,
  isValidAdminPin,
  readImageAsCompressedBase64,
  sanitizeWhatsappNumber,
} from '../utils/storage';
import { ProductImage } from './ProductImage';

interface AdminDashboardProps {
  products: Product[];
  settings: StoreSettings;
  onCreateProduct: (
    input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>
  ) => Promise<{ ok: boolean; error?: string }>;
  onUpdateProduct: (
    id: string,
    input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteProduct: (id: string) => Promise<{ ok: boolean; error?: string }>;
  onSaveSettings: (nextSettings: StoreSettings) => { ok: boolean; error?: string };
  adminPin: string;
  onSaveAdminPin: (nextPin: string) => { ok: boolean; error?: string };
  onResetDefaults: () => void;
  onBackToStore: () => void;
  onLogout: () => void;
}

interface ProductFormState {
  id: string | null;
  name: string;
  category: ProductCategory;
  price: string;
  stock: string;
  status: string;
  description: string;
  image: string;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  category: ProductCategory.TAS,
  price: '',
  stock: '0',
  status: 'Ready Stock',
  description: '',
  image: '',
};

const STATUS_PRESETS = ['Ready Stock', 'PO 2-3 hari', 'PO 3-5 hari', 'PO 7 hari'];

export function AdminDashboard({
  products,
  settings,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onSaveSettings,
  adminPin,
  onSaveAdminPin,
  onResetDefaults,
  onBackToStore,
  onLogout,
}: AdminDashboardProps) {
  // Quick store settings state
  const [poSlotsInput, setPoSlotsInput] = useState(String(settings.poSlots));
  const [waInput, setWaInput] = useState(settings.whatsappNumber);
  const [settingsFeedback, setSettingsFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Admin PIN settings state
  const [currentPinInput, setCurrentPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [showPins, setShowPins] = useState(false);
  const [pinFeedback, setPinFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Product form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);

  // Inline feedback & delete confirm
  const [productNotice, setProductNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const readyStockCount = products.filter((p) => p.stock > 0).length;

  const showTemporaryNotice = (type: 'success' | 'error', message: string) => {
    setProductNotice({ type, message });
    window.setTimeout(() => {
      setProductNotice((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  const handleSettingsSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedSlots = parseInt(poSlotsInput, 10);
    if (Number.isNaN(parsedSlots) || parsedSlots < 0) {
      setSettingsFeedback({
        type: 'error',
        message: 'Jumlah slot PO harus berupa angka 0 atau lebih.',
      });
      return;
    }

    const sanitizedWa = sanitizeWhatsappNumber(waInput);
    if (!sanitizedWa || sanitizedWa.length < 9) {
      setSettingsFeedback({
        type: 'error',
        message: 'Masukkan nomor WhatsApp yang valid (contoh: 6281234567890).',
      });
      return;
    }

    const result = onSaveSettings({
      poSlots: parsedSlots,
      whatsappNumber: sanitizedWa,
    });

    if (result.ok) {
      setWaInput(sanitizedWa);
      setPoSlotsInput(String(parsedSlots));
      setSettingsFeedback({
        type: 'success',
        message: 'Pengaturan toko berhasil disimpan.',
      });
      window.setTimeout(() => setSettingsFeedback(null), 3000);
    } else {
      setSettingsFeedback({
        type: 'error',
        message: result.error || 'Gagal menyimpan pengaturan.',
      });
    }
  };

  const handlePinChangeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (currentPinInput !== adminPin) {
      setPinFeedback({
        type: 'error',
        message: 'PIN saat ini tidak sesuai.',
      });
      return;
    }
    if (!isValidAdminPin(newPinInput)) {
      setPinFeedback({
        type: 'error',
        message: 'PIN baru harus terdiri dari tepat 6 digit angka.',
      });
      return;
    }
    if (newPinInput !== confirmPinInput) {
      setPinFeedback({
        type: 'error',
        message: 'Konfirmasi PIN baru tidak cocok.',
      });
      return;
    }
    if (newPinInput === adminPin) {
      setPinFeedback({
        type: 'error',
        message: 'PIN baru harus berbeda dari PIN saat ini.',
      });
      return;
    }

    const result = onSaveAdminPin(newPinInput);
    if (result.ok) {
      setCurrentPinInput('');
      setNewPinInput('');
      setConfirmPinInput('');
      setShowPins(false);
      setPinFeedback({
        type: 'success',
        message: 'PIN admin berhasil diperbarui.',
      });
      window.setTimeout(() => setPinFeedback(null), 3500);
    } else {
      setPinFeedback({
        type: 'error',
        message: result.error || 'Gagal memperbarui PIN admin.',
      });
    }
  };

  const openAddForm = () => {
    setForm(EMPTY_FORM);
    setFormError('');
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      status: product.status,
      description: product.description,
      image: product.image,
    });
    setFormError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setForm(EMPTY_FORM);
    setFormError('');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    setIsUploading(true);
    setFormError('');
    try {
      const base64 = await readImageAsCompressedBase64(file, 900, 0.78);
      setForm((prev) => ({ ...prev, image: base64 }));
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal memproses foto produk.'
      );
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const numericPrice = parseInt(form.price.replace(/\D/g, ''), 10);
    const parsedStock = parseInt(form.stock, 10);
    const numericStock = Number.isNaN(parsedStock) ? 0 : Math.max(0, parsedStock);
    const trimmedStatus = form.status.trim() || 'Ready Stock';
    const trimmedDesc = form.description.trim();

    if (!trimmedName) {
      setFormError('Nama produk wajib diisi.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setFormError('Harga produk harus lebih dari 0.');
      return;
    }
    if (!trimmedDesc) {
      setFormError('Deskripsi singkat wajib diisi.');
      return;
    }

    setIsSavingProduct(true);
    setFormError('');

    const payload = {
      name: trimmedName,
      category: form.category,
      price: numericPrice,
      stock: numericStock,
      status: trimmedStatus,
      description: trimmedDesc,
      image: form.image,
    };

    const result = form.id
      ? await onUpdateProduct(form.id, payload)
      : await onCreateProduct(payload);

    setIsSavingProduct(false);

    if (result.ok) {
      const wasEdit = Boolean(form.id);
      closeForm();
      showTemporaryNotice(
        'success',
        wasEdit
          ? `Perubahan pada "${trimmedName}" berhasil disimpan.`
          : `Produk "${trimmedName}" berhasil ditambahkan ke katalog.`
      );
    } else {
      setFormError(result.error || 'Gagal menyimpan produk.');
    }
  };

  const handleConfirmDelete = async (product: Product) => {
    const result = await onDeleteProduct(product.id);
    setPendingDeleteId(null);
    if (result.ok) {
      showTemporaryNotice('success', `Produk "${product.name}" telah dihapus.`);
    } else {
      showTemporaryNotice('error', result.error || 'Gagal menghapus produk.');
    }
  };

  const parsedPreviewPrice = parseInt(form.price.replace(/\D/g, ''), 10);

  return (
    <div className="min-h-screen bg-cream-50 text-ink-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-cream-50/95 backdrop-blur-sm border-b border-cream-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-xl font-medium text-ink-900 whitespace-nowrap shrink-0">
              ArYa Crochet
            </span>
            <span className="hidden sm:inline text-sm text-ink-400" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline text-sm text-ink-500 whitespace-nowrap shrink-0">
              Dashboard Admin
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-cream-50 bg-sage-600 hover:bg-sage-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Toko</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar Admin"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-medium text-ink-500 hover:text-ink-900 hover:bg-cream-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        {/* Heading + Quick Overview */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink-900">
              Kelola Toko &amp; Katalog
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              Semua perubahan langsung tersimpan di browser dan tampil di halaman utama toko.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>

        {/* Summary Metrics Row */}
        <section
          aria-label="Ringkasan katalog"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="bg-white border border-cream-200 rounded-xl p-5">
            <p className="text-xs text-ink-500">Total Produk</p>
            <p className="mt-1.5 text-2xl font-semibold text-ink-900 tabular-nums">
              {products.length}
            </p>
          </div>
          <div className="bg-white border border-cream-200 rounded-xl p-5">
            <p className="text-xs text-ink-500">Status Ready Stock</p>
            <p className="mt-1.5 text-2xl font-semibold text-sage-600 tabular-nums">
              {readyStockCount}
            </p>
          </div>
          <div className="bg-white border border-cream-200 rounded-xl p-5">
            <p className="text-xs text-ink-500">Slot PO Minggu Ini</p>
            <p className="mt-1.5 text-2xl font-semibold text-terracotta-700 tabular-nums">
              {settings.poSlots}
            </p>
          </div>
        </section>

        {/* Pengaturan Toko Cepat */}
        <section className="bg-white border border-cream-200 rounded-xl p-5 sm:p-6">
          <div className="pb-4 border-b border-cream-200">
            <h2 className="text-base font-semibold text-ink-900">
              Pengaturan Toko Cepat
            </h2>
            <p className="text-sm text-ink-500 mt-0.5">
              Perbarui ketersediaan slot pre-order dan nomor WhatsApp tujuan pesanan.
            </p>
          </div>

          <form
            onSubmit={handleSettingsSubmit}
            className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-4">
              <label
                htmlFor="po-slots-input"
                className="block text-sm font-medium text-ink-900 mb-1.5"
              >
                Slot PO Minggu Ini
              </label>
              <input
                id="po-slots-input"
                type="number"
                min="0"
                max="99"
                value={poSlotsInput}
                onChange={(e) => setPoSlotsInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-cream-50/60 border border-cream-300 rounded-md text-sm text-ink-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
              />
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="wa-number-input"
                className="block text-sm font-medium text-ink-900 mb-1.5"
              >
                Nomor WhatsApp Tujuan (format 628xxx)
              </label>
              <input
                id="wa-number-input"
                type="tel"
                inputMode="numeric"
                value={waInput}
                onChange={(e) => setWaInput(e.target.value)}
                placeholder="6281234567890"
                className="w-full px-3.5 py-2.5 bg-cream-50/60 border border-cream-300 rounded-md text-sm text-ink-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-cream-50 bg-sage-600 hover:bg-sage-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </button>
            </div>
          </form>

          {settingsFeedback && (
            <p
              role="status"
              className={`mt-3 text-xs font-medium ${
                settingsFeedback.type === 'success'
                  ? 'text-sage-700'
                  : 'text-red-700'
              }`}
            >
              {settingsFeedback.message}
            </p>
          )}
        </section>

        {/* Pengaturan PIN Admin (6 digit) */}
        <section className="bg-white border border-cream-200 rounded-xl p-5 sm:p-6">
          <div className="pb-4 border-b border-cream-200 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-ink-900">
                Pengaturan PIN Admin (6 Digit)
              </h2>
              <p className="text-sm text-ink-500 mt-0.5">
                Ganti PIN secara berkala untuk menjaga keamanan akses Dashboard Admin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPins((prev) => !prev)}
              aria-label={showPins ? 'Sembunyikan angka PIN' : 'Tampilkan angka PIN'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-700 bg-cream-100 hover:bg-cream-200 rounded-md transition-colors cursor-pointer shrink-0"
            >
              {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPins ? 'Sembunyikan' : 'Lihat'}</span>
            </button>
          </div>

          <form
            onSubmit={handlePinChangeSubmit}
            className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-3">
              <label
                htmlFor="current-pin-input"
                className="block text-sm font-medium text-ink-900 mb-1.5"
              >
                PIN Saat Ini
              </label>
              <input
                id="current-pin-input"
                type={showPins ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={currentPinInput}
                onChange={(e) => {
                  setCurrentPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (pinFeedback) setPinFeedback(null);
                }}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 bg-cream-50/60 border border-cream-300 rounded-md text-sm text-ink-900 tracking-[0.25em] tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="new-pin-input"
                className="block text-sm font-medium text-ink-900 mb-1.5"
              >
                PIN Baru (6 digit)
              </label>
              <input
                id="new-pin-input"
                type={showPins ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={newPinInput}
                onChange={(e) => {
                  setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (pinFeedback) setPinFeedback(null);
                }}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 bg-cream-50/60 border border-cream-300 rounded-md text-sm text-ink-900 tracking-[0.25em] tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="confirm-pin-input"
                className="block text-sm font-medium text-ink-900 mb-1.5"
              >
                Konfirmasi PIN Baru
              </label>
              <input
                id="confirm-pin-input"
                type={showPins ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={confirmPinInput}
                onChange={(e) => {
                  setConfirmPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (pinFeedback) setPinFeedback(null);
                }}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 bg-cream-50/60 border border-cream-300 rounded-md text-sm text-ink-900 tracking-[0.25em] tabular-nums focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <KeyRound className="w-4 h-4" />
                <span>Simpan PIN Baru</span>
              </button>
            </div>
          </form>

          {pinFeedback && (
            <p
              role="status"
              className={`mt-3 text-xs font-medium ${
                pinFeedback.type === 'success'
                  ? 'text-sage-700'
                  : 'text-red-700'
              }`}
            >
              {pinFeedback.message}
            </p>
          )}
        </section>

        {/* Product Notice */}
        {productNotice && (
          <div
            role="status"
            className={`px-4 py-3 rounded-lg border text-sm font-medium ${
              productNotice.type === 'success'
                ? 'bg-sage-50 border-sage-100 text-sage-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {productNotice.message}
          </div>
        )}

        {/* Daftar Produk */}
        <section className="bg-white border border-cream-200 rounded-xl overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink-900">
                Daftar Produk ({products.length})
              </h2>
              <p className="text-xs text-ink-500 mt-0.5">
                Klik Edit untuk memperbarui foto, harga, status PO, atau deskripsi.
              </p>
            </div>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-ink-900 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Pulihkan data awal</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink-700">Reset semua produk &amp; pengaturan?</span>
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                    setPoSlotsInput('5');
                    setWaInput('6281234567890');
                    showTemporaryNotice('success', 'Data awal berhasil dipulihkan.');
                  }}
                  className="px-2.5 py-1 bg-terracotta-600 text-cream-50 rounded font-medium hover:bg-terracotta-700 cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1 text-ink-500 hover:text-ink-900 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          {products.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-base font-medium text-ink-900">Katalog masih kosong</p>
              <p className="text-sm text-ink-500 mt-1">
                Tambahkan produk pertamamu agar langsung muncul di halaman utama toko.
              </p>
              <button
                type="button"
                onClick={openAddForm}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Produk</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-cream-100/70 border-b border-cream-200 text-xs font-medium text-ink-500">
                    <th className="py-3 pl-5 sm:pl-6 pr-3">Produk</th>
                    <th className="py-3 px-3 hidden md:table-cell">Kategori</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Stok / Status</th>
                    <th className="py-3 px-3 text-right">Harga</th>
                    <th className="py-3 pl-3 pr-5 sm:pr-6 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-200">
                  {products.map((product) => {
                    const isDeleting = pendingDeleteId === product.id;
                    const stockInfo = getProductStockLabel(product);
                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-cream-50/80 transition-colors"
                      >
                        <td className="py-3.5 pl-5 sm:pl-6 pr-3">
                          <div className="flex items-center gap-3.5">
                            <div className="w-14 h-11 rounded-md overflow-hidden bg-cream-100 shrink-0 border border-cream-200">
                              <ProductImage
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-ink-900 truncate max-w-[180px] sm:max-w-[260px]">
                                {product.name}
                              </p>
                              <p className="text-xs text-ink-500 md:hidden mt-0.5 truncate max-w-[180px] tabular-nums">
                                {product.category} · {stockInfo.label}
                              </p>
                              <p className="text-xs text-ink-500 hidden md:block mt-0.5 line-clamp-1 max-w-[300px]">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-sm text-ink-700 hidden md:table-cell whitespace-nowrap">
                          {product.category}
                        </td>
                        <td className="py-3.5 px-3 text-sm text-ink-700 hidden sm:table-cell whitespace-nowrap tabular-nums">
                          <span
                            className={
                              stockInfo.isReady
                                ? 'text-sage-600 font-medium'
                                : 'text-ink-700'
                            }
                          >
                            {stockInfo.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-sm font-semibold text-ink-900 text-right tabular-nums whitespace-nowrap">
                          {formatRupiah(product.price)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 sm:pr-6 text-right whitespace-nowrap">
                          {isDeleting ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleConfirmDelete(product)}
                                className="px-2.5 py-1.5 text-xs font-medium bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                              >
                                Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-2 py-1.5 text-xs font-medium text-ink-500 hover:text-ink-900 cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditForm(product)}
                                aria-label={`Edit ${product.name}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-md text-ink-500 hover:text-ink-900 hover:bg-cream-100 transition-colors cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(product.id)}
                                aria-label={`Hapus ${product.name}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-md text-ink-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Add / Edit Product Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-900/50 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          onClick={closeForm}
        >
          <div
            className="w-full sm:max-w-xl bg-cream-50 sm:rounded-xl rounded-t-2xl border border-cream-200 shadow-xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-cream-200 shrink-0">
              <h2
                id="product-form-title"
                className="font-display text-xl font-medium text-ink-900"
              >
                {form.id ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Tutup form produk"
                className="w-9 h-9 -mr-1 inline-flex items-center justify-center rounded-md text-ink-500 hover:text-ink-900 hover:bg-cream-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleProductSubmit}
              className="p-5 space-y-4 overflow-y-auto flex-1"
            >
              {/* Foto Produk (Base64 upload) */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-ink-900">
                  Foto Produk
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="w-32 aspect-[4/3] rounded-lg overflow-hidden bg-cream-100 border border-cream-200 shrink-0">
                    {form.image ? (
                      <ProductImage
                        src={form.image}
                        alt={form.name || 'Pratinjau foto produk'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-ink-400 text-xs p-2 text-center">
                        <ImagePlus className="w-5 h-5 mb-1" />
                        <span>Belum ada foto</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-ink-900 bg-white border border-cream-300 hover:bg-cream-100 rounded-md transition-colors cursor-pointer">
                        <ImagePlus className="w-4 h-4 text-terracotta-600" />
                        <span>{isUploading ? 'Memproses...' : 'Pilih Foto'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                      {form.image && (
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                          className="px-3 py-2 text-xs font-medium text-ink-500 hover:text-red-700 cursor-pointer"
                        >
                          Hapus Foto
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-ink-500">
                      Foto otomatis dikompresi ke format Base64 agar ringan disimpan di browser.
                    </p>
                  </div>
                </div>
              </div>

              {/* Nama Produk */}
              <div>
                <label
                  htmlFor="prod-name"
                  className="block text-sm font-medium text-ink-900 mb-1.5"
                >
                  Nama Produk
                </label>
                <input
                  id="prod-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Contoh: Sling Bag Rajut Daisy"
                  className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
                />
              </div>

              {/* Kategori + Harga + Stok */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="prod-category"
                    className="block text-sm font-medium text-ink-900 mb-1.5"
                  >
                    Kategori
                  </label>
                  <select
                    id="prod-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-price"
                    className="block text-sm font-medium text-ink-900 mb-1.5"
                  >
                    Harga (Rp)
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="95000"
                    className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 tabular-nums placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
                  />
                  {!Number.isNaN(parsedPreviewPrice) && parsedPreviewPrice > 0 && (
                    <p className="text-xs text-ink-500 mt-1 tabular-nums">
                      Tampilan: {formatRupiah(parsedPreviewPrice)}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="prod-stock"
                    className="block text-sm font-medium text-ink-900 mb-1.5"
                  >
                    Stok
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => setForm((prev) => ({ ...prev, stock: e.target.value }))}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 tabular-nums placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
                  />
                  <p className="text-xs text-ink-500 mt-1">
                    0 = tampilkan status PO
                  </p>
                </div>
              </div>

              {/* Status / Estimasi */}
              <div className="space-y-2">
                <label
                  htmlFor="prod-status"
                  className="block text-sm font-medium text-ink-900"
                >
                  Status / Estimasi (saat stok 0)
                </label>
                <input
                  id="prod-status"
                  type="text"
                  value={form.status}
                  onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  placeholder="Pre-Order 3-5 hari"
                  className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500"
                />
                <div className="flex flex-wrap gap-1.5">
                  {STATUS_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, status: preset }))}
                      className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer ${
                        form.status === preset
                          ? 'bg-sage-600 text-cream-50 border-sage-600'
                          : 'bg-cream-100 text-ink-700 border-cream-200 hover:bg-cream-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Deskripsi Singkat */}
              <div>
                <label
                  htmlFor="prod-desc"
                  className="block text-sm font-medium text-ink-900 mb-1.5"
                >
                  Deskripsi Singkat
                </label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Ceritakan bahan, ukuran, atau kecocokan produk ini..."
                  className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/30 focus:border-terracotta-500 resize-none"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 whitespace-pre-wrap break-words"
                >
                  {formError}
                </div>
              )}

              <div className="pt-3 border-t border-cream-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading || isSavingProduct}
                  className="px-5 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {isSavingProduct
                    ? 'Menyimpan...'
                    : form.id
                      ? 'Simpan Perubahan'
                      : 'Tambahkan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
