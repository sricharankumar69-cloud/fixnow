import { useState } from 'react';
import { MapPin, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useDataStore } from '@/stores/dataStore';

export default function SavedAddressesPage() {
  const { addresses, addAddress } = useDataStore();
  const [isOpen, setIsOpen] = useState(false);
  const [label, setLabel] = useState('Home');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [pincode, setPincode] = useState('560038');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!line1.trim()) return;

    addAddress({
      customer_id: 'demo-customer-uuid-1',
      label,
      address_line1: line1,
      address_line2: null,
      city,
      state,
      pincode,
      latitude: 12.9716,
      longitude: 77.5946,
      is_default: addresses.length === 0,
    });

    setIsOpen(false);
    setLine1('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-charcoal font-heading">
            Saved Addresses
          </h1>
          <p className="text-sm text-slate mt-1">
            Manage your service addresses for fast appliance repair bookings.
          </p>
        </div>
        <Button size="sm" onClick={() => setIsOpen(true)} icon={<Plus className="w-4 h-4" />}>
          Add New Address
        </Button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="p-5 rounded-2xl bg-white border border-border space-y-3 relative group"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-charcoal flex items-center gap-2">
                <MapPin className="w-4 h-4 text-electric" />
                {addr.label}
              </span>
              {addr.is_default && (
                <span className="text-[10px] font-semibold bg-mint/15 text-success px-2 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Default
                </span>
              )}
            </div>

            <p className="text-xs text-slate leading-relaxed">
              {addr.address_line1}
              {addr.address_line2 ? `, ${addr.address_line2}` : ''}
              <br />
              {addr.city}, {addr.state} - {addr.pincode}
            </p>
          </div>
        ))}
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Add Service Address">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="address-label" className="block font-semibold text-charcoal mb-1">Address Label</label>
            <input
              id="address-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Home, Office, Villa"
              className="w-full p-2.5 rounded-xl border border-border"
              required
            />
          </div>

          <div>
            <label htmlFor="street-address" className="block font-semibold text-charcoal mb-1">Street Address</label>
            <input
              id="street-address"
              type="text"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="Flat no., building, street name"
              className="w-full p-2.5 rounded-xl border border-border"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="city" className="block font-semibold text-charcoal mb-1">City</label>
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border"
                required
              />
            </div>
            <div>
              <label htmlFor="pincode" className="block font-semibold text-charcoal mb-1">PIN Code</label>
              <input
                id="pincode"
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-border"
                required
              />
            </div>
          </div>

          <Button fullWidth type="submit" size="md">
            Save Address
          </Button>
        </form>
      </Modal>
    </div>
  );
}
