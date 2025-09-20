import type { Asset, SummaryMetrics, ExposureByType, ExposureBySeverity } from '@/types';

export const summaryMetrics: SummaryMetrics = {
  totalAssets: 1234,
  exposedAssets: 456,
  percentageExposed: 37,
  lastScanDate: '2023-12-01',
};

export const exposureByType: ExposureByType[] = [
  { type: 'PII', count: 230 },
  { type: 'Financial', count: 170 },
  { type: 'Internal', count: 135 },
  { type: 'Other', count: 95 },
];

export const exposureBySeverity: ExposureBySeverity[] = [
  { severity: 'High', count: 180, color: '#EF4444' },
  { severity: 'Medium', count: 210, color: '#F59E0B' },
  { severity: 'Low', count: 160, color: '#3B82F6' },
];

export const exposedAssets: Asset[] = [
  {
    id: '1',
    name: 'Asset A',
    type: 'PII',
    severity: 'High',
    lastSeen: '2023-11-01',
    status: 'Open',
  },
  {
    id: '2',
    name: 'Asset B',
    type: 'Financial',
    severity: 'Medium',
    lastSeen: '2023-10-15',
    status: 'Resolved',
  },
  {
    id: '3',
    name: 'Asset C',
    type: 'Internal',
    severity: 'Low',
    lastSeen: '2023-09-20',
    status: 'Open',
  },
  {
    id: '4',
    name: 'Database Server A',
    type: 'PII',
    severity: 'High',
    lastSeen: '2023-11-15',
    status: 'Open',
  },
  {
    id: '5',
    name: 'Payment Gateway',
    type: 'Financial',
    severity: 'High',
    lastSeen: '2023-11-20',
    status: 'Open',
  },
  {
    id: '6',
    name: 'Internal Wiki',
    type: 'Internal',
    severity: 'Medium',
    lastSeen: '2023-10-30',
    status: 'Resolved',
  },
  {
    id: '7',
    name: 'Customer DB',
    type: 'PII',
    severity: 'High',
    lastSeen: '2023-11-25',
    status: 'Open',
  },
  {
    id: '8',
    name: 'Config Files',
    type: 'Other',
    severity: 'Low',
    lastSeen: '2023-11-10',
    status: 'Open',
  },
];