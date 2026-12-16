import type { Metadata } from "next";
import { StudyGuideView } from "@/components/study-guide/study-guide-view";

export const metadata: Metadata = {
  title: "Guia de Estudos — SETOR//ROXO",
  description:
    "Aprenda a usar o mapa interativo, curvas-chave, armadilhas, caderno local, comparador e trilhas de evolução do SETOR//ROXO.",
};

export default function StudyGuidePage() {
  return <StudyGuideView />;
}
