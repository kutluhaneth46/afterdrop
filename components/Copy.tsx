"use client";
import { useState } from "react";
import { useI18n } from "./I18n";

export function CopyButton({ text, className = "button small" }: { text: string; className?: string }) {
  const { t } = useI18n();
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
    >
      {ok ? t.common.copied : t.common.copy}
    </button>
  );
}
