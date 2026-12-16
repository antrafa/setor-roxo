import { Suspense } from "react";
import { TechniqueGuides } from "@/components/techniques/technique-guides";

export default function TechniquePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-[var(--muted)] sm:px-6">
          Carregando guias técnicos...
        </div>
      }
    >
      <TechniqueGuides />
    </Suspense>
  );
}
