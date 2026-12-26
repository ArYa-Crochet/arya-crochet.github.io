import { useMemo, useRef } from 'react';
import {
  ArrowDownRight,
  Clock,
  Facebook,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Youtube,
} from 'lucide-react';
import { BRAND_MEDIA, SHOW_WORKSHOP_SECTION } from '../data/defaults';
import { FilterTab, Product, StoreSettings } from '../types/store';
import {
  buildCustomWaUrl,
  formatRupiah,
  getProductStockLabel,
  normalizeSocialUrl,
} from '../utils/storage';
import { Navbar } from './Navbar';
import { ProductImage } from './ProductImage';

interface StorefrontProps {
  products: Product[];
  categories: string[];
  settings: StoreSettings;
  activeFilter: FilterTab;
  onFilterChange: (tab: FilterTab) => void;
  onSelectOrderProduct: (product: Product) => void;
  onOpenAdmin: () => void;
}

export function Storefront({
  products,
  categories,
  settings,
  activeFilter,
  onFilterChange,
  onSelectOrderProduct,
  onOpenAdmin,
}: StorefrontProps) {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleSecretCopyrightTap = () => {
    tapCountRef.current += 1;

    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }

    if (tapCountRef.current >= 7) {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
      onOpenAdmin();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
    }, 2000);
  };

  const customWaUrl = useMemo(
    () => buildCustomWaUrl(settings.whatsappNumber),
    [settings.whatsappNumber]
  );

  const workshopWaUrl = useMemo(
    () =>
      buildCustomWaUrl(
        settings.whatsappNumber,
        'Halo ArYa Crochet! Saya mau tanya jadwal Workshop Rajut Pemula di STRLNGS Coffee Sukabumi dan info Starter Kit-nya.'
      ),
    [settings.whatsappNumber]
  );

  const filterTabs = useMemo(() => ['Semua', ...categories], [categories]);

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'Semua') return products;
    return products.filter((item) => item.category === activeFilter);
  }, [products, activeFilter]);

  const heroProduct = useMemo(() => {
    const withImage = products.filter((item) => Boolean(item.image && item.image.trim()));
    if (settings.heroProductId) {
      const selected = withImage.find((item) => item.id === settings.heroProductId);
      if (selected) return selected;
    }
    return withImage[0] || null;
  }, [products, settings.heroProductId]);

  const socialLinks = useMemo(() => {
    const items: Array<{
      id: string;
      label: string;
      href: string;
      icon: typeof Instagram;
      iconClass: string;
      tabular?: boolean;
    }> = [];

    if (settings.instagram.trim()) {
      items.push({
        id: 'instagram',
        label: settings.instagram.trim(),
        href: normalizeSocialUrl('instagram', settings.instagram),
        icon: Instagram,
        iconClass: 'text-terracotta-600',
      });
    }
    if (settings.facebook.trim()) {
      items.push({
        id: 'facebook',
        label: settings.facebook.trim(),
        href: normalizeSocialUrl('facebook', settings.facebook),
        icon: Facebook,
        iconClass: 'text-sage-600',
      });
    }
    if (settings.youtube.trim()) {
      items.push({
        id: 'youtube',
        label: settings.youtube.trim(),
        href: normalizeSocialUrl('youtube', settings.youtube),
        icon: Youtube,
        iconClass: 'text-terracotta-600',
      });
    }
    if (settings.website.trim()) {
      items.push({
        id: 'website',
        label: settings.website.trim().replace(/^https?:\/\//i, ''),
        href: normalizeSocialUrl('website', settings.website),
        icon: Globe,
        iconClass: 'text-sage-600',
      });
    }
    if (customWaUrl) {
      items.push({
        id: 'whatsapp',
        label: `+${settings.whatsappNumber}`,
        href: customWaUrl,
        icon: MessageCircle,
        iconClass: 'text-sage-600',
        tabular: true,
      });
    }

    return items;
  }, [settings, customWaUrl]);

  const scrollToCatalog = (filter?: FilterTab) => {
    if (filter) {
      onFilterChange(filter);
    }
    const el = document.getElementById('katalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="beranda" className="min-h-screen flex flex-col bg-cream-50 text-ink-900">
      <Navbar
        categories={categories}
        activeFilter={activeFilter}
        customWaUrl={customWaUrl}
        onNavigateCatalog={scrollToCatalog}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-sage-600 mb-4">
                Rajutan Tangan Lokal · Sukabumi
              </p>
              <h1
                className="font-display font-medium text-ink-900 tracking-tight leading-[1.12] max-w-xl"
                style={{
                  fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Rajutan Tangan yang Dibuat Satu per Satu, Khusus untuk Kamu.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-ink-700 max-w-lg">
                Dari tas rajut estetik, custom gift, sampai starter kit buat kamu yang baru mau belajar merajut di Sukabumi.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToCatalog('Semua')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
                >
                  <span>Lihat Katalog &amp; Starter Kit</span>
                  <ArrowDownRight className="w-4 h-4" />
                </button>
                {customWaUrl && (
                  <a
                    href={customWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-ink-900 bg-transparent border border-cream-300 hover:border-ink-500 hover:bg-cream-100 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500"
                  >
                    <MessageCircle className="w-4 h-4 text-sage-600" />
                    <span>Pesan Custom via WA</span>
                  </a>
                )}
              </div>
              <dl className="mt-10 pt-6 border-t border-cream-200 grid grid-cols-3 gap-4 max-w-md">
                <div>
                  <dt className="text-xs text-ink-500">Material</dt>
                  <dd className="text-sm font-medium text-ink-900 mt-0.5">Katun pilihan</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-500">Pengerjaan</dt>
                  <dd className="text-sm font-medium text-ink-900 mt-0.5">100% handmade</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-500">Pengiriman</dt>
                  <dd className="text-sm font-medium text-ink-900 mt-0.5">Sukabumi &amp; RI</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-6">
              {heroProduct ? (
                <button
                  type="button"
                  onClick={() => onSelectOrderProduct(heroProduct)}
                  title={`Lihat & pesan ${heroProduct.name}`}
                  className="group relative block w-full h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden bg-cream-100 border border-cream-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
                >
                  <ProductImage
                    src={heroProduct.image}
                    alt={heroProduct.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
              ) : (
                <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] rounded-xl overflow-hidden bg-cream-100 border border-cream-200">
                  <ProductImage
                    src={BRAND_MEDIA.hero}
                    alt="Tas rajut tangan ArYa Crochet dengan gulungan benang katun krem dan hijau sage di meja kayu"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PO Slot Status Bar */}
        <section
          aria-label="Status slot pre-order minggu ini"
          className={`border-y ${
            settings.poSlots > 0
              ? 'bg-sage-50 border-sage-100'
              : 'bg-terracotta-50 border-terracotta-100'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-center sm:text-left">
            <p className="text-sm font-medium text-ink-900 tabular-nums">
              {settings.poSlots > 0
                ? `Slot PO Minggu Ini: Tersedia ${settings.poSlots} Slot`
                : 'Slot PO Minggu Ini: Sudah Penuh (Buka daftar tunggu)'}
            </p>
            <p className="text-xs text-ink-700">
              {settings.poNote
                ? settings.poNote
                : settings.poSlots > 0
                  ? 'Setiap pesanan dirajut sesuai urutan konfirmasi di WhatsApp.'
                  : 'Hubungi kami via WhatsApp untuk jadwal pengerjaan berikutnya.'}
            </p>
          </div>
        </section>

        {/* Katalog Produk */}
        <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 scroll-mt-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-cream-200">
            <div>
              <h2 className="font-display text-3xl sm:text-[34px] font-medium text-ink-900 tracking-tight leading-tight">
                Katalog Karya &amp; Starter Kit
              </h2>
              <p className="mt-2 text-sm sm:text-base text-ink-500 max-w-xl">
                Pilih warna kesukaanmu atau pesan langsung untuk hadiah. Semua produk dikirim dengan kemasan rapi.
              </p>
            </div>

            {/* Interactive Filter Tabs */}
            {filterTabs.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter kategori produk"
                className="flex items-center gap-1 p-1 bg-cream-100 rounded-lg border border-cream-200 overflow-x-auto max-w-full"
              >
                {filterTabs.map((tab) => {
                  const isActive = activeFilter === tab;
                  return (
                    <button
                      key={tab}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => onFilterChange(tab)}
                      className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 ${
                        isActive
                          ? 'bg-white text-ink-900 shadow-xs'
                          : 'text-ink-500 hover:text-ink-900'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {products.length === 0 ? (
            <div className="py-16 text-center bg-cream-100/60 border border-cream-200 rounded-xl mt-8 px-4">
              <p className="font-display text-xl text-ink-900">
                Katalog sedang disiapkan
              </p>
              <p className="text-sm text-ink-500 mt-1.5 max-w-md mx-auto">
                Koleksi terbaru ArYa Crochet segera hadir di sini. Sementara itu, kamu tetap bisa tanya atau pesan custom langsung lewat WhatsApp.
              </p>
              {customWaUrl && (
                <a
                  href={customWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Tanya via WhatsApp</span>
                </a>
              )}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-cream-100/60 border border-cream-200 rounded-xl mt-8 px-4">
              <p className="font-display text-xl text-ink-900">
                Belum ada produk di kategori ini
              </p>
              <p className="text-sm text-ink-500 mt-1.5 max-w-md mx-auto">
                Coba lihat kategori lain atau hubungi kami via WhatsApp untuk request model custom sesuai keinginanmu.
              </p>
              <button
                type="button"
                onClick={() => onFilterChange('Semua')}
                className="mt-5 px-4 py-2 text-sm font-medium text-ink-900 bg-white border border-cream-300 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
              >
                Tampilkan Semua Produk
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {filteredProducts.map((product) => {
                const stockInfo = getProductStockLabel(product);
                return (
                  <article
                    key={product.id}
                    className="group flex flex-col h-full bg-white rounded-xl border border-cream-200 overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-cream-100 shrink-0">
                      <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-col flex-1 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-ink-500 truncate">{product.category}</p>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded whitespace-nowrap shrink-0 tabular-nums border ${
                            stockInfo.isReady
                              ? 'bg-sage-50 text-sage-700 border-sage-100'
                              : 'bg-cream-100 text-ink-700 border-cream-200'
                          }`}
                        >
                          {stockInfo.label}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-base font-semibold text-ink-900 leading-snug">
                        {product.name}
                      </h3>

                      <p className="mt-1 text-[15px] font-semibold text-terracotta-700 tabular-nums">
                        {formatRupiah(product.price)}
                      </p>

                      <p className="mt-2.5 text-sm leading-relaxed text-ink-500 line-clamp-3">
                        {product.description}
                      </p>

                      <div className="mt-auto pt-5">
                        <button
                          type="button"
                          onClick={() => onSelectOrderProduct(product)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-cream-50 bg-sage-600 hover:bg-sage-700 rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-500 focus-visible:ring-offset-2"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" />
                          <span>Pesan via WA</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section Sinergi Workshop (disembunyikan sementara lewat SHOW_WORKSHOP_SECTION) */}
        {SHOW_WORKSHOP_SECTION && (
          <section
            id="workshop"
            className="bg-cream-100 border-t border-cream-200 scroll-mt-16"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-7">
                  <div className="h-full min-h-[240px] sm:min-h-[340px] rounded-xl overflow-hidden bg-cream-200 border border-cream-300/60">
                    <ProductImage
                      src={BRAND_MEDIA.workshop}
                      alt="Suasana santai Workshop Rajut Pemula bareng ArYa Crochet di STRLNGS Coffee Sukabumi"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-center">
                  <p className="text-sm font-medium text-terracotta-600 mb-3">
                    Komunitas &amp; Kelas Santai · Sukabumi
                  </p>
                  <h2
                    className="font-display text-2xl sm:text-3xl font-medium text-ink-900 tracking-tight leading-snug"
                    style={{ textWrap: 'balance' }}
                  >
                    Workshop Rajut Pemula bareng ArYa Crochet di STRLNGS Coffee Sukabumi
                  </h2>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink-700">
                    Belum pernah pegang hakpen? Tenang, kita belajar pelan-pelan sambil ngopi sore bareng. Mulai dari pegang benang, tusuk dasar, sampai bawa pulang hasil rajutan pertamamu.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-500">
                    Ingin lanjut latihan sendiri di rumah sebelum atau sesudah kelas? Amankan Starter Kit Rajut Pemula agar alat dan benangmu langsung siap pakai.
                  </p>
                  <div className="mt-7 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToCatalog('Starter Kit Rajut')}
                      className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Beli Starter Kit
                    </button>
                    {workshopWaUrl && (
                      <a
                        href={workshopWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium text-ink-900 bg-transparent border border-cream-300 hover:bg-cream-200/70 rounded-md transition-colors whitespace-nowrap"
                      >
                        Tanya Jadwal Kelas
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer id="kontak" className="bg-cream-50 border-t border-cream-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="sm:col-span-2 lg:col-span-1">
              <p className="font-display text-xl font-medium text-ink-900">ArYa Crochet</p>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-500 max-w-xs">
                Studio rajutan tangan kecil dari Sukabumi yang membuat karya fungsional dan hadiah personal dengan benang katun pilihan.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink-900">Lokasi</h3>
              <p className="mt-2.5 text-sm text-ink-500 flex items-start gap-2">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-sage-600" />
                <span>Kota Sukabumi, Jawa Barat (pengiriman ke seluruh Indonesia)</span>
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink-900">Jam Operasional</h3>
              <p className="mt-2.5 text-sm text-ink-500 flex items-start gap-2">
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-sage-600" />
                <span>Senin – Sabtu, 09.00 – 19.00 WIB</span>
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink-900">Terhubung</h3>
              {socialLinks.length === 0 ? (
                <p className="mt-2.5 text-sm text-ink-500">
                  Kontak &amp; media sosial segera diperbarui.
                </p>
              ) : (
                <ul className="mt-2.5 space-y-2 text-sm text-ink-500">
                  {socialLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 hover:text-ink-900 transition-colors break-all"
                        >
                          <Icon className={`w-4 h-4 shrink-0 ${item.iconClass}`} />
                          <span className={item.tabular ? 'tabular-nums' : undefined}>
                            {item.label}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-500">
            <p className="select-none">
              © {new Date().getFullYear()}{' '}
              <span onClick={handleSecretCopyrightTap}>ArYa Crochet</span>{' '}
              Sukabumi. Dibuat dengan benang dan ketelatenan.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
