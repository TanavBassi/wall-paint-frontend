import { X } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef } from 'react';
import { Button } from './Button';

/** A window on top of the page. Show it with {open && <Modal …/>}. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  // The browser's own dialog keeps the keyboard inside and closes with Escape.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // A file picker inside the window also sends "cancel". Only our own counts.
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      className="glass rounded-card text-ink backdrop:bg-brand-900/35 m-auto max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto bg-white/90 p-6 backdrop:backdrop-blur-sm"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={id} className="text-xl">
          {title}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={20} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}

/** Asks before something is deleted for good. */
export function ConfirmDialog({
  title,
  text,
  action,
  loading,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-muted">{text}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>
          {action}
        </Button>
      </div>
    </Modal>
  );
}
