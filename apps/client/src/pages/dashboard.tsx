import { useState } from 'react';
import { BarChart3, Shield, AlertTriangle, Calendar } from 'lucide-react';
import { SummaryCard } from '@/components/dashboard/summary-card';
import { ExposureBarChart } from '@/components/charts/bar-chart';
import { ExposurePieChart } from '@/components/charts/pie-chart';
import { DataTable } from '@/components/dashboard/data-table';
import { AssetModal } from '@/components/dashboard/asset-modal';
import { summaryMetrics, exposureByType, exposureBySeverity, exposedAssets } from '@/data/dummy-data';
import type { Asset } from '@/types';

export function DashboardPage() {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAssetClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAsset(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          title="Total Assets"
          value={summaryMetrics.totalAssets.toLocaleString()}
          icon={BarChart3}
          iconColor="text-blue-500"
        />
        <SummaryCard
          title="Exposed Assets"
          value={summaryMetrics.exposedAssets.toLocaleString()}
          icon={Shield}
          iconColor="text-red-500"
        />
        <SummaryCard
          title="% Exposed"
          value={`${summaryMetrics.percentageExposed}%`}
          icon={AlertTriangle}
          iconColor="text-orange-500"
        />
        <SummaryCard
          title="Last Scan Date"
          value={summaryMetrics.lastScanDate}
          icon={Calendar}
          iconColor="text-green-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExposureBarChart data={exposureByType} />
        <ExposurePieChart data={exposureBySeverity} />
      </div>

      <DataTable data={exposedAssets} onAssetClick={handleAssetClick} />

      <AssetModal
        asset={selectedAsset}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}