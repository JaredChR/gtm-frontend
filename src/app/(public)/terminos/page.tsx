"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { useLanguage } from "@/providers/language-provider";
import { SketchNumber } from "@/shared/brand/sketches";

const LAST_UPDATED = "2026-12-22";

const SECTIONS = [
  { id: "introduccion", title: "tosIntroTitle", body: ["tosIntroText"] },
  { id: "aceptacion", title: "tosAcceptanceTitle", body: ["tosAcceptanceText"] },
  {
    id: "uso-del-servicio",
    title: "tosServiceUseTitle",
    body: ["tosServiceUseText"],
    items: ["tosServiceUseItem1", "tosServiceUseItem2", "tosServiceUseItem3", "tosServiceUseItem4"],
  },
  { id: "cuenta", title: "tosAccountTitle", body: ["tosAccountText"] },
  { id: "privacidad", title: "tosPrivacyTitle", body: ["tosPrivacyText"] },
  { id: "propiedad-intelectual", title: "tosIntellectualTitle", body: ["tosIntellectualText"] },
  { id: "responsabilidad", title: "tosLiabilityTitle", body: ["tosLiabilityText"] },
  { id: "modificaciones", title: "tosModificationsTitle", body: ["tosModificationsText"] },
] as const;

const tocLink =
  "flex items-center gap-2 rounded-md py-1.5 text-sm text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent";

function SectionTitle({ title, compact = false }: { title: string; compact?: boolean }) {
  const parts = /^(\d+)\. (.+)$/.exec(title);
  if (!parts) return title;
  const [, number, text] = parts;
  return (
    <>
      <SketchNumber
        number={Number(number)}
        className={compact ? "relative size-6 text-sm" : "relative size-9 text-lg"}
      />
      <span>
        <span className="sr-only">. </span>{text}
      </span>
    </>
  );
}

export default function TermsOfServicePage() {
  const { t, lang } = useLanguage();
  const lastUpdated = new Intl.DateTimeFormat(lang === "es" ? "es" : "en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${LAST_UPDATED}T00:00:00Z`));

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
      <aside className="hidden lg:block">
        <nav aria-labelledby="terminos-indice" className="sticky top-28">
          <h2 id="terminos-indice" className="mb-3 text-sm font-semibold">
            {t("tosOnThisPage")}
          </h2>
          <ol className="space-y-0.5">
            {SECTIONS.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className={tocLink}>
                  <SectionTitle title={t(section.title)} compact />
                </a>
              </li>
            ))}
            <li>
              <a href="#contacto" className={tocLink}>
                <SectionTitle title={t("tosContactTitle")} compact />
              </a>
            </li>
          </ol>
        </nav>
      </aside>

      <article className="max-w-[68ch]">
        <Link
          href={routes.public.home}
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t("tosBackToHome")}
        </Link>

        <header className="mt-4 border-b border-border pb-8">
          <h1 className="text-balance text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
            {t("tosTitle")}
          </h1>
          <p className="mt-4 text-sm text-muted">
            {t("tosLastUpdated")}: <time dateTime={LAST_UPDATED}>{lastUpdated}</time>
          </p>
        </header>

        <div className="divide-y divide-rule">
          {SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-titulo`}
              className="scroll-mt-28 py-8"
            >
              <h2
                id={`${section.id}-titulo`}
                className="flex items-center gap-3 text-xl font-semibold tracking-tight"
              >
                <SectionTitle title={t(section.title)} />
              </h2>
              {section.body.map((key) => (
                <p key={key} className="mt-3 text-pretty leading-7 text-muted">
                  {t(key)}
                </p>
              ))}
              {"items" in section && (
                <ul className="mt-4 space-y-2.5">
                  {section.items.map((key) => (
                    <li key={key} className="flex gap-3 leading-7 text-muted">
                      <span
                        aria-hidden
                        className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-accent"
                      />
                      {t(key)}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          <section
            id="contacto"
            aria-labelledby="contacto-titulo"
            className="scroll-mt-28 py-8"
          >
            <h2 id="contacto-titulo" className="flex items-center gap-3 text-xl font-semibold tracking-tight">
              <SectionTitle title={t("tosContactTitle")} />
            </h2>
            <p className="mt-3 text-pretty leading-7 text-muted">
              {t("tosContactText")}{" "}
              <a
                href={`mailto:${site.contactEmail}`}
                className="font-medium text-accent underline underline-offset-4 hover:text-accent-strong"
              >
                {site.contactEmail}
              </a>
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
