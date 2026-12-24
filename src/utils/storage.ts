import { ADMIN_PIN, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../data/defaults';
import { STORE_SLUG, isSupabaseConfigured, supabase } from '../lib/supabase';
import { DEFAULT_CATEGORIES, Product, StoreSettings } from '../types/store';

const PRODUCTS_STORAGE_KEY = 'arya_crochet_products_v2';
const SETTINGS_STORAGE_KEY = 'arya_crochet_settings_v1';
const CATEGORIES_STORAGE_KEY = 'arya_crochet_categories_v1';
const ADMIN_PIN_STORAGE_KEY = 'arya_crochet_admin_pin_v1';

interface SupabaseProductRow {
  id: string;
  store_slug?: string | null;
  name: string;
  category: string;
  price: number | string;
  stock?: number | string | null;
  status?: string | null;
  description?: string | null;
  image_url?: string | null;
  updated_at?: string | null;
}

function normalizeCategory(raw: string): string {
  const trimmed = raw.trim();
  return trimmed || 'Umum';
}

function normalizeStock(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.floor(num));
}

function mapRowToProduct(row: SupabaseProductRow): Product {
  return {
    id: String(row.id),
    store_slug: row.store_slug || STORE_SLUG,
    name: String(row.name || ''),
    category: normalizeCategory(String(row.category || '')),
    price: Number(row.price) || 0,
    stock: normalizeStock(row.stock),
    status: row.status ? String(row.status) : 'Pre-Order',
    description: row.description ? String(row.description) : '',
    image: row.image_url ? String(row.image_url) : '',
    updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
  };
}

export function loadProducts(): Product[] {
  try {
    const raw = window.localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PRODUCTS;
    return parsed.map((item) => ({
      ...item,
      category: normalizeCategory(String(item.category || '')),
      store_slug: item.store_slug || STORE_SLUG,
      stock: normalizeStock(item.stock),
    }));
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Penyimpanan browser penuh. Coba gunakan ukuran foto yang lebih kecil atau hapus produk yang tidak terpakai.',
    };
  }
}

export function loadCategories(): string[] {
  try {
    const raw = window.localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_CATEGORIES;
    const unique = Array.from(
      new Set(
        parsed
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      )
    );
    return unique;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(categories: string[]): { ok: boolean; error?: string } {
  try {
    const unique = Array.from(
      new Set(categories.map((item) => item.trim()).filter(Boolean))
    );
    window.localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(unique));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menyimpan daftar kategori di browser.' };
  }
}

function formatSupabaseError(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') {
    return err ? `${fallback}: ${String(err)}` : fallback;
  }

  const supaErr = err as {
    message?: unknown;
    details?: unknown;
    hint?: unknown;
    code?: unknown;
  };

  const parts: string[] = [];
  if (typeof supaErr.message === 'string' && supaErr.message.trim()) {
    parts.push(supaErr.message.trim());
  }
  if (typeof supaErr.details === 'string' && supaErr.details.trim()) {
    parts.push(`Detail: ${supaErr.details.trim()}`);
  }
  if (typeof supaErr.hint === 'string' && supaErr.hint.trim()) {
    parts.push(`Hint: ${supaErr.hint.trim()}`);
  }
  if (typeof supaErr.code === 'string' && supaErr.code.trim()) {
    parts.push(`Kode: ${supaErr.code.trim()}`);
  }

  return parts.length > 0 ? `${fallback} — ${parts.join(' | ')}` : fallback;
}

/**
 * Ambil daftar produk dari tabel Supabase `products` khusus untuk STORE_SLUG.
 * Bila Supabase belum dikonfigurasi via env, fallback otomatis ke localStorage.
 */
export async function fetchStoreProducts(): Promise<{
  products: Product[];
  error?: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { products: loadProducts() };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('store_slug', STORE_SLUG)
      .order('updated_at', { ascending: false });

    if (error) {
      throw error;
    }

    const mapped = (data as SupabaseProductRow[] | null)?.map(mapRowToProduct) ?? [];
    saveProducts(mapped);
    return { products: mapped };
  } catch (err) {
    console.error('[Supabase] fetchStoreProducts error:', err);
    return {
      products: loadProducts(),
      error: formatSupabaseError(
        err,
        'Gagal menyinkronkan produk dari Supabase. Menampilkan data tersimpan sementara.'
      ),
    };
  }
}

/**
 * Tambah produk baru ke Supabase dengan store_slug: STORE_SLUG dan stock.
 */
export async function createStoreProduct(
  input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>,
  currentProducts: Product[]
): Promise<{ ok: boolean; products: Product[]; error?: string }> {
  const normalizedStock = normalizeStock(input.stock);
  const now = new Date().toISOString();

  if (!isSupabaseConfigured || !supabase) {
    const newProduct: Product = {
      ...input,
      id: `prod-${Date.now()}`,
      store_slug: STORE_SLUG,
      stock: normalizedStock,
      updatedAt: now,
    };
    const nextProducts = [newProduct, ...currentProducts];
    const saved = saveProducts(nextProducts);
    return saved.ok
      ? { ok: true, products: nextProducts }
      : { ok: false, products: currentProducts, error: saved.error };
  }

  try {
    const payload = {
      store_slug: STORE_SLUG,
      name: input.name,
      category: normalizeCategory(input.category),
      price: input.price,
      stock: normalizedStock,
      status: input.status,
      description: input.description,
      image_url: input.image,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('products')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw error;

    const created = mapRowToProduct(data as SupabaseProductRow);
    const nextProducts = [created, ...currentProducts];
    saveProducts(nextProducts);
    return { ok: true, products: nextProducts };
  } catch (err) {
    console.error('[Supabase] createStoreProduct error:', err);
    return {
      ok: false,
      products: currentProducts,
      error: formatSupabaseError(err, 'Gagal menambahkan produk ke Supabase'),
    };
  }
}

/**
 * Perbarui produk milik STORE_SLUG di Supabase.
 */
export async function updateStoreProduct(
  id: string,
  input: Omit<Product, 'id' | 'updatedAt' | 'store_slug'>,
  currentProducts: Product[]
): Promise<{ ok: boolean; products: Product[]; error?: string }> {
  const normalizedStock = normalizeStock(input.stock);
  const now = new Date().toISOString();

  if (!isSupabaseConfigured || !supabase) {
    const nextProducts = currentProducts.map((item) =>
      item.id === id
        ? {
            ...item,
            ...input,
            category: normalizeCategory(input.category),
            store_slug: STORE_SLUG,
            stock: normalizedStock,
            updatedAt: now,
          }
        : item
    );
    const saved = saveProducts(nextProducts);
    return saved.ok
      ? { ok: true, products: nextProducts }
      : { ok: false, products: currentProducts, error: saved.error };
  }

  try {
    const payload = {
      store_slug: STORE_SLUG,
      name: input.name,
      category: normalizeCategory(input.category),
      price: input.price,
      stock: normalizedStock,
      status: input.status,
      description: input.description,
      image_url: input.image,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .eq('store_slug', STORE_SLUG)
      .select('*')
      .single();

    if (error) throw error;

    const updated = mapRowToProduct(data as SupabaseProductRow);
    const nextProducts = currentProducts.map((item) => (item.id === id ? updated : item));
    saveProducts(nextProducts);
    return { ok: true, products: nextProducts };
  } catch (err) {
    console.error('[Supabase] updateStoreProduct error:', err);
    return {
      ok: false,
      products: currentProducts,
      error: formatSupabaseError(err, 'Gagal memperbarui produk di Supabase'),
    };
  }
}

/**
 * Hapus produk milik STORE_SLUG di Supabase.
 */
export async function deleteStoreProduct(
  id: string,
  currentProducts: Product[]
): Promise<{ ok: boolean; products: Product[]; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    const nextProducts = currentProducts.filter((item) => item.id !== id);
    const saved = saveProducts(nextProducts);
    return saved.ok
      ? { ok: true, products: nextProducts }
      : { ok: false, products: currentProducts, error: saved.error };
  }

  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .eq('store_slug', STORE_SLUG);

    if (error) throw error;

    const nextProducts = currentProducts.filter((item) => item.id !== id);
    saveProducts(nextProducts);
    return { ok: true, products: nextProducts };
  } catch (err) {
    console.error('[Supabase] deleteStoreProduct error:', err);
    return {
      ok: false,
      products: currentProducts,
      error: formatSupabaseError(err, 'Gagal menghapus produk dari Supabase'),
    };
  }
}

/**
 * Berlangganan perubahan stok real-time dari aplikasi kasir untuk STORE_SLUG.
 */
export function subscribeStoreProducts(onUpdate: () => void): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const client = supabase;
  const channel = client
    .channel(`products-${STORE_SLUG}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'products',
        filter: `store_slug=eq.${STORE_SLUG}`,
      },
      () => {
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    void client.removeChannel(channel);
  };
}

export function loadSettings(): StoreSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      poSlots:
        typeof parsed.poSlots === 'number' && Number.isFinite(parsed.poSlots)
          ? Math.max(0, Math.floor(parsed.poSlots))
          : DEFAULT_SETTINGS.poSlots,
      poNote: typeof parsed.poNote === 'string' ? parsed.poNote.trim() : '',
      whatsappNumber:
        typeof parsed.whatsappNumber === 'string' && parsed.whatsappNumber.trim()
          ? sanitizeWhatsappNumber(parsed.whatsappNumber)
          : '',
      instagram: typeof parsed.instagram === 'string' ? parsed.instagram.trim() : '',
      facebook: typeof parsed.facebook === 'string' ? parsed.facebook.trim() : '',
      youtube: typeof parsed.youtube === 'string' ? parsed.youtube.trim() : '',
      website: typeof parsed.website === 'string' ? parsed.website.trim() : '',
      heroProductId:
        typeof parsed.heroProductId === 'string' ? parsed.heroProductId.trim() : '',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: StoreSettings): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menyimpan pengaturan toko di browser.' };
  }
}

export function isValidAdminPin(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}

export function loadAdminPin(): string {
  try {
    const saved = window.localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    if (saved && isValidAdminPin(saved)) {
      return saved;
    }
    return ADMIN_PIN;
  } catch {
    return ADMIN_PIN;
  }
}

export function saveAdminPin(newPin: string): { ok: boolean; error?: string } {
  const cleaned = newPin.trim();
  if (!isValidAdminPin(cleaned)) {
    return { ok: false, error: 'PIN harus terdiri dari tepat 6 digit angka.' };
  }
  try {
    window.localStorage.setItem(ADMIN_PIN_STORAGE_KEY, cleaned);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Gagal menyimpan PIN baru di browser.' };
  }
}

export function sanitizeWhatsappNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function normalizeSocialUrl(
  platform: 'instagram' | 'facebook' | 'youtube' | 'website',
  raw: string
): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (platform === 'instagram') {
    const handle = trimmed.replace(/^@+/, '').replace(/^(www\.)?instagram\.com\//i, '');
    return `https://instagram.com/${handle}`;
  }
  if (platform === 'facebook') {
    const handle = trimmed.replace(/^@+/, '').replace(/^(www\.)?facebook\.com\//i, '');
    return `https://facebook.com/${handle}`;
  }
  if (platform === 'youtube') {
    const cleaned = trimmed.replace(/^(www\.)?youtube\.com\//i, '');
    return `https://youtube.com/${cleaned.startsWith('@') ? cleaned : `@${cleaned}`}`;
  }
  return `https://${trimmed}`;
}

export function formatRupiahNumber(amount: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.max(0, Math.round(amount)));
}

export function formatRupiah(amount: number): string {
  return `Rp ${formatRupiahNumber(amount)}`;
}

export function getProductStockLabel(product: Product): {
  label: string;
  isReady: boolean;
} {
  if (product.stock > 0) {
    return {
      label: `Ready Stock (sisa ${product.stock})`,
      isReady: true,
    };
  }
  return {
    label: product.status || 'Pre-Order',
    isReady: false,
  };
}

export function buildProductOrderMessage(
  product: Product,
  colorChoice: string,
  purposeChoice: string
): string {
  const harga = formatRupiahNumber(product.price);
  const warna = colorChoice.trim() || 'Belum dipilih';
  const tujuan = purposeChoice.trim() || 'Belum dipilih';
  return `Halo ArYa Crochet! Saya mau pesan ${product.name} - Rp ${harga}. Pilihan warna: ${warna} | Untuk dipakai sendiri/kado: ${tujuan}.`;
}

export function buildProductWaUrl(
  whatsappNumber: string,
  product: Product,
  colorChoice = '',
  purposeChoice = ''
): string {
  const phone = sanitizeWhatsappNumber(whatsappNumber);
  if (!phone) return '';
  const text = buildProductOrderMessage(product, colorChoice, purposeChoice);
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildCustomWaUrl(whatsappNumber: string, topic?: string): string {
  const phone = sanitizeWhatsappNumber(whatsappNumber);
  if (!phone) return '';
  const message =
    topic ||
    'Halo ArYa Crochet! Saya mau tanya dan pesan rajutan custom. Bisa dibantu info model, pilihan warna, dan estimasi pengerjaannya?';
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function readImageAsCompressedBase64(file: File, maxDimension = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('File gambar tidak valid.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const { naturalWidth, naturalHeight } = img;
        let width = naturalWidth;
        let height = naturalHeight;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
