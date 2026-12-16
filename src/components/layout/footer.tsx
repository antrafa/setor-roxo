import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface)] py-7 text-sm text-[var(--muted)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="space-y-1.5 max-w-md">
          <p className="font-display text-sm font-bold tracking-tight text-[var(--text)]">
            SETOR<span className="text-[var(--accent)]">//</span>ROXO
          </p>
          <p className="leading-relaxed">
            Seu caderno, notas por curva e tempos ficam salvos{" "}
            <strong className="font-semibold text-[var(--text)]">
              apenas no seu navegador
            </strong>
            . Exporte ou restaure seu backup JSON em{" "}
            <Link
              href="/progress"
              className="font-medium text-[var(--accent)] hover:underline"
            >
              Meu Progresso
            </Link>
            .
          </p>
        </div>

        <div className="space-y-1.5 sm:text-right leading-relaxed">
          <p>
            Geometria dos circuitos:{" "}
            <span className="font-medium text-[var(--text)]">
              © OpenStreetMap contributors
            </span>{" "}
            sob licença{" "}
            <a
              href="/LICENSE-DATA-ODbL.txt"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--accent)] hover:underline"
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
              className="font-mono-telemetry font-medium text-[var(--accent)] hover:underline"
            >
              tracks-odbl.json
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
