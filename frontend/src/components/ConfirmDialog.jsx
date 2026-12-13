import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@/components/animate-ui/primitives/radix/dialog';
import ActionButton from './ActionButton.jsx';

export default function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel }) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 z-50 bg-black/70" />
        <DialogContent className="bg-panel border-line fixed inset-x-4 top-[30vh] z-50 mx-auto max-w-md rounded-sm border p-6">
          <DialogTitle className="poster text-4xl">{title}</DialogTitle>
          <DialogDescription className="text-muted mt-3">{description}</DialogDescription>
          <div className="mt-6 flex gap-3">
            <ActionButton variant="danger" onClick={onConfirm}>
              {confirmLabel}
            </ActionButton>
            <ActionButton variant="outline" onClick={onClose}>
              Keep it
            </ActionButton>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
