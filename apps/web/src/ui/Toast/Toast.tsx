import { tokens } from '@cdb/tokens';
import {
  Button,
  Text,
  UNSTABLE_Toast as AriaToast,
  UNSTABLE_ToastContent as ToastContent,
  UNSTABLE_ToastQueue as ToastQueue,
  UNSTABLE_ToastRegion as AriaToastRegion,
  type QueuedToast,
} from 'react-aria-components';

/** An action needs both its words and what it does, so the two come together or not at all. */
export type SavedMessageProps = { text: string } & (
  | { actionLabel?: undefined; onAction?: undefined }
  | { actionLabel: string; onAction: () => void }
);

/**
 * React Aria does not mark a toast as entering or leaving, so entering: and
 * exiting: never apply here. The message fades in through the browser's
 * starting style instead, and goes at once when its time is up.
 */
const toastClasses = {
  region:
    'fixed inset-x-4 bottom-4 desk:inset-x-auto desk:bottom-6 desk:left-1/2 desk:w-95 desk:-translate-x-1/2',
  message:
    'flex h-message items-center justify-between gap-3 rounded-message bg-ink pr-2 pl-4.5 text-message text-paper outline-ink outline-offset-2 transition duration-base ease-enter focus-visible:outline-2 starting:opacity-0 motion-safe:starting:translate-y-2',
  action:
    'h-message-link px-3 font-medium text-paper underline underline-offset-4 outline-paper focus-visible:outline-2',
};

const savedMessages = new ToastQueue<SavedMessageProps>();

/**
 * Shows the saved message for five seconds. Only one shows at a time, so a new
 * message replaces the one on screen instead of waiting behind it.
 */
export function showSavedMessage(message: SavedMessageProps) {
  savedMessages.clear();
  savedMessages.add(message, { timeout: tokens.motion.hold.message });
}

/** Draws one message. The region uses it for the live message, and the board story draws it alone. */
export function SavedMessage({
  toast,
}: {
  toast: QueuedToast<SavedMessageProps>;
}) {
  const { text, actionLabel, onAction } = toast.content;
  return (
    <AriaToast toast={toast} className={toastClasses.message}>
      <ToastContent>
        <Text slot="title">{text}</Text>
      </ToastContent>
      {actionLabel !== undefined && (
        <Button
          className={toastClasses.action}
          onPress={() => {
            onAction();
            savedMessages.close(toast.key);
          }}
        >
          {actionLabel}
        </Button>
      )}
    </AriaToast>
  );
}

/** Placed once in the app, so any screen can show a saved message. */
export function ToastRegion() {
  return (
    <AriaToastRegion queue={savedMessages} className={toastClasses.region}>
      {({ toast }) => <SavedMessage toast={toast} />}
    </AriaToastRegion>
  );
}
