import { useState } from 'react';
import { DataTable } from '@/components/dashboard/data-table';
import { AssetModal } from '@/components/dashboard/asset-modal';
import { exposedAssets } from '@/data/dummy-data';
import type { Asset } from '@/types';

export function ExposuresPage() {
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
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-2">All Exposures</h2>
        <p className="text-sm text-gray-600">
          Manage and review all detected exposures across your assets.
        </p>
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