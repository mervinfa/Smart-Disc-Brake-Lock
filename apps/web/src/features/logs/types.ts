import type { EventType } from "@smart-disc-lock/shared";

export interface ActivityLogItem {
  id: string;
  device_id: string;
  event_type: EventType;
  title: string;
  description: string | null;
  duration_seconds: number | null;
  occurred_at: string;
}

export interface LogCursor {
  beforeAt: string;
  beforeId: string;
}

export interface LogsPageData {
  items: ActivityLogItem[];
  nextCursor: LogCursor | null;
  hasMore: boolean;
}

export interface LogsApiResponse {
  data?: LogsPageData;
  error?: {
    code: string;
    message: string;
  };
}
