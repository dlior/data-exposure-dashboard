export interface Asset {
  id: string;
  name: string;
  type: 'PII' | 'Financial' | 'Internal' | 'Other';
  severity: 'High' | 'Medium' | 'Low';
  lastSeen: string;
  status: 'Open' | 'Resolved';
}

export interface SummaryMetrics {
  totalAssets: number;
  exposedAssets: number;
  percentageExposed: number;
  lastScanDate: string;
}

export interface ExposureByType {
  type: string;
  count: number;
}

export interface ExposureBySeverity {
  severity: string;
  count: number;
  color: string;
}