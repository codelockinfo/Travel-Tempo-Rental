import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';

function normalizeOptions(options) {
  return options.map((opt) =>
    typeof opt === 'string'
      ? { value: opt, label: opt }
      : { value: opt.value, label: opt.label }
  );
}

/**
 * Accessible custom dropdown menu styled to match the Happy Traveller palette.
 */
export function Dropdown({
  id,
  value,
  options = [],
  onChange,
  menuTitle = '',
  align = 'left',
  containerClassName = '',
  menuClassName = '',
  disabled = false,
  renderTrigger,
}) {
  const generatedId = useId();
  const baseId = id || generatedId;
  const listboxId = `${baseId}-listbox`;

  const normalizedOptions = useMemo(() => normalizeOptions(options), [options]);
  const selectedIndex = useMemo(
    () => normalizedOptions.findIndex((opt) => String(opt.value) === String(value)),
    [normalizedOptions, value]
  );
  const selectedOption = selectedIndex >= 0 ? normalizedOptions[selectedIndex] : null;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(
    selectedIndex >= 0 ? selectedIndex : 0
  );

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return;
    optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, highlightedIndex]);

  const openMenu = () => {
    if (disabled || normalizedOptions.length === 0) return;
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  };

  const toggleMenu = () => {
    if (isOpen) {
      setIsOpen(false);
    } else {
      openMenu();
    }
  };

  const handleSelect = (opt) => {
    onChange?.(opt.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event) => {
    if (disabled || normalizedOptions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setHighlightedIndex((prev) =>
          prev < normalizedOptions.length - 1 ? prev + 1 : 0
        );
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : normalizedOptions.length - 1
        );
      }
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault();
      setHighlightedIndex(normalizedOptions.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (isOpen && highlightedIndex >= 0 && normalizedOptions[highlightedIndex]) {
        event.preventDefault();
        handleSelect(normalizedOptions[highlightedIndex]);
      }
    } else if (event.key === 'Tab' && isOpen) {
      setIsOpen(false);
    }
  };

  const triggerProps = {
    id: baseId,
    ref: triggerRef,
    type: 'button',
    disabled,
    'aria-haspopup': 'listbox',
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? listboxId : undefined,
    onClick: toggleMenu,
    onKeyDown: handleTriggerKeyDown,
  };

  return (
    <div ref={containerRef} className={`relative ${containerClassName}`}>
      {renderTrigger({
        isOpen,
        selectedOption,
        toggle: toggleMenu,
        triggerProps,
      })}

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={baseId}
          className={`animate-dropdown-reveal absolute top-[calc(100%+10px)] z-50 w-full min-w-[220px] overflow-hidden rounded-2xl border border-border-light bg-white shadow-[0_20px_45px_rgba(17,17,17,0.16)] ring-1 ring-black/5 ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${menuClassName}`}
        >
          {menuTitle && (
            <div className="flex items-center justify-between border-b border-border-light bg-body-bg/90 px-3.5 py-2">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                {menuTitle}
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            </div>
          )}

          <div className="dropdown-scrollbar max-h-[264px] overflow-y-auto p-1.5">
            {normalizedOptions.map((opt, idx) => {
              const isSelected = String(opt.value) === String(value);
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={`${String(opt.value)}-${idx}`}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => handleSelect(opt)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors duration-150 ${
                    isSelected
                      ? 'bg-primary font-bold text-secondary shadow-xs'
                      : isHighlighted
                        ? 'bg-primary/15 font-medium text-secondary'
                        : 'bg-transparent font-medium text-secondary/90 hover:bg-primary/15 hover:text-secondary'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check size={14} strokeWidth={2.6} className="shrink-0 text-secondary" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
