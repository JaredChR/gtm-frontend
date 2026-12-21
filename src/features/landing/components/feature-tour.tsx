"use client";

import { Bell, CalendarDays, Layers, ShieldCheck, Tags, Zap } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { nextTabIndex } from "../lib/roving-tabs";
import { FeatureVignette, type VignetteKind } from "./feature-vignettes";

const FEATURES: { icon: typeof Zap; kind: VignetteKind; title: string; desc: string }[] = [
  { icon: Zap, kind: "capture", title: "landingFeature1Title", desc: "landingFeature1Desc" },
  { icon: Tags, kind: "subjects", title: "landingFeature2Title", desc: "landingFeature2Desc" },
  {
    icon: CalendarDays,
    kind: "calendar",
    title: "landingFeature3Title",
    desc: "landingFeature3Desc",
  },
  { icon: Layers, kind: "subtasks", title: "landingFeature4Title", desc: "landingFeature4Desc" },
  { icon: Bell, kind: "reminders", title: "landingFeature5Title", desc: "landingFeature5Desc" },
  {
    icon: ShieldCheck,
    kind: "account",
    title: "landingFeature6Title",
    desc: "landingFeature6Desc",
  },
];

/**
 * Funciones como pestañas verticales: cada una muestra su descripción y una
 * miniatura de ejemplo en la columna izquierda (debajo de la lista en móvil).
 */
export function FeatureTour() {
  const { t } = useLanguage();
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const feature = FEATURES[active];

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const next = nextTabIndex(event.key, active, FEATURES.length, "vertical");
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid gap-x-16 gap-y-8 md:grid-cols-2 lg:gap-x-24">
      <div className="space-y-5 md:col-start-1 md:row-start-1">
        <h2
          id="funciones-titulo"
          className="text-balance text-3xl font-bold tracking-[-0.045em] sm:text-5xl"
        >
          {t("landingFeaturesTitle")}
        </h2>
        <p className="max-w-sm text-muted sm:text-lg">{t("landingFeaturesLead")}</p>
      </div>

      <div
        role="tablist"
        aria-orientation="vertical"
        aria-labelledby="funciones-titulo"
        className="divide-y divide-border self-center border-y border-border md:col-start-2 md:row-span-2 md:row-start-1"
      >
        {FEATURES.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.kind}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${item.kind}`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={onKeyDown}
              className={cn(
                "relative flex min-h-14 w-full cursor-pointer items-center gap-4 py-3 pl-4 pr-2 text-left font-semibold transition-colors sm:text-lg",
                "before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:transition-colors",
                selected
                  ? "text-foreground before:bg-accent"
                  : "text-muted before:bg-transparent hover:text-foreground",
              )}
            >
              <item.icon
                aria-hidden
                className={cn("size-5 shrink-0", selected ? "text-accent" : "text-subtle")}
              />
              {t(item.title)}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${feature.kind}`}
        className="md:col-start-1 md:row-start-2"
      >
        <FeatureVignette kind={feature.kind} />
        <p className="mt-5 max-w-md text-pretty text-muted sm:text-lg">{t(feature.desc)}</p>
      </div>
    </div>
  );
}
