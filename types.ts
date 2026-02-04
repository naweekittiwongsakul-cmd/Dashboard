export interface PrintRecord {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: number;
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface AggregatedStats {
  totalSheets: number;
  totalRequests: number;
  paperSaved: number; // Estimated savings from 2-up printing
}

export interface ChartData {
  name: string;
  value: number;
  color?: string;
}
