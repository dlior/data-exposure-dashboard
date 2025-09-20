import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { Asset } from '@/types';
import { cn } from '@/lib/utils';

interface AssetModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AssetModal({ asset, isOpen, onClose }: AssetModalProps) {
  if (!asset) return null;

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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Asset Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">{asset.name}</h3>
            <p className="text-sm text-gray-500">Asset ID: {asset.id}</p>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Type</span>
              <span className="text-sm text-gray-900">{asset.type}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Severity</span>
              <span
                className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  getSeverityColor(asset.severity)
                )}
              >
                {asset.severity}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Last Seen</span>
              <span className="text-sm text-gray-900">{asset.lastSeen}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-600">Status</span>
              <span
                className={cn(
                  "px-2 py-1 rounded-full text-xs font-medium",
                  getStatusColor(asset.status)
                )}
              >
                {asset.status}
              </span>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="text-sm font-medium text-gray-600 mb-2">Description</h4>
            <p className="text-sm text-gray-700">
              This asset contains {asset.type.toLowerCase()} data and has been flagged with {asset.severity.toLowerCase()} severity.
              It was last detected on {asset.lastSeen} and is currently marked as {asset.status.toLowerCase()}.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700">
              View Details
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}