import { useState } from 'react';
import { Layers, DollarSign, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useDataStore } from '@/stores/dataStore';

export default function AdminServicesPricingPage() {
  const { services, categories } = useDataStore();

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-charcoal font-heading">
          Appliance Services & Pricing
        </h1>
        <p className="text-sm text-slate mt-1">
          Configure inspection tariffs, supported problem categories, and active service types.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-border overflow-hidden">
        <div className="p-4 border-b border-border bg-ivory/50 flex justify-between items-center">
          <h2 className="text-xs font-bold uppercase tracking-wider text-charcoal">
            Standard Service Catalog ({services.length})
          </h2>
        </div>

        <div className="overflow-x-auto focus-visible:outline-offset-[-3px]" tabIndex={0} role="region" aria-label="Service prices">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory border-b border-border text-slate">
              <tr>
                <th className="p-4">Service Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Description</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Inspection Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services.map((srv) => (
                <tr key={srv.id} className="hover:bg-ivory/50">
                  <td className="p-4 font-bold text-charcoal">{srv.name}</td>
                  <td className="p-4 text-slate">
                    {categories.find((c) => c.id === srv.category_id)?.name || 'General'}
                  </td>
                  <td className="p-4 text-slate max-w-xs truncate">{srv.description}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-mint/10 text-emerald-900">
                      Active
                    </span>
                  </td>
                  <td className="p-4 text-right font-mono font-bold text-charcoal">
                    ₹{srv.base_inspection_fee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
