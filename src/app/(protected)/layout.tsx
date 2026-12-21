import type { Metadata } from "next";
import { AppShell } from "@/features/app-shell/containers/app-shell";
import { SessionGuard } from "@/features/app-shell/components/session-guard";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SessionGuard><AppShell>{children}</AppShell></SessionGuard>;
}
