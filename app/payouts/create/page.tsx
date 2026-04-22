'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

interface Vendor {
  _id: string;
  name: string;
}

export default function CreatePayout() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [vendorId, setVendorId] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState('UPI');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/vendors');
      setVendors(res.data);
    } catch (err: any) {
      setError('Failed to fetch vendors');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const token = localStorage.getItem('token');
    try {
      await axios.post('http://localhost:5000/payouts', {
        vendor_id: vendorId,
        amount: parseFloat(amount),
        mode,
        note,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create payout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Create Payout</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="max-w-md">
        <select
          value={vendorId}
          onChange={(e) => setVendorId(e.target.value)}
          className="block w-full mb-2 p-2 border"
          required
        >
          <option value="">Select Vendor</option>
          {vendors.map((v) => (
            <option key={v._id} value={v._id}>{v.name}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="block w-full mb-2 p-2 border"
          min="0.01"
          step="0.01"
          required
        />
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="block w-full mb-2 p-2 border"
        >
          <option value="UPI">UPI</option>
          <option value="IMPS">IMPS</option>
          <option value="NEFT">NEFT</option>
        </select>
        <textarea
          placeholder="Note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="block w-full mb-4 p-2 border"
        />
        <button type="submit" disabled={loading} className="bg-green-500 text-white px-4 py-2 disabled:opacity-50">
          {loading ? 'Creating...' : 'Create Payout'}
        </button>
      </form>
    </div>
  );
}