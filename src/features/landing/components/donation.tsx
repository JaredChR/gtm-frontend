import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { site } from "@/config/site";
import { useLanguage } from "@/providers/language-provider";

function CoinIcons() {
  return (
    <div aria-hidden className="flex -space-x-1.5 [&>svg]:size-7 [&>svg]:rounded-full [&>svg]:ring-2 [&>svg]:ring-surface">
      <svg viewBox="0 0 32 32" fill="white">
        <circle cx="16" cy="16" r="16" fill="#f7931a" />
        <path transform="rotate(14 16 16)" fillRule="evenodd" d="M9 8h4V5h2v3h2V5h2v3c6 1 6 7 2 8 5 2 3 8-2 8v3h-2v-3h-2v3h-2v-3H9v-3h2V11H9zm6 3v4c6 0 6-4 0-4m0 6v4c7 0 7-4 0-4" />
      </svg>
      <svg viewBox="0 0 32 32" fill="white">
        <circle cx="16" cy="16" r="16" fill="#627eea" />
        <path d="M16 3 8 16l8 4zm0 19-8-4 8 11z" />
        <path opacity=".6" d="M16 3l8 13-8 4zm0 19 8-4-8 11z" />
      </svg>
      <svg viewBox="0 0 32 32" fill="white">
        <circle cx="16" cy="16" r="16" fill="#345d9d" />
        <path d="M14 6h5l-2.6 9 4.6-2-.8 3-4.6 2-.9 3H24l-1 4H8l1.4-5-3.4 1.5.8-3 3.5-1.5z" />
      </svg>
      <svg viewBox="0 0 32 32" fill="white">
        <circle cx="16" cy="16" r="16" fill="#26a17b" />
        <path d="M7 7h18v4h-7v6h-4v-6H7zm7 12h4v7h-4z" />
        <ellipse cx="16" cy="17" rx="12" ry="2.5" fill="none" stroke="white" />
      </svg>
    </div>
  );
}

export function Donation() {
  const { t } = useLanguage();
  const [status, setStatus] = useState<"copied" | "error" | null>(null);

  async function copyId() {
    try {
      await navigator.clipboard.writeText(site.binanceId);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="donacion" aria-labelledby="donacion-titulo" className="scroll-mt-24 border-t border-rule p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="donacion-titulo" className="font-semibold">{t("donationTitle")}</h3>
        <CoinIcons />
      </div>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{t("donationBody")}</p>
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-secondary-soft py-1 pr-1 pl-3">
        <div className="flex flex-wrap items-center gap-x-3">
          <span className="inline-flex items-center gap-2 text-sm text-muted">
            <svg aria-hidden viewBox="0 0 32 32" className="size-6">
              <circle cx="16" cy="16" r="16" fill="#181A20" />
              <path
                fill="#F0B90B"
                d="M16 3 8 11l3 3 5-5 5 5 3-3zM3 16l3-3 3 3-3 3zm10 0 3-3 3 3-3 3zm10 0 3-3 3 3-3 3zM8 21l3-3 5 5 5-5 3 3-8 8z"
              />
            </svg>
            {t("donationId")}
          </span>
          <code className="font-semibold select-all">{site.binanceId}</code>
        </div>
        <button
          type="button"
          aria-label={t("donationCopy")}
          title={t("donationCopy")}
          onClick={copyId}
          onBlur={() => setStatus(null)}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-accent hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
        >
          {status === "copied" ? <Check aria-hidden size={19} /> : <Copy aria-hidden size={19} />}
        </button>
      </div>
      <p role="status" className="mt-2 text-sm text-muted empty:mt-0">
        {status && t(status === "copied" ? "donationCopied" : "donationError")}
      </p>
    </section>
  );
}
