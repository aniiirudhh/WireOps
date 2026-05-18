import { memo } from "react";

interface AppFooterProps {
  maxWidth?: string;
}

export const AppFooter = memo(function AppFooter({ maxWidth = "max-w-[1600px]" }: AppFooterProps) {
  return (
    <footer className={`mx-auto flex ${maxWidth} flex-col items-center justify-between gap-2 border-t border-border px-4 py-6 text-xs text-muted-foreground md:flex-row md:px-6`}>
      <p>Client-side • Free • Open Source</p>
      <p className="opacity-80">Built for cloud, DevOps, and AI systems practice.</p>
    </footer>
  );
});
