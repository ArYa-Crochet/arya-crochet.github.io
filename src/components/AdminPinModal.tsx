import { FormEvent, useEffect, useRef, useState } from 'react';
import { Lock, X } from 'lucide-react';

interface AdminPinModalProps {
  isOpen: boolean;
  currentPin: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminPinModal({
  isOpen,
  currentPin,
  onClose,
  onSuccess,
}: AdminPinModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pin.trim();
    if (cleaned.length !== 6) {
      setError('PIN harus terdiri dari 6 digit angka.');
      inputRef.current?.focus();
      return;
    }

    if (cleaned === currentPin) {
      setError('');
      setPin('');
      onSuccess();
    } else {
      setError('PIN tidak cocok. Silakan coba lagi.');
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-cream-50 rounded-xl border border-cream-200 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-cream-200">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-terracotta-600 shrink-0" />
            <h2 id="admin-pin-title" className="font-display text-lg font-medium text-ink-900">
              Masuk Dashboard Admin
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal login admin"
            className="w-9 h-9 -mr-2 -mt-1 inline-flex items-center justify-center rounded-md text-ink-500 hover:text-ink-900 hover:bg-cream-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-sm text-ink-500 leading-relaxed">
            Masukkan 6 digit PIN admin untuk mengelola katalog produk, stok, dan pengaturan toko.
          </p>

          <div>
            <label htmlFor="admin-pin-input" className="block text-sm font-medium text-ink-900 mb-1.5">
              PIN Admin (6 digit)
            </label>
            <input
              ref={inputRef}
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              value={pin}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
                setPin(digitsOnly);
                if (error) setError('');
              }}
              placeholder="••••••"
              className={`w-full px-4 py-2.5 bg-white border rounded-md text-center text-lg tracking-[0.4em] text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 tabular-nums ${
                error
                  ? 'border-red-400 focus:ring-red-200'
                  : 'border-cream-300 focus:border-terracotta-500 focus:ring-terracotta-500/30'
              }`}
            />
            {error && (
              <p className="mt-2 text-xs text-red-700 font-medium" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-cream-100 rounded-md transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-cream-50 bg-terracotta-600 hover:bg-terracotta-700 rounded-md transition-colors cursor-pointer"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
