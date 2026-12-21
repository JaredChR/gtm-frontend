interface AuthDividerProps {
  label?: string;
}

export function AuthDivider({ label }: AuthDividerProps) {
  return (
    <div className="relative py-5">
      <div className="absolute inset-0 flex items-center" aria-hidden>
        <div className="w-full border-t border-[var(--border)]" />
      </div>
      <div className="relative flex justify-center text-sm">
        <span className="bg-surface px-4 text-muted">{label}</span>
      </div>
    </div>
  );
}
