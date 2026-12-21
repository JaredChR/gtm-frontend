import type { Metadata } from "next";
import { LabelBoardContainer } from "@/features/labels/containers/label-board-container";

export const metadata: Metadata = {
  title: "Materias y etiquetas",
};

export default function LabelsPage() {
  return <LabelBoardContainer />;
}
