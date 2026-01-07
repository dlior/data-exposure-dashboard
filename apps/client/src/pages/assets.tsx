import { webClient } from "@/lib/clients";
import { useEffect } from "react";

export function AssetsPage() {
  useEffect(() => {
    // const url = process.env.NODE_ENV === 'production' ? 'http://localhost:3000' : '/api';
    // console.log('Fetching from', url);
    // fetch('/api').then(data => data.json()).then(console.log).catch(console.error);
    webClient.fetchData().then(console.log).catch(console.error);
  }, [])
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-2">Asset Management</h2>
        <p className="text-sm text-gray-600">
          View and manage all assets in your organization.
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <p className="text-gray-500">Asset management functionality coming soon...</p>
      </div>
    </div>
  );
}