import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { FilterTab } from '../types/store';

interface NavbarProps {
  categories: string[];
  activeFilter: FilterTab;
  customWaUrl: string;
  onNavigateCatalog: (filter?: FilterTab) => void;
}

export function Navbar({
  categories,
  activeFilter,
  customWaUrl,
  onNavigateCatalog,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const inlineCategories = categories.slice(0, 4);
  const hasOverflowCategories = categories.length > 4;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLinkClick = (filter?: FilterTab) => {
    setMobileOpen(false);
    setDropdownOpen(false);
    onNavigateCatalog(filter);
  };

  const handleScrollContact = () => {
    setMobileOpen(false);
    setDropdownOpen(false);
    const el = document.getElementById('kontak');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur-sm border-b border-cream-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand logo */}
        <a
          href="#beranda"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            setDropdownOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="ArYa Crochet Beranda"
          className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 rounded-sm"
        >
          <img
            src="/assets/aistudio/arya_crochet_logo_869ff4cb.jpeg"
            alt=""
            className="h-11 sm:h-12 w-auto object-contain mix-blend-multiply"
          />
          <span className="font-display text-xl sm:text-[22px] font-medium tracking-tight text-ink-900 whitespace-nowrap shrink-0">
            ArYa Crochet
          </span>
        </a>

        {/* Zone 2: Navigation links + Katalog Dropdown */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-ink-700"
        >
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 ${
                dropdownOpen || activeFilter === 'Semua'
                  ? 'text-ink-900 bg-cream-100'
                  : 'hover:text-ink-900 hover:bg-cream-100/70'
              }`}
            >
              <span>Katalog</span>
              <ChevronDown
                className={`w-4 h-4 text-ink-500 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                aria-label="Kategori Katalog"
                className="absolute left-0 mt-2 w-60 rounded-xl bg-cream-50 border border-cream-200 shadow-lg py-1.5 z-50"
              >
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => handleLinkClick('Semua')}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between cursor-pointer ${
                    activeFilter === 'Semua'
                      ? 'bg-terracotta-50 text-terracotta-700 font-semibold'
                      : 'text-ink-800 hover:bg-cream-100'
                  }`}
                >
                  <span>Semua Kategori</span>
                  {activeFilter === 'Semua' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta-600" />
                  )}
                </button>
                {categories.length > 0 && (
                  <div className="my-1 border-t border-cream-200" />
                )}
                <div className="max-h-72 overflow-y-auto">
                  {categories.map((cat) => {
                    const isActive = activeFilter === cat;
                    return (
                      <button
                        key={cat}
                        role="menuitem"
                        type="button"
                        onClick={() => handleLinkClick(cat)}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between cursor-pointer ${
                          isActive
                            ? 'bg-terracotta-50 text-terracotta-700 font-semibold'
                            : 'text-ink-800 hover:bg-cream-100'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-terracotta-600 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {inlineCategories.map((cat) => {
            const isActive = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleLinkClick(cat)}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer underline-offset-4 decoration-terracotta-500/80 ${
                  isActive
                    ? 'text-terracotta-700 font-semibold underline'
                    : 'hover:text-ink-900 hover:underline'
                }`}
              >
                {cat}
              </button>
            );
          })}

          {hasOverflowCategories && (
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="text-xs font-medium px-2 py-1 rounded-full bg-cream-100 text-ink-700 hover:bg-cream-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              +{categories.length - inlineCategories.length} Lainnya
            </button>
          )}
        </nav>

        {/* Zone 3: Single primary action (plus mobile menu button) */}
        <div className="flex items-center gap-3 shrink-0">
          {customWaUrl ? (
            <a
              href={customWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50"
            >
              Pesan Custom
            </a>
          ) : (
            <button
              type="button"
              onClick={handleScrollContact}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Hubungi Kami
            </button>
          )}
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
          className="md:hidden border-t border-cream-200 bg-cream-50 px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('Semua')}
            className={`w-full text-left px-3 py-2.5 text-base font-medium rounded-md transition-colors cursor-pointer ${
              activeFilter === 'Semua'
                ? 'bg-terracotta-50 text-terracotta-700'
                : 'text-ink-900 hover:bg-cream-100'
            }`}
          >
            Semua Katalog
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleLinkClick(cat)}
              className={`w-full text-left px-3 py-2.5 text-base font-medium rounded-md transition-colors cursor-pointer ${
                activeFilter === cat
                  ? 'bg-terracotta-50 text-terracotta-700'
                  : 'text-ink-900 hover:bg-cream-100'
              }`}
            >
              {cat}
            </button>
          ))}
          <div className="pt-3 mt-2 border-t border-cream-200 flex flex-col gap-2">
            {customWaUrl ? (
              <a
                href={customWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors"
              >
                Pesan Custom via WA
              </a>
            ) : (
              <button
                type="button"
                onClick={handleScrollContact}
                className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors cursor-pointer"
              >
                Hubungi Kami
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
