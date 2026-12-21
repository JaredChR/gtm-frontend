import type { Metadata } from "next";
import { ProfileSummaryContainer } from "@/features/profile/containers/profile-summary-container";

export const metadata: Metadata = {
  title: "Perfil y seguridad",
};

export default function ProfilePage() {
  return <ProfileSummaryContainer />;
}
