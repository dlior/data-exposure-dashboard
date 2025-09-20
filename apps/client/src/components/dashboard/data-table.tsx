import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Asset } from '@/types';
import { cn } from '@/lib/utils';

interface DataTableProps {
  data: Asset[];
  onAssetClick: (asset: Asset) => void;
}

export function DataTable({ data, onAssetClick }: DataTableProps) {
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filteredData = data.filter((asset) => {
    const severityMatch = severityFilter === 'all' || asset.severity === severityFilter;
    const typeMatch = typeFilter === 'all' || asset.type === typeFilter;
    return severityMatch && typeMatch;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High':
        return 'text-red-600 bg-red-50';
      case 'Medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'Low':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'Open' ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50';
  };

  return (
    <Card className="rounded-2xl shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Exposed Assets</CardTitle>

          <div className="flex gap-4">
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by severity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="PII">PII</SelectItem>
                <SelectItem value="Financial">Financial</SelectItem>
                <SelectItem value="Internal">Internal</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Asset Name</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Type</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Severity</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Last Seen</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((asset) => (
                <tr
                  key={asset.id}
                  className="border-b hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => onAssetClick(asset)}
                >
                  <td className="py-3 px-4 font-medium text-gray-900">{asset.name}</td>
                  <td className="py-3 px-4 text-gray-600">{asset.type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={cn(
                        "px-2 py-1 rounded-full text-xs font-medium",
                        getSeverityColor(asset.severity)
                      )}
                    >
                      {asset.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{asset.lastSeen}</td>
                  <td className="py-3 px-4">
                    <span
                      className={cn(
                        "px-2 py-1 rounded-full text-xs font-medium",
                        getStatusColor(asset.status)
                      )}
                    >
                      {asset.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}