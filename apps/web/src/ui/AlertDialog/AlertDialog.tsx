import { useId, type ReactNode } from 'react';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';

/**
 * The dialog box takes the focus only when no button can, so screen readers
 * start reading it; Tab never lands on it, so it draws no focus ring.
 *
 * The veil fades and the box fades while it rises 16 px, both at the slow
 * duration, and they leave together one step faster.
 */
const alertDialogClasses = {
  overlay:
    'fixed inset-0 flex items-center justify-center px-4 bg-paper/80 transition-opacity duration-slow ease-enter entering:opacity-0 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  box: 'w-full max-w-120 p-7 rounded-dialog border border-ink bg-paper transition duration-slow ease-enter entering:opacity-0 motion-safe:entering:translate-y-4 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  dialog: 'flex flex-col gap-2.5 outline-none',
  sentence: 'text-field text-grey',
  buttons: 'flex justify-end gap-2.5 mt-3',
};

export interface AlertDialogProps {
  isOpen: boolean;
  /** Called with false when the person cancels, with the cancel button or Escape. */
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  /** The sentence that explains what will happen. */
  children: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  /**
   * Called when the person confirms. The dialog stays open, so the screen
   * closes it once the work is done, or shows isConfirmPending meanwhile.
   */
  onConfirm: () => void;
  /**
   * The app is working on the confirmation: the confirm button shows the
   * waiting ring, and cancel and Escape stop working, so the person stays to
   * see whether it worked.
   */
  isConfirmPending?: boolean;
  /** What screen readers hear while the confirmation waits, for example "Se șterge rețeta". */
  confirmPendingLabel?: string;
  /** The confirmation cannot be undone, such as deleting, so its button is the dangerous one. */
  isDanger?: boolean;
}

/**
 * The question asked before something that cannot be undone. It closes only
 * through its buttons or Escape, never by a press outside it, and the keyboard
 * starts on cancel, the safe choice.
 */
export function AlertDialog({
  isOpen,
  onOpenChange,
  title,
  children,
  cancelLabel,
  confirmLabel,
  onConfirm,
  isConfirmPending = false,
  confirmPendingLabel,
  isDanger = false,
}: AlertDialogProps) {
  const sentenceId = useId();

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isKeyboardDismissDisabled={isConfirmPending}
      className={alertDialogClasses.overlay}
    >
      <Modal className={alertDialogClasses.box}>
        <Dialog
          role="alertdialog"
          aria-describedby={sentenceId}
          className={alertDialogClasses.dialog}
        >
          <Heading level={2} look="heading" slot="title">
            {title}
          </Heading>
          <p id={sentenceId} className={alertDialogClasses.sentence}>
            {children}
          </p>
          <div className={alertDialogClasses.buttons}>
            <Button
              variant="outline"
              autoFocus
              isDisabled={isConfirmPending}
              onPress={() => {
                onOpenChange(false);
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              variant={isDanger ? 'danger' : 'main'}
              isPending={isConfirmPending}
              pendingLabel={confirmPendingLabel}
              onPress={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
