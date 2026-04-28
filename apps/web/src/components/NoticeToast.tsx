import { memo } from "react";

interface NoticeToastProps {
  message: string;
}

export const NoticeToast = memo(function NoticeToast({ message }: NoticeToastProps) {
  if (!message) return null;
  return (
    <div className="fixed right-4 top-20 z-50 rounded-lg border border-sky-400/40 bg-popover/95 px-4 py-2 text-sm text-popover-foreground shadow-xl">
      {message}
    </div>
  );
});
