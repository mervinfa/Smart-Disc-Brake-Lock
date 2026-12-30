export type ChartMode = "raw" | "hour" | "day";
export type ChartEventType = "LOCKED" | "UNLOCKED" | "ALARM_ON";

export interface RawSeriesItem {
  id: string;
  event_type: ChartEventType;
  title: string;
  description: string | null;
  occurred_at: string;
}

export interface BucketSeriesItem {
  bucket: string;
  event_type: ChartEventType;
  total: number;
}

export interface TriggerSeriesData {
  mode: ChartMode;
  truncated: boolean;
  items?: RawSeriesItem[];
  buckets?: BucketSeriesItem[];
}

export interface TriggerSeriesApiResponse {
  data?: TriggerSeriesData;
  error?: {
    code: string;
    message: string;
  };
}

export interface ChartDatum {
  key: string;
  timestampIso: string;
  fullWib: string;
  dateLine: string;
  timeLine: string;
  locked: number;
  unlocked: number;
  alarmOn: number;
  rawTitle?: string;
}
