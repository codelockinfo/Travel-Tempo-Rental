import { useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function ImageUploader({
  images = [],
  onChange,
  maxFiles = 5,
  label,
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const resolvedLabel = label || t('addTempo.uploadPhotoLabel');

  const handleFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = maxFiles - images.length;
    const selected = files.slice(0, remaining);

    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange((prev) => (prev.length < maxFiles ? [...prev, reader.result] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeImage = (index) => {
    onChange((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="mb-3.5 flex flex-col gap-1.5">
      <div
        className="cursor-pointer rounded-2xl border-[1.5px] border-dashed border-gray-300 bg-gray-100 p-4 text-center transition hover:border-primary"
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple={maxFiles > 1}
          className="hidden"
          onChange={handleFiles}
        />
        <Camera size={22} className="mx-auto mb-1.5 text-secondary" />
        <div className="text-[13px] font-semibold text-secondary">{resolvedLabel}</div>
        <div className="mt-0.5 text-[11px] text-muted">
          {t('addTempo.photosSelected', { count: images.length, max: maxFiles })}
        </div>
      </div>

      {images.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {images.map((src, idx) => (
            <div
              key={`${idx}`}
              className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border-light"
            >
              <img src={src} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                className="absolute right-1 top-1 inline-flex h-[22px] w-[22px] cursor-pointer items-center justify-center rounded-full border-0 bg-black/75 text-white"
                aria-label="Remove photo"
                onClick={() => removeImage(idx)}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
