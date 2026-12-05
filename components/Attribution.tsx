"use client";
import { COINGECKO } from "@/lib/config";
import { useI18n } from "./I18n";

export function Attribution() {
  const { t } = useI18n();
  return (
    <p className="attr">
      {t.common.dataBy}{" "}
      <a href={`${COINGECKO}?utm_source=afterdrop&utm_medium=referral`} target="_blank" rel="noreferrer">
        <img src="/coingecko.svg" alt="" width={16} height={16} /> CoinGecko
      </a>
    </p>
  );
}
