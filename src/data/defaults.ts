import { Product, ProductCategory, StoreSettings } from '../types/store';

/**
 * PIN default 6 digit untuk masuk Dashboard Admin (dapat diganti langsung dari dalam Dashboard Admin).
 */
export const ADMIN_PIN = '123456';

export const BRAND_MEDIA = {
  hero: '/src/assets/images/hero_arya_crochet_1798072095402.jpg',
  workshop: '/src/assets/images/workshop_strlngs_coffee_1798072097140.jpg',
};

export const DEFAULT_SETTINGS: StoreSettings = {
  poSlots: 5,
  whatsappNumber: '6281234567890',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-tas-raya',
    store_slug: 'arya-crochet',
    name: 'Tas Rajut Raya Tote',
    category: ProductCategory.TAS,
    price: 185000,
    stock: 0,
    status: 'PO 3-5 hari',
    description:
      'Tas bahu dari benang katun susu pilihan dengan rajutan padat, muat laptop 13 inci dan nyaman dipakai seharian.',
    image: '/src/assets/images/product_tas_rajut_1798072094783.jpg',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'prod-starter-kit-pemula',
    store_slug: 'arya-crochet',
    name: 'Starter Kit Rajut Pemula',
    category: ProductCategory.STARTER_KIT,
    price: 95000,
    stock: 8,
    status: 'Ready Stock',
    description:
      'Paket lengkap untuk belajar dari nol: 3 gulung benang katun, hakpen kayu 3.5mm, penanda tusuk, jarum tapestri, dan panduan cetak.',
    image: '/src/assets/images/product_starter_kit_1798072095739.jpg',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'prod-keychain-bunga',
    store_slug: 'arya-crochet',
    name: 'Gantungan Kunci Bunga Mini',
    category: ProductCategory.CUSTOM_GIFT,
    price: 28000,
    stock: 0,
    status: 'PO 2-3 hari',
    description:
      'Gantungan kunci bentuk daisy dan tulip dengan kait logam warna emas muda. Cocok untuk hampers, suvenir, atau kado manis.',
    image: '/src/assets/images/product_gantungan_kunci_1798072096110.jpg',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
  {
    id: 'prod-card-holder-sage',
    store_slug: 'arya-crochet',
    name: 'Card Holder Rajut Sage',
    category: ProductCategory.TAS,
    price: 58000,
    stock: 4,
    status: 'Ready Stock',
    description:
      'Dompet kartu ringkas bermotif garis krem dan hijau sage dengan kancing kayu alami, muat hingga 6 kartu dan uang lipat.',
    image: '/src/assets/images/product_card_holder_1798072096502.jpg',
    updatedAt: '2026-12-20T09:00:00.000Z',
  },
];
