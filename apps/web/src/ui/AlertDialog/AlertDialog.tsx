import { useId, type ReactNode } from 'react';
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { Button } from '../Button/Button';

/**
 * The veil fades and the box fades while it rises 16 px, both at the slow
 * duration, and they leave together one step faster.
 */
const alertDialogClasses = {
  overlay:
    'fixed inset-0 flex items-center justify-center px-4 bg-paper/80 transition-opacity duration-slow ease-enter entering:opacity-0 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  box: 'w-full max-w-120 p-7 rounded-dialog border border-ink bg-paper transition duration-slow ease-enter entering:opacity-0 motion-safe:entering:translate-y-4 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  dialog: 'flex flex-col gap-2.5',
  title: 'text-heading text-ink',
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
  /** The app is working on the confirmation: the confirm button shows the waiting ring. */
  isConfirmPending?: boolean;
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
  isDanger = false,
}: AlertDialogProps) {
  const sentenceId = useId();

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      className={alertDialogClasses.overlay}
    >
      <Modal className={alertDialogClasses.box}>
        <Dialog
          role="alertdialog"
          aria-describedby={sentenceId}
          className={alertDialogClasses.dialog}
        >
          <Heading slot="title" className={alertDialogClasses.title}>
            {title}
          </Heading>
          <p id={sentenceId} className={alertDialogClasses.sentence}>
            {children}
          </p>
          <div className={alertDialogClasses.buttons}>
            <Button
              variant="outline"
              autoFocus
              onPress={() => {
                onOpenChange(false);
              }}
            >
              {cancelLabel}
            </Button>
            <Button
              variant={isDanger ? 'danger' : 'main'}
              isPending={isConfirmPending}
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
