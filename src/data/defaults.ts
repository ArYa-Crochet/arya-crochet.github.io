import { Product, StoreSettings } from '../types/store';

/**
 * PIN default 6 digit untuk masuk Dashboard Admin (dapat diganti langsung dari dalam Dashboard Admin).
 */
export const ADMIN_PIN = '123456';

/**
 * Ubah menjadi true jika section & menu Workshop sudah siap ditampilkan kembali.
 */
export const SHOW_WORKSHOP_SECTION = false;

export const BRAND_MEDIA = {
  hero: '/src/assets/images/hero_arya_crochet_1798072095402.jpg',
  workshop: '/src/assets/images/workshop_strlngs_coffee_1798072097140.jpg',
};

export const DEFAULT_SETTINGS: StoreSettings = {
  poSlots: 0,
  poNote: '',
  whatsappNumber: '',
  instagram: '',
  facebook: '',
  youtube: '',
  website: '',
  heroProductId: '',
};

/**
 * Dikosongkan agar admin dapat mengisi katalog dengan produk asli ArYa Crochet.
 */
export const DEFAULT_PRODUCTS: Product[] = [];
