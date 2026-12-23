import { Pipette, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useLanguage } from "@/providers/language-provider";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { COLOR_PATTERN } from "../lib/label-palette";

type HSV = { hue: number; saturation: number; brightness: number };
function fromHex(hex: string, fallbackHue = 0): HSV {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let hue = fallbackHue;
  if (delta) {
    const sector = max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
    hue = (sector * 60 + 360) % 360;
  }
  return { hue, saturation: max ? delta / max * 100 : 0, brightness: max * 100 };
}

function toHex({ hue, saturation, brightness }: HSV) {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6;
    const value = brightness / 100 * (1 - saturation / 100 * Math.max(0, Math.min(k, 4 - k, 1)));
    return Math.round(value * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

/** Cuentagotas del navegador (Chromium); TypeScript aún no lo incluye en `lib.dom`. */
interface EyeDropperApi {
  open(options?: { signal?: AbortSignal }): Promise<{ sRGBHex: string }>;
}

function eyeDropperApi() {
  if (typeof window === "undefined") return undefined;
  return (window as Window & { EyeDropper?: new () => EyeDropperApi }).EyeDropper;
}

/** Completa la almohadilla al escribir o pegar «3c7fc4». */
const withHash = (text: string) => (/^[0-9a-f]{6}$/i.test(text) ? `#${text}` : text);

/** Expande la forma corta «#abc» a «#aabbcc». */
const expandShort = (text: string) =>
  /^#?[0-9a-f]{3}$/i.test(text) ? `#${text.replace("#", "").replace(/./g, "$&$&")}` : text;

const controls = [
  ["hue", "labelsHue", 360, "°"],
  ["saturation", "labelsSaturation", 100, "%"],
  ["brightness", "labelsBrightness", 100, "%"],
] as const;

const HUE_TRACK = "linear-gradient(to right,red,yellow,lime,cyan,blue,magenta,red)";

interface PaletteProps {
  id: string;
  value: string;
  onChange: (hex: string) => void;
  errorId?: string;
}

/**
 * Selector HSV: área de saturación y brillo, tres deslizadores, código HEX y,
 * si el navegador lo permite, cuentagotas para tomar un color de la pantalla.
 * El área es solo para puntero; los deslizadores cubren lo mismo con teclado.
 */
export function ColorPalette({ id, value, onChange, errorId }: PaletteProps) {
  const { t } = useLanguage();
  const [initial] = useState(() => (COLOR_PATTERN.test(value) ? value : "#ff0000"));
  const [color, setColor] = useState(() => fromHex(initial));
  const [dragging, setDragging] = useState(false);
  const [sampling, setSampling] = useState(false);
  // Campo numérico vaciado para escribir otro valor; al salir recupera el actual.
  const [emptied, setEmptied] = useState<keyof HSV | null>(null);
  const sampler = useRef<AbortController | null>(null);
  const hex = toHex(color);
  const hueColor = `hsl(${color.hue} 100% 50%)`;
  const EyeDropper = eyeDropperApi();

  useEffect(() => () => sampler.current?.abort(), []);

  function update(changes: Partial<HSV>) {
    const next = { ...color, ...changes };
    setColor(next);
    onChange(toHex(next));
  }

  function applyHex(next: string) {
    if (COLOR_PATTERN.test(next)) setColor(fromHex(next, color.hue));
    onChange(next);
  }

  function pick(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = (fraction: number) => Math.max(0, Math.min(100, fraction * 100));
    update({
      saturation: percent((event.clientX - rect.left) / rect.width),
      brightness: percent(1 - (event.clientY - rect.top) / rect.height),
    });
  }

  async function sampleScreen() {
    if (!EyeDropper) return;
    const controller = new AbortController();
    sampler.current = controller;
    try {
      // Se abre antes de volver a renderizar para que la lupa aparezca cuanto antes.
      const picked = new EyeDropper().open({ signal: controller.signal });
      setSampling(true);
      const { sRGBHex } = await picked;
      if (!controller.signal.aborted && COLOR_PATTERN.test(sRGBHex)) applyHex(sRGBHex.toLowerCase());
    } catch {
      // Cancelar con Escape rechaza la promesa: se conserva el color actual.
    } finally {
      if (!controller.signal.aborted) setSampling(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-background p-3 motion-safe:animate-rise-in sm:p-4">
      <div
        aria-hidden
        data-testid="color-area"
        className="relative h-44 touch-none cursor-crosshair select-none rounded-lg ring-1 ring-inset ring-black/10 forced-color-adjust-none"
        style={{ background: `linear-gradient(transparent,black),linear-gradient(to right,white,${hueColor})` }}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pick(event);
        }}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          // Un clic se desliza hasta el punto; al arrastrar sigue al cursor sin retraso.
          setDragging(true);
          pick(event);
        }}
        onLostPointerCapture={() => setDragging(false)}
      >
        <span
          className={cn(
            "pointer-events-none absolute size-6 -translate-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_3px_10px_rgb(0_0_0/0.35)] ease-out",
            dragging ? "scale-135 transition-[scale] duration-150" : "transition-[left,top,scale] duration-200",
          )}
          style={{ left: `${color.saturation}%`, top: `${100 - color.brightness}%`, backgroundColor: hex }}
        />
      </div>

      <div>
        {controls.map(([key, label, max, unit]) => (
          <div
            key={key}
            className="grid min-h-11 grid-cols-[4.75rem_minmax(0,1fr)_4rem] items-center gap-x-2 text-xs font-medium"
          >
            <label htmlFor={`${id}-${key}`}>{t(label)}</label>
            <input
              type="range"
              aria-label={t(label)}
              min="0"
              max={max}
              value={Math.round(color[key])}
              aria-valuetext={`${Math.round(color[key])}${unit}`}
              className="color-slider"
              style={
                {
                  "--track":
                    key === "hue"
                      ? HUE_TRACK
                      : `linear-gradient(to right,${toHex({ ...color, [key]: 0 })},${toHex({ ...color, [key]: 100 })})`,
                  "--thumb": key === "hue" ? hueColor : hex,
                } as CSSProperties
              }
              onChange={(event) => update({ [key]: event.target.valueAsNumber })}
            />
            <div className="relative">
              <Input
                id={`${id}-${key}`}
                inputMode="numeric"
                autoComplete="off"
                value={emptied === key ? "" : Math.round(color[key])}
                className="min-h-9 px-1 py-1 pr-5 text-right tabular-nums"
                onFocus={(event) => event.target.select()}
                onChange={(event) => {
                  const text = event.target.value.trim();
                  // Lo que no es un entero dentro del rango no llega a escribirse.
                  if (text && (!/^\d+$/.test(text) || Number(text) > max)) return;
                  setEmptied(text ? null : key);
                  if (text) update({ [key]: Number(text) });
                }}
                onBlur={() => setEmptied(null)}
              />
              <span aria-hidden className="pointer-events-none absolute inset-y-0 right-1.5 flex items-center text-muted">
                {unit}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <div className="flex h-11 w-22 shrink-0 overflow-hidden rounded-lg border border-border-strong/60 forced-color-adjust-none">
          <button
            type="button"
            title={t("labelsViewColorReset")}
            aria-label={t("labelsViewColorReset")}
            className="group/reset grid w-1/2 place-items-center focus-visible:-outline-offset-4 focus-visible:outline-white"
            style={{ backgroundColor: initial }}
            onClick={() => applyHex(initial.toLowerCase())}
          >
            <Undo2
              aria-hidden
              className="size-6 rounded-full bg-black/60 p-1 text-white opacity-0 transition-opacity group-hover/reset:opacity-100 group-focus-visible/reset:opacity-100"
            />
          </button>
          <span aria-hidden className="w-1/2" style={{ backgroundColor: hex }} />
        </div>
        <label className="grid flex-[1_0_8.25rem] grid-cols-[max-content_minmax(6rem,1fr)] items-center gap-2 text-xs font-medium">
          <span aria-hidden className="whitespace-nowrap [overflow-wrap:normal]">HEX</span>
          <Input
            id={id}
            value={value}
            maxLength={7}
            autoComplete="off"
            spellCheck={false}
            aria-label={t("labelsViewColorCustomPick")}
            aria-invalid={Boolean(errorId)}
            aria-describedby={errorId}
            className="min-w-0 px-2 font-mono tabular-nums"
            onChange={(event) => applyHex(withHash(event.target.value.trim()))}
            onBlur={() => {
              const full = expandShort(value);
              if (full !== value) applyHex(full);
            }}
          />
        </label>
      </div>

      {EyeDropper ? (
        <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p id={`${id}-eyedropper`} className="text-xs text-pretty text-muted">
            {t("labelsViewEyedropperHint")}
          </p>
          <Button
            variant="outline"
            className="shrink-0"
            aria-describedby={`${id}-eyedropper`}
            disabled={sampling}
            onClick={sampleScreen}
          >
            <Pipette aria-hidden className="size-4" />
            {t("labelsViewEyedropper")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
