import { ChevronDown } from "lucide-react";
import {
  forwardRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/cn";

/** Base común: borde de 3:1 (WCAG 1.4.11) y anillo de foco con el acento. */
export const fieldClasses =
  "w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-foreground transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:cursor-not-allowed disabled:bg-muted-soft aria-[invalid=true]:border-danger";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, ...props },
  ref,
) {
  return <input ref={ref} className={cn(fieldClasses, "min-h-11 py-2", className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, ...props }, ref) {
    return (
      <div className="relative min-w-0">
        <select
          ref={ref}
          className={cn(fieldClasses, "agenda-select peer min-h-11 cursor-pointer truncate py-2 pr-10 enabled:hover:border-secondary", className)}
          {...props}
        />
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-secondary transition-transform peer-focus:text-accent peer-disabled:text-muted forced-colors:hidden"
          strokeWidth={2.5}
        />
      </div>
    );
  },
);

type CheckboxProps = Omit<InputProps, "type"> & { tone?: "accent" | "success" | "danger" };

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { tone = "accent", className, ...props },
  ref,
) {
  return (
    <span className={cn("agenda-check relative inline-grid size-[22px] shrink-0", className)} data-tone={tone}>
      <input type="checkbox" ref={ref} {...props} />
      <svg aria-hidden viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 size-full forced-colors:hidden">
        <path d="M4 12q3 2 6 6Q15 10 21 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" />
      </svg>
    </span>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(fieldClasses, "min-h-24 py-2", className)} {...props} />;
  },
);
