"use client";

import { ArrowDown, ArrowUpRight, Check, Github, Mail } from "lucide-react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { useLanguage } from "@/providers/language-provider";
import { PaperPlane, SketchNumber, StudyBreak, Underline } from "@/shared/brand/sketches";
import { Donation } from "../components/donation";
import { buttonClasses } from "@/shared/ui/button";
import { AgendaPreview } from "../components/agenda-preview";
import { FeatureTour } from "../components/feature-tour";
import { BackendSketch, FrontendSketch } from "../components/repo-sketches";

const STEPS = [
  { title: "landingStep1Title", desc: "landingStep1Desc" },
  { title: "landingStep2Title", desc: "landingStep2Desc" },
  { title: "landingStep3Title", desc: "landingStep3Desc" },
];

const OPEN_POINTS = ["landingOpenPoint1", "landingOpenPoint2", "landingOpenPoint3"];

const REPOSITORIES = [
  { key: "Frontend", href: site.repositories.frontend, Icon: FrontendSketch },
  { key: "Backend", href: site.repositories.backend, Icon: BackendSketch },
] as const;

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const heading = "text-balance text-3xl font-bold tracking-[-0.045em] sm:text-5xl";

export function LandingPage() {
  const { t } = useLanguage();

  return (
    <>
      <section className="relative isolate overflow-clip px-4 pb-16 text-center sm:px-8 sm:pb-24">
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[18px_18px] [mask-image:linear-gradient(transparent,black_35%,black_75%,transparent)]"
        />
        <div className="relative mx-auto max-w-7xl pb-9 pt-12 sm:pb-14 sm:pt-16">
          <StudyBreak className="absolute top-28 left-0 hidden w-[21%] -rotate-6 md:block xl:left-[3%]" />
          <PaperPlane className="absolute right-0 top-14 hidden w-[21%] md:block xl:right-[3%]" />
          <h1 className="text-[clamp(2.45rem,11vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.045em] md:text-[clamp(3.5rem,6.4vw,5.75rem)]">
            {t("landingTitle")}
            <br />
            <span className="relative inline-block">
              {t("landingTitleEnd")}
              <Underline />
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-balance text-base leading-relaxed text-muted sm:text-lg md:w-[55%] lg:text-xl">
            {t("landingLead")}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <Link
              href={routes.public.register}
              className={buttonClasses("primary", "lg", "min-h-13 rounded-xl px-7 font-semibold")}
            >
              {t("landingCtaPrimary")}
            </Link>
            <a href="#agenda" className={buttonClasses("ghost", "lg", "px-4")}>
              {t("landingCtaSecondary")}
              <ArrowDown size={17} aria-hidden />
            </a>
          </div>
          <PaperPlane className="pointer-events-none absolute -right-3 bottom-3 w-[20%] min-[430px]:hidden" />
        </div>
        <AgendaPreview />
      </section>

      <section
        id="funciones"
        aria-labelledby="funciones-titulo"
        className="scroll-mt-20 border-y border-rule bg-surface"
      >
        <div className={`${container} py-16 sm:py-24`}>
          <FeatureTour />
        </div>
      </section>

      <section id="como-funciona" aria-labelledby="como-funciona-titulo" className="scroll-mt-20">
        <div className={`${container} py-16 sm:py-24`}>
          <h2 id="como-funciona-titulo" className={`${heading} md:text-center`}>
            {t("landingHowTitle")}
          </h2>
          <ol className="my-10 grid gap-8 md:my-14 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative pl-14 md:pl-0 md:text-center">
                <span aria-hidden>
                  <SketchNumber number={index + 1} className="absolute left-0 size-10 text-xl md:relative" />
                </span>
                <h3 className="text-xl font-semibold tracking-tight md:mt-5">{t(step.title)}</h3>
                <p className="mt-2 text-pretty text-muted">{t(step.desc)}</p>
              </li>
            ))}
          </ol>
          <div className="text-center">
            <Link
              href={routes.public.register}
              className={buttonClasses("primary", "lg", "rounded-xl font-semibold")}
            >
              {t("landingCtaPrimary")}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="abierto-titulo" className="border-t border-rule bg-secondary-soft">
        <div
          className={`${container} grid gap-10 py-16 sm:py-20 md:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] md:items-center lg:gap-20`}
        >
          <div>
            <h2
              id="abierto-titulo"
              className="text-balance text-3xl font-bold tracking-[-0.04em] sm:text-4xl"
            >
              {t("landingOpenTitle")}
            </h2>
            <p className="mt-4 max-w-[52ch] text-pretty leading-relaxed text-muted sm:text-lg">
              {t("landingOpenDesc")}
            </p>
            <ul className="mt-7 space-y-3">
              {OPEN_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-secondary" />
                  {t(point)}
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-raised">
            <p
              id="abierto-repos"
              className="flex items-center gap-2 border-b border-rule px-5 py-3 text-sm font-medium text-muted"
            >
              <Github aria-hidden className="size-4" />
              {t("landingOpenRepos")}
            </p>
            <ul aria-labelledby="abierto-repos" className="divide-y divide-rule">
              {REPOSITORIES.map(({ key, href, Icon }) => (
                <li key={key}>
                  <a
                    href={href}
                    className="group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-muted-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="grid size-13 shrink-0 place-items-center rounded-xl bg-secondary-soft text-secondary transition-transform duration-200 group-hover:-rotate-3 motion-reduce:transform-none">
                      <Icon className="size-10" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{t(`landingOpen${key}`)}</span>
                      <span className="mt-0.5 block text-pretty text-sm text-muted">
                        {t(`landingOpen${key}Desc`)}
                      </span>
                      <span className="sr-only"> {t("landingOpenExternal")}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transform-none"
                    />
                  </a>
                </li>
              ))}
            </ul>
            <Donation />
          </div>
        </div>
      </section>

      <section aria-labelledby="contacto-titulo" className="border-t border-rule">
        <div className={`${container} py-14 text-center sm:py-16`}>
          <h2 id="contacto-titulo" className="text-balance text-2xl font-bold tracking-[-0.04em] sm:text-3xl">
            {t("contactTitle")}
          </h2>
          <a
            href={`mailto:${site.contactEmail}`}
            className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent sm:text-lg"
          >
            <Mail aria-hidden className="size-5 shrink-0" />
            {site.contactEmail}
          </a>
        </div>
      </section>
    </>
  );
}
