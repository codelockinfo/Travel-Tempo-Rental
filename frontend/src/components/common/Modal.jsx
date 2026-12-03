import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export function Modal({ open, title, onClose, children }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-[440px] overflow-y-auto rounded-3xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3.5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-secondary">{title}</h3>
          <IconButton icon={<X size={18} />} ariaLabel="Close modal" onClick={onClose} />
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
