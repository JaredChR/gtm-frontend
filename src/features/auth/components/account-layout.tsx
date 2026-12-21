import type { ComponentType, ReactNode, Ref } from "react";
import { useLanguage } from "@/providers/language-provider";
import { Underline } from "@/shared/brand/sketches";

interface AccountLayoutProps {
  sketch: ComponentType<{ className?: string }>;
  title: string;
  titleRef?: Ref<HTMLHeadingElement>;
  description: string;
  children: ReactNode;
}

export function AccountLayout({
  sketch: Sketch,
  title,
  titleRef,
  description,
  children,
}: AccountLayoutProps) {
  const { t } = useLanguage();

  return (
    <div className="grid min-w-0 lg:grid-cols-[45%_1fr]">
      <div
        aria-hidden
        className="hidden place-content-center justify-items-center gap-10 bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px] p-10 lg:grid"
      >
        <Sketch className="w-[min(27vw,22rem)]" />
        <p className="text-center text-[clamp(2.5rem,4vw,4rem)] font-bold leading-[1.06] tracking-[-0.045em]">
          {t("landingTitle")}
          <br />
          <span className="relative inline-block">
            {t("landingTitleEnd")}
            <Underline />
          </span>
        </p>
      </div>
      <div className="mx-auto w-full min-w-0 max-w-[31rem] self-center px-5 py-8 sm:px-8 sm:py-12">
        <div className="mb-7 flex items-center justify-between gap-2">
          <div>
            <h1
              ref={titleRef}
              tabIndex={titleRef ? -1 : undefined}
              className="scroll-mt-24 text-3xl font-bold tracking-[-0.04em] sm:text-4xl"
            >
              {title}
            </h1>
            <p className="mt-2 text-pretty text-muted">{description}</p>
          </div>
          <Sketch className="w-20 shrink-0 max-[360px]:hidden lg:hidden" />
        </div>
        {children}
      </div>
    </div>
  );
}
