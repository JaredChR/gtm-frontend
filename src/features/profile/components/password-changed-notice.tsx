"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { routes } from "@/config/routes";
import { useLanguage } from "@/providers/language-provider";
import { InlineAlert } from "@/shared/ui/alert";
import { buttonClasses } from "@/shared/ui/button";

export function PasswordChangedNotice() {
  const { t } = useLanguage();
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    linkRef.current?.focus();
  }, []);

  return (
    <div className="max-w-xl space-y-4">
      <InlineAlert tone="success" title={t("profileViewPasswordSuccess")}>
        {t("profileViewPasswordSuccessHint")}
      </InlineAlert>
      <Link ref={linkRef} href={routes.public.login} className={buttonClasses("primary")}>
        {t("profileViewBackToLogin")}
      </Link>
    </div>
  );
}
