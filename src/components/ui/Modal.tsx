import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog || !isOpen) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      // React can remove the dialog before the browser restores focus.
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === ref.current) onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] max-h-[90dvh] ${sizes[size]} rounded-3xl text-charcoal bg-white shadow-xl backdrop:bg-midnight/60`}
    >
      <div>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-5 py-3 border-b border-border">
          {title && <h2 className="text-lg font-extrabold font-heading">{title}</h2>}
          <button type="button" aria-label="Close" onClick={onClose}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-ivory">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </dialog>
  );
}
