export interface ScreenTimeRecord{
    appId: number;
    appName: string;
    date: string;
    categories: string[];
    durationMinutes: number;  
}

export interface RawCSVRecord {
  appId: string;
  appName: string;
  date: string;
  categories: string;
  durationMinutes: string;
}

export interface SessionRecord{
    appId: number
    sessionUsageMinutes: number;
}