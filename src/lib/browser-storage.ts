"use client";

import * as React from "react";
import type {
  CornerNotePayload,
  CornerNoteRecord,
  LocalBackupPayload,
  LocalStudyState,
  StudyStatus,
  Track,
  TrackStudyPayload,
  TrackStudyRecord,
} from "@/types/track";

const STORAGE_KEY = "setor_roxo_state_v1";
const LEGACY_STORAGE_KEY = "linha_ideal_state_v1";
const STORAGE_EVENT = "setor-roxo-storage";

const EMPTY_STATE: LocalStudyState = {
  studies: {},
  cornerNotes: {},
  customTracks: [],
};

const VALID_STATUSES = new Set<StudyStatus>([
  "nao_iniciado",
  "estudando",
  "dominado",
]);

export const STORAGE_WRITE_ERROR =
  "Não foi possível salvar: armazenamento do navegador cheio ou bloqueado. Exporte um backup em /progress e libere espaço.";

/** Pista importada nunca tem dica curada: as curvas saem da geometria. */
function normalizeCustomTrack(t: Track): Track {
  return {
    ...t,
    isCustom: true,
    guideMaturity: t.guideMaturity ?? "base_tecnica",
    layouts: t.layouts.map((l) => ({
      ...l,
      corners: l.corners.map((c) => ({ ...c, curated: c.curated ?? false })),
    })),
  };
}

export function cornerNoteKey(
  trackSlug: string,
  layoutId: string,
  cornerId: string
): string {
  return `${trackSlug}::${layoutId}::${cornerId}`;
}

export function loadStudyState(): LocalStudyState {
  if (typeof window === "undefined") {
    return EMPTY_STATE;
  }
  try {
    let raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        raw = legacy;
        try {
          window.localStorage.setItem(STORAGE_KEY, legacy);
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch {
          // Mantém leitura do legado se o navegador bloquear escrita.
        }
      }
    }
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalStudyState>;
    return {
      studies:
        parsed.studies && typeof parsed.studies === "object"
          ? parsed.studies
          : {},
      cornerNotes:
        parsed.cornerNotes && typeof parsed.cornerNotes === "object"
          ? parsed.cornerNotes
          : {},
      customTracks: Array.isArray(parsed.customTracks)
        ? parsed.customTracks.map(normalizeCustomTrack)
        : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

/** Lança Error(STORAGE_WRITE_ERROR) quando a cota estoura ou o armazenamento está bloqueado. */
function writeStudyState(next: LocalStudyState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    throw new Error(STORAGE_WRITE_ERROR, { cause: err });
  }
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function saveTrackStudy(
  slug: string,
  payload: TrackStudyPayload
): TrackStudyRecord {
  const current = loadStudyState();
  const status: StudyStatus = VALID_STATUSES.has(payload.status)
    ? payload.status
    : "nao_iniciado";
  const record: TrackStudyRecord = {
    track_slug: slug,
    status,
    simulator: (payload.simulator ?? "").slice(0, 80),
    car_class: (payload.car_class ?? "GT3").slice(0, 60),
    target_lap_time: (payload.target_lap_time ?? "").slice(0, 32),
    best_lap_time: (payload.best_lap_time ?? "").slice(0, 32),
    general_notes: (payload.general_notes ?? "").slice(0, 5000),
    updated_at: new Date().toISOString(),
  };

  writeStudyState({
    ...current,
    studies: {
      ...current.studies,
      [slug]: record,
    },
  });

  return record;
}

export function saveCornerNote(
  slug: string,
  payload: CornerNotePayload
): CornerNoteRecord {
  const current = loadStudyState();
  const id = cornerNoteKey(slug, payload.layout_id, payload.corner_id);
  const record: CornerNoteRecord = {
    id,
    track_slug: slug,
    layout_id: payload.layout_id.slice(0, 64),
    corner_id: payload.corner_id.slice(0, 64),
    braking_ref: (payload.braking_ref ?? "").slice(0, 240),
    gear_override: (payload.gear_override ?? "").slice(0, 32),
    focus_flag: payload.focus_flag ? 1 : 0,
    notes: (payload.notes ?? "").slice(0, 2000),
    updated_at: new Date().toISOString(),
  };

  writeStudyState({
    ...current,
    cornerNotes: {
      ...current.cornerNotes,
      [id]: record,
    },
  });

  return record;
}

export function saveCustomTrack(track: Track): Track {
  const current = loadStudyState();
  const cleanTrack = normalizeCustomTrack({
    ...track,
    guideMaturity: "base_tecnica",
  });
  const filtered = current.customTracks.filter(
    (t) => t.slug !== cleanTrack.slug
  );
  writeStudyState({
    ...current,
    customTracks: [cleanTrack, ...filtered],
  });
  return cleanTrack;
}

export function removeCustomTrack(slug: string): void {
  const current = loadStudyState();
  const nextStudies = { ...current.studies };
  delete nextStudies[slug];

  const nextCorners: Record<string, CornerNoteRecord> = {};
  for (const [k, v] of Object.entries(current.cornerNotes)) {
    if (v.track_slug !== slug) {
      nextCorners[k] = v;
    }
  }

  writeStudyState({
    studies: nextStudies,
    cornerNotes: nextCorners,
    customTracks: current.customTracks.filter((t) => t.slug !== slug),
  });
}

export function exportBackupJson(): string {
  const current = loadStudyState();
  const payload: LocalBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    studies: current.studies,
    cornerNotes: current.cornerNotes,
    customTracks: current.customTracks,
  };
  return JSON.stringify(payload, null, 2);
}

export function importBackupJson(rawText: string): {
  studies: number;
  corners: number;
  customTracks: number;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("O arquivo selecionado não é um JSON válido.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Estrutura de backup inválida.");
  }

  const obj = parsed as Partial<LocalBackupPayload>;
  if (
    !obj.studies &&
    !obj.cornerNotes &&
    !Array.isArray(obj.customTracks)
  ) {
    throw new Error(
      "O JSON não contém estudos, notas de curva ou pistas importadas do Setor Roxo."
    );
  }

  const current = loadStudyState();

  const mergedStudies: Record<string, TrackStudyRecord> = {
    ...current.studies,
  };
  let studiesAdded = 0;
  if (obj.studies && typeof obj.studies === "object") {
    for (const [slug, val] of Object.entries(obj.studies)) {
      if (val && typeof val === "object" && typeof val.track_slug === "string") {
        mergedStudies[slug] = val;
        studiesAdded++;
      }
    }
  }

  const mergedCorners: Record<string, CornerNoteRecord> = {
    ...current.cornerNotes,
  };
  let cornersAdded = 0;
  if (obj.cornerNotes && typeof obj.cornerNotes === "object") {
    for (const [key, val] of Object.entries(obj.cornerNotes)) {
      if (val && typeof val === "object" && typeof val.corner_id === "string") {
        mergedCorners[key] = val;
        cornersAdded++;
      }
    }
  }

  const customMap = new Map<string, Track>();
  for (const t of current.customTracks) {
    customMap.set(t.slug, t);
  }
  let customAdded = 0;
  if (Array.isArray(obj.customTracks)) {
    for (const t of obj.customTracks) {
      if (t && typeof t.slug === "string" && Array.isArray(t.layouts)) {
        customMap.set(t.slug, normalizeCustomTrack(t));
        customAdded++;
      }
    }
  }

  writeStudyState({
    studies: mergedStudies,
    cornerNotes: mergedCorners,
    customTracks: Array.from(customMap.values()),
  });

  return {
    studies: studiesAdded,
    corners: cornersAdded,
    customTracks: customAdded,
  };
}

export function useLocalStudyState(): {
  state: LocalStudyState;
  hydrated: boolean;
} {
  const [state, setState] = React.useState<LocalStudyState>(EMPTY_STATE);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    setState(loadStudyState());
    setHydrated(true);

    const refresh = () => {
      setState(loadStudyState());
    };

    window.addEventListener("storage", refresh);
    window.addEventListener(STORAGE_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORAGE_EVENT, refresh);
    };
  }, []);

  return { state, hydrated };
}
