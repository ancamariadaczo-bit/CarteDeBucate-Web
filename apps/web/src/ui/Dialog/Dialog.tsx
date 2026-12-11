import type { ReactNode } from 'react';
import {
  Dialog as AriaDialog,
  Modal,
  ModalOverlay,
} from 'react-aria-components';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { IconButton } from '../IconButton/IconButton';

/**
 * Written phone first: without a prefix the dialog is a sheet that rises from
 * the bottom and fills the width, and desk: turns it into a box 560 wide in
 * the middle of the page.
 *
 * The dialog is never as tall as the screen: the veil keeps 24 px free above
 * it. When the body is taller than the room left, only the body scrolls, and
 * the title and the buttons stay in place. The body takes the keyboard focus,
 * so a person without a mouse can scroll it with the arrow keys.
 *
 * The veil fades and the box fades while it rises 16 px, both at the slow
 * duration, and they leave together one step faster.
 *
 * The dialog takes the focus when it opens, so screen readers start reading
 * it; Tab never lands on it, so it draws no focus ring.
 *
 * A long title wraps beside the close button, which keeps its full size.
 *
 * On the phone the actions stand in a column with the main button on top, and
 * the column stretches both buttons to the full width.
 */
const dialogClasses = {
  overlay:
    'fixed inset-0 flex items-end justify-center pt-6 bg-paper/80 desk:items-center desk:p-6 transition-opacity duration-slow ease-enter entering:opacity-0 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  box: 'flex flex-col w-full max-h-full pt-5 px-4 pb-4 rounded-t-dialog border-t border-ink bg-paper desk:max-w-140 desk:p-7 desk:rounded-dialog desk:border transition duration-slow ease-enter entering:opacity-0 motion-safe:entering:translate-y-4 exiting:opacity-0 exiting:duration-base exiting:ease-leave',
  dialog: 'flex min-h-0 flex-col gap-4 outline-none',
  header: 'flex items-start justify-between gap-4',
  close: 'shrink-0',
  body: 'min-h-0 overflow-y-auto rounded-focus text-field text-grey outline-ink outline-offset-2 focus-visible:outline-2',
  actions: 'flex flex-col-reverse gap-2.5 desk:flex-row desk:justify-end',
};

export interface DialogProps {
  isOpen: boolean;
  /**
   * Called with false when the person gives up: with the close button, the
   * plain button, Escape or a press outside the dialog.
   */
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  /** What a screen reader says for the close button, for example "Închide". */
  closeLabel: string;
  /** The body, under the title. */
  children: ReactNode;
  /** The plain button that gives up, for example "Renunță". */
  cancelLabel: string;
  /** The main button. */
  confirmLabel: string;
  /**
   * Called when the person presses the main button. The dialog stays open, so
   * the screen closes it once the work is done.
   */
  onConfirm: () => void;
}

/**
 * A dialog for anything that is not the question before deleting, which is
 * the AlertDialog. It closes with its close button, the plain button, Escape
 * and a press outside it; the focus stays inside while it is open and returns
 * to the button that opened it.
 */
export function Dialog({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
  children,
  cancelLabel,
  confirmLabel,
  onConfirm,
}: DialogProps) {
  const close = () => {
    onOpenChange(false);
  };

  return (
    <ModalOverlay
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      className={dialogClasses.overlay}
    >
      <Modal className={dialogClasses.box}>
        <AriaDialog className={dialogClasses.dialog}>
          <div className={dialogClasses.header}>
            <Heading level={2} look="heading" slot="title">
              {title}
            </Heading>
            <div className={dialogClasses.close}>
              <IconButton icon="close" label={closeLabel} onPress={close} />
            </div>
          </div>
          <div tabIndex={0} className={dialogClasses.body}>
            {children}
          </div>
          <div className={dialogClasses.actions}>
            <Button variant="plain" onPress={close}>
              {cancelLabel}
            </Button>
            <Button variant="main" size="large-on-phone" onPress={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  );
}
