export type TrackCategory =
  | "F1"
  | "GT3"
  | "Endurance"
  | "IMSA"
  | "WEC"
  | "Stock Car"
  | "Indy"
  | "Clássicos"
  | "Rua"
  | "Oval";

export type SimulatorName =
  | "iRacing"
  | "ACC"
  | "Assetto Corsa"
  | "AMS2"
  | "LMU"
  | "GT7"
  | "F1 24/25"
  | "rFactor 2";

export type DifficultyLevel =
  | "Iniciante"
  | "Intermediário"
  | "Avançado"
  | "Extremo";

export type StudyStatus = "nao_iniciado" | "estudando" | "dominado";

export type GuideMaturity = "verificado" | "base_tecnica";

export type CircuitStatus = "ativo" | "historico" | "temporario";

export type CircuitCategoryType =
  | "Permanente"
  | "Semipermanente"
  | "Rua"
  | "Oval"
  | "Roval"
  | "Aeródromo";

export type FiaGrade =
  | "FIA Grade 1"
  | "FIA Grade 2"
  | "FIA Grade 3"
  | "Nacional / Clube"
  | "Histórico";

export interface HistoryMilestone {
  year: string;
  title: string;
  description: string;
  lengthChange?: string;
}

export interface NamedStraight {
  name: string;
  startMarker: number;
  endMarker: number;
  sector: 1 | 2 | 3;
}

export type EventCategory =
  | "Tríplice Coroa"
  | "Endurance"
  | "Fórmula 1"
  | "Ovais"
  | "Brasil";

export interface MajorEvent {
  id: string;
  name: string;
  layoutId: string;
  category: EventCategory;
  tripleCrown?: boolean;
  durationOrDistance: string;
  typicalMonth: string;
  series: string;
  description: string;
  simHighlight: string;
}

export type ApexType =
  | "Precoce"
  | "Geométrico"
  | "Tardio"
  | "Duplo"
  | "Pé embaixo";

export type DangerLevel = "Baixo" | "Médio" | "Alto";

export type CornerDirection = "left" | "right" | "chicane";

export interface Corner {
  id: string;
  number: number;
  code: string;
  name: string;
  officialName?: string;
  x: number;
  y: number;
  marker: number;
  direction: CornerDirection;
  radiusM?: number;
  severity: 1 | 2 | 3 | 4;
  apexType: ApexType;
  gearGt3: string;
  gearF1: string;
  brakingPoint: string;
  kerbAdvice: string;
  drivingTip: string;
  dangerLevel: DangerLevel;
  sector: 1 | 2 | 3;
  /** true = dica escrita à mão; false/ausente = estimativa geométrica. */
  curated?: boolean;
  /** Curva-chave que define o tempo de volta (geralmente antes de retas longas). */
  isPriority?: boolean;
  /** Armadilha mais comum nesta curva e sua consequência. */
  trap?: string;
}

export interface StartFinishMarker {
  x: number;
  y: number;
  angleDeg: number;
}

export interface TrackLayout {
  id: string;
  name: string;
  lengthM: number;
  direction: "clockwise" | "counterclockwise";
  svgPath: string;
  sectorPaths: [string, string, string];
  viewBox: string;
  startFinish: StartFinishMarker;
  corners: Corner[];
  source: string;
  lapRecord?: LapRecord;
  sectorBounds?: [[number, number], [number, number], [number, number]];
  straights?: NamedStraight[];
}

export interface LapRecord {
  time: string;
  driver: string;
  car: string;
  year: number;
}

export interface TechnicalProfile {
  downforce: string;
  braking: string;
  tyreWear: string;
  overtaking: string;
  weatherNote: string;
}

export interface ClassGuides {
  gt3: string;
  f1: string;
}

export interface Track {
  slug: string;
  name: string;
  aka: string[];
  countryCode: string;
  countryNamePt: string;
  city: string;
  region: string;
  openedYear?: number;
  elevationM?: number;
  trackType: string;
  circuitStatus?: CircuitStatus;
  circuitKind?: CircuitCategoryType;
  fiaGrade?: FiaGrade;
  difficulty: DifficultyLevel;
  guideMaturity: GuideMaturity;
  categories: TrackCategory[];
  simulators: SimulatorName[];
  lapRecord?: LapRecord;
  summary: string;
  history: string[];
  historyTimeline?: HistoryMilestone[];
  trivia: string[];
  technicalProfile: TechnicalProfile;
  classGuides: ClassGuides;
  commonMistakes: string[];
  majorEvents?: MajorEvent[];
  layouts: TrackLayout[];
  isCustom?: boolean;
}

/**
 * Recorte de Track usado por catálogo, comparador e progresso. É subconjunto
 * estrutural de Track, então pista importada (Track completo) entra sem conversão.
 */
export type CornerSummary = Pick<Corner, "id" | "code" | "name" | "officialName" | "curated">;

export type TrackLayoutSummary = Pick<
  TrackLayout,
  "id" | "name" | "lengthM" | "direction" | "svgPath" | "viewBox" | "startFinish"
> & { corners: CornerSummary[] };

export type TrackSummary = Pick<
  Track,
  | "slug"
  | "name"
  | "aka"
  | "countryCode"
  | "countryNamePt"
  | "city"
  | "region"
  | "elevationM"
  | "circuitStatus"
  | "circuitKind"
  | "fiaGrade"
  | "difficulty"
  | "guideMaturity"
  | "categories"
  | "simulators"
  | "lapRecord"
  | "isCustom"
> & {
  technicalProfile: Pick<TechnicalProfile, "downforce" | "braking" | "tyreWear">;
  majorEvents?: Pick<MajorEvent, "name" | "series" | "category" | "tripleCrown">[];
  layouts: TrackLayoutSummary[];
};

/** Só o comparador desenha os setores S1/S2/S3. */
export type ComparableTrack = Omit<TrackSummary, "layouts"> & {
  layouts: (TrackLayoutSummary & Pick<TrackLayout, "sectorPaths">)[];
};

export interface TrackStudyRecord {
  track_slug: string;
  status: StudyStatus;
  simulator: string;
  car_class: string;
  target_lap_time: string;
  best_lap_time: string;
  general_notes: string;
  updated_at: string;
}

export interface TrackStudyPayload {
  status: StudyStatus;
  simulator: string;
  car_class: string;
  target_lap_time: string;
  best_lap_time: string;
  general_notes: string;
}

export interface CornerNoteRecord {
  id: string;
  track_slug: string;
  layout_id: string;
  corner_id: string;
  braking_ref: string;
  gear_override: string;
  focus_flag: number;
  notes: string;
  updated_at: string;
}

export interface CornerNotePayload {
  layout_id: string;
  corner_id: string;
  braking_ref: string;
  gear_override: string;
  focus_flag: boolean;
  notes: string;
}

export interface LocalStudyState {
  studies: Record<string, TrackStudyRecord>;
  cornerNotes: Record<string, CornerNoteRecord>;
  customTracks: Track[];
}

export interface LocalBackupPayload {
  version: 1;
  exportedAt: string;
  studies: Record<string, TrackStudyRecord>;
  cornerNotes: Record<string, CornerNoteRecord>;
  customTracks: Track[];
}
