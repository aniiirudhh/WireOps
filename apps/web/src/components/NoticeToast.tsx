import { memo } from "react";
import { Check } from "lucide-react";

interface NoticeToastProps {
  message: string;
}

export const NoticeToast = memo(function NoticeToast({ message }: NoticeToastProps) {
  if (!message) return null;
  return (
    <div className="notice-toast" key={message}>
      <span className="notice-ic"><Check className="h-3 w-3" /></span>
      {message}
    </div>
  );
});
