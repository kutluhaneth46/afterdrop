"use client";
import { COINGECKO, LINKS, REPO } from "@/lib/config";
import { GitHubIcon, GlobeIcon, TelegramIcon, XIcon } from "./Icons";
import { useI18n } from "./I18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="foot">
      <div className="foot-in">
        <div>
          <p className="dev">
            {t.footer.developed}{" "}
            <a href={LINKS.site} target="_blank" rel="noreferrer">
              KutluhanEth
            </a>
          </p>
          <p className="small">
            {t.footer.data}{" "}
            <a href={COINGECKO} target="_blank" rel="noreferrer" className="cg">
              <img src="/coingecko.svg" alt="" width="16" height="16" /> CoinGecko
            </a>
            {" · "}
            <a href={REPO} target="_blank" rel="noreferrer">
              {t.footer.source}
            </a>
          </p>
          <p className="small dim">
            <a href="https://html5up.net/story" target="_blank" rel="noreferrer">
              {t.footer.template}
            </a>
          </p>
        </div>
        <div className="social">
          <a href={LINKS.x} target="_blank" rel="noreferrer" aria-label="KutluhanEth on X"><XIcon /></a>
          <a href={LINKS.telegram} target="_blank" rel="noreferrer" aria-label="KutluhanEth on Telegram"><TelegramIcon /></a>
          <a href={LINKS.github} target="_blank" rel="noreferrer" aria-label="KutluhanEth on GitHub"><GitHubIcon /></a>
          <a href={LINKS.site} target="_blank" rel="noreferrer" aria-label="kutluhaneth.com"><GlobeIcon /></a>
        </div>
      </div>
    </footer>
  );
}
