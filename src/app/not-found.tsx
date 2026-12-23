import type { Metadata } from "next";
import { NotFoundPage } from "@/features/not-found/not-found-page";
import { PublicPageLayout } from "@/shared/layout/public-page-layout";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <PublicPageLayout>
      <NotFoundPage />
    </PublicPageLayout>
  );
}
