export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface)]/60 py-6 text-xs text-[var(--muted)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-mono-telemetry">
            LINHA//IDEAL — Guia de pistas e traçados para Sim Racing.
          </p>
          <p>
            Seu caderno, notas de curva e tempos ficam salvos{" "}
            <strong className="text-[var(--text)]">apenas no seu navegador</strong>{" "}
            (com backup JSON em Meu Progresso).
          </p>
        </div>

        <div className="space-y-1 sm:text-right leading-relaxed">
          <p>
            Geometria dos circuitos:{" "}
            <span className="text-[var(--text)]">© OpenStreetMap contributors</span>{" "}
            sob licença{" "}
            <a
              href="/LICENSE-DATA-ODbL.txt"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              ODbL 1.0
            </a>
            .
          </p>
          <p>
            Dados derivados abertos:{" "}
            <a
              href="/data/tracks-odbl.json"
              download="tracks-odbl.json"
              className="text-[var(--accent)] hover:underline"
            >
              Baixar tracks-odbl.json
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
