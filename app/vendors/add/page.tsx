'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function AddVendor() {
  const [name, setName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await axios.post('http://localhost:5000/vendors', {
        name,
        upi_id: upiId,
        bank_account: bankAccount,
        ifsc,
        is_active: isActive,
      });
      router.push('/vendors');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to add vendor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h1 className="text-2xl mb-4">Add Vendor</h1>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="block w-full mb-2 p-2 border"
          required
        />
        <input
          type="text"
          placeholder="UPI ID"
          value={upiId}
          onChange={(e) => setUpiId(e.target.value)}
          className="block w-full mb-2 p-2 border"
        />
        <input
          type="text"
          placeholder="Bank Account"
          value={bankAccount}
          onChange={(e) => setBankAccount(e.target.value)}
          className="block w-full mb-2 p-2 border"
        />
        <input
          type="text"
          placeholder="IFSC"
          value={ifsc}
          onChange={(e) => setIfsc(e.target.value)}
          className="block w-full mb-2 p-2 border"
        />
        <label className="block mb-4">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
          />
          Active
        </label>
        <button type="submit" disabled={loading} className="bg-green-500 text-white px-4 py-2 disabled:opacity-50">
          {loading ? 'Adding...' : 'Add Vendor'}
        </button>
      </form>
    </div>
  );
}