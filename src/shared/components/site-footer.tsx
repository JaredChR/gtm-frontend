"use client";

import Link from "next/link";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { useLanguage } from "@/providers/language-provider";
import { Logo } from "../brand/logo";
import { SectionLink } from "./section-link";
import { ArrowUpRight, Github, Heart } from "lucide-react";

const linkClasses =
  "inline-flex min-h-11 items-center text-sm text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const legal = (
    <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 px-5 py-3 text-xs text-muted sm:px-8">
      <p>
        © {new Date().getFullYear()} GTM · {t("footerLicense")}
      </p>
      <div className="flex flex-wrap gap-x-6">
        <Link href={routes.public.terms} className={linkClasses}>
          {t("footerTerms")}
        </Link>
        <a href={`mailto:${site.contactEmail}`} className={linkClasses}>
          {t("footerContact")}
        </a>
      </div>
    </div>
  );
  if (compact) return <footer className="border-t border-rule">{legal}</footer>;

  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-8 px-5 py-12 sm:px-8 md:grid-cols-[2fr_1fr_1fr_1fr] md:py-16">
        <div className="col-span-2 max-w-64 space-y-3 md:col-span-1">
          <Link href="/" className="inline-flex">
            <Logo />
          </Link>
          <p className="text-sm text-muted">{t("footerTagline")}</p>
        </div>
        <nav aria-labelledby="footer-producto">
          <h2 id="footer-producto" className="mb-2 text-sm font-semibold">
            {t("footerProduct")}
          </h2>
          <ul>
            <li>
              <SectionLink href="/#agenda" className={linkClasses}>
                {t("landingCtaSecondary")}
              </SectionLink>
            </li>
            <li>
              <SectionLink href="/#funciones" className={linkClasses}>
                {t("publicNavFeatures")}
              </SectionLink>
            </li>
            <li>
              <SectionLink href="/#como-funciona" className={linkClasses}>
                {t("publicNavHow")}
              </SectionLink>
            </li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-cuenta">
          <h2 id="footer-cuenta" className="mb-2 text-sm font-semibold">
            {t("footerAccount")}
          </h2>
          <ul>
            <li>
              <Link href={routes.public.register} className={linkClasses}>
                {t("publicRegister")}
              </Link>
            </li>
            <li>
              <Link href={routes.public.login} className={linkClasses}>
                {t("publicLogin")}
              </Link>
            </li>
            <li>
              <Link href={routes.public.forgotPassword} className={linkClasses}>
                {t("authForgotPassword")}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-labelledby="footer-proyecto" className="col-span-2 md:col-span-1">
          <h2 id="footer-proyecto" className="mb-2 text-sm font-semibold">
            {t("footerProject")}
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 md:block">
            <li>
              <a href={site.repositories.frontend} className={linkClasses}>
                <Github aria-hidden className="mr-2 size-4 shrink-0" />
                {t("landingOpenFrontend")}{" "}
                <ArrowUpRight aria-hidden className="ml-1 size-4 shrink-0" />
              </a>
            </li>
            <li>
              <a href={site.repositories.backend} className={linkClasses}>
                <Github aria-hidden className="mr-2 size-4 shrink-0" />
                {t("landingOpenBackend")}{" "}
                <ArrowUpRight aria-hidden className="ml-1 size-4 shrink-0" />
              </a>
            </li>
            <li>
              <SectionLink href="/#donacion" className={linkClasses}>
                <Heart aria-hidden className="mr-2 size-4 shrink-0 text-accent" />
                {t("publicNavSupport")}
              </SectionLink>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">{legal}</div>
    </footer>
  );
}
