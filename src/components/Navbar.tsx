import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { FilterTab, ProductCategory } from '../types/store';

interface NavbarProps {
  customWaUrl: string;
  onNavigateCatalog: (filter?: FilterTab) => void;
}

export function Navbar({ customWaUrl, onNavigateCatalog }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (filter?: FilterTab) => {
    setMobileOpen(false);
    onNavigateCatalog(filter);
  };

  const handleScrollWorkshop = () => {
    setMobileOpen(false);
    const el = document.getElementById('workshop');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-sm border-b border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl sm:text-[22px] font-medium tracking-tight text-ink-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 rounded-sm"
        >
          ArYa Crochet
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-700"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('Semua')}
            className="hover:text-ink-900 hover:underline underline-offset-4 decoration-terracotta-500/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(ProductCategory.STARTER_KIT)}
            className="hover:text-ink-900 hover:underline underline-offset-4 decoration-terracotta-500/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Starter Kit
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(ProductCategory.CUSTOM_GIFT)}
            className="hover:text-ink-900 hover:underline underline-offset-4 decoration-terracotta-500/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Custom Gift
          </button>
          <button
            type="button"
            onClick={handleScrollWorkshop}
            className="hover:text-ink-900 hover:underline underline-offset-4 decoration-terracotta-500/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Workshop
          </button>
        </nav>

        {/* Zone 3: Single primary action (plus mobile menu button) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={customWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
          >
            Pesan Custom
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-ink-900 hover:bg-cream-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-cream-200 bg-cream-50 px-4 py-4 space-y-1"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('Semua')}
            className="w-full text-left px-3 py-2.5 text-base font-medium text-ink-900 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(ProductCategory.STARTER_KIT)}
            className="w-full text-left px-3 py-2.5 text-base font-medium text-ink-900 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
          >
            Starter Kit
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick(ProductCategory.CUSTOM_GIFT)}
            className="w-full text-left px-3 py-2.5 text-base font-medium text-ink-900 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
          >
            Custom Gift
          </button>
          <button
            type="button"
            onClick={handleScrollWorkshop}
            className="w-full text-left px-3 py-2.5 text-base font-medium text-ink-900 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
          >
            Workshop
          </button>
          <div className="pt-3 mt-2 border-t border-cream-200 flex flex-col gap-2">
            <a
              href={customWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors"
            >
              Pesan Custom via WA
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
