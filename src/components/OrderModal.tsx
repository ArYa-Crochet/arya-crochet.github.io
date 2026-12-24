import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Product } from '../types/store';
import {
  buildProductOrderMessage,
  buildProductWaUrl,
  formatRupiah,
  getProductStockLabel,
} from '../utils/storage';
import { ProductImage } from './ProductImage';

interface OrderModalProps {
  product: Product | null;
  whatsappNumber: string;
  onClose: () => void;
}

const COLOR_SUGGESTIONS = ['Krem Hangat', 'Terracotta', 'Hijau Sage', 'Cokelat Susu', 'Mix / Custom'];

export function OrderModal({ product, whatsappNumber, onClose }: OrderModalProps) {
  const [colorChoice, setColorChoice] = useState('');
  const [purposeChoice, setPurposeChoice] = useState<'Dipakai sendiri' | 'Untuk kado'>('Dipakai sendiri');

  useEffect(() => {
    if (product) {
      setColorChoice('');
      setPurposeChoice('Dipakai sendiri');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const waUrl = buildProductWaUrl(whatsappNumber, product, colorChoice, purposeChoice);
  const previewMessage = buildProductOrderMessage(product, colorChoice, purposeChoice);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink-900/50 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-cream-50 sm:rounded-xl rounded-t-2xl border border-cream-200 shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-cream-200">
          <div className="min-w-0">
            <p className="text-xs text-ink-500">Pesan via WhatsApp</p>
            <h3
              id="order-modal-title"
              className="font-display text-xl font-medium text-ink-900 leading-snug mt-0.5"
            >
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pemesanan"
            className="w-10 h-10 -mr-2 -mt-1 inline-flex items-center justify-center rounded-md text-ink-500 hover:text-ink-900 hover:bg-cream-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          <div className="flex items-center gap-4 pb-5 border-b border-cream-200">
            <div className="w-20 h-16 rounded-md overflow-hidden bg-cream-100 shrink-0">
              <ProductImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-ink-500 tabular-nums">
                {product.category}
                <span aria-hidden="true"> · </span>
                {getProductStockLabel(product).label}
              </p>
              <p className="text-lg font-semibold text-ink-900 tabular-nums mt-0.5">
                {formatRupiah(product.price)}
              </p>
            </div>
          </div>

          {/* Pilihan Warna */}
          <div className="space-y-2.5">
            <label htmlFor="color-choice-input" className="block text-sm font-medium text-ink-900">
              Pilihan warna yang diinginkan
            </label>
            <input
              id="color-choice-input"
              type="text"
              value={colorChoice}
              onChange={(e) => setColorChoice(e.target.value)}
              placeholder="Contoh: Krem & Hijau Sage"
              className="w-full px-3.5 py-2.5 bg-white border border-cream-300 rounded-md text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500/40 focus:border-terracotta-500"
            />
            <div className="flex flex-wrap gap-1.5">
              {COLOR_SUGGESTIONS.map((color) => {
                const active = colorChoice === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setColorChoice(color)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-sage-600 text-cream-50 border-sage-600'
                        : 'bg-cream-100 text-ink-700 border-cream-200 hover:bg-cream-200'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tujuan */}
          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-ink-900">
              Untuk dipakai sendiri atau kado?
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 bg-cream-100 rounded-lg border border-cream-200">
              {(['Dipakai sendiri', 'Untuk kado'] as const).map((option) => {
                const active = purposeChoice === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setPurposeChoice(option)}
                    className={`py-2 px-3 text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-ink-900 shadow-xs'
                        : 'text-ink-500 hover:text-ink-900'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live message preview */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink-500">Pratinjau pesan WhatsApp</p>
            <p className="text-xs leading-relaxed text-ink-700 bg-sage-50 border border-sage-100 rounded-md p-3">
              {previewMessage}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-cream-100 border-t border-cream-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          {!waUrl ? (
            <p className="text-xs text-terracotta-700 font-medium">
              Nomor WhatsApp toko belum diatur di Dashboard Admin.
            </p>
          ) : (
            <span className="hidden sm:inline" />
          )}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-ink-700 hover:text-ink-900 hover:bg-cream-200/70 rounded-md transition-colors cursor-pointer"
            >
              Batal
            </button>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Kirim Pesan via WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-cream-50 bg-ink-400 rounded-md opacity-60 cursor-not-allowed whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Kirim Pesan via WhatsApp</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
