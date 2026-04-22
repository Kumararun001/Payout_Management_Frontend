'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import axios from 'axios';

interface Vendor {
  _id: string;
  name: string;
  upi_id?: string;
  bank_account?: string;
  ifsc?: string;
  is_active: boolean;
}

export default function Vendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/vendors');
      setVendors(res.data);
    } catch (err: any) {
      setError('Failed to fetch vendors');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Vendors</h1>
      <Link href="/vendors/add" className="bg-blue-500 text-white px-4 py-2 mb-4 inline-block">Add Vendor</Link>
      <ul>
        {vendors.map((vendor) => (
          <li key={vendor._id} className="mb-2 p-4 border">
            <h2 className="text-xl">{vendor.name}</h2>
            <p>UPI: {vendor.upi_id || 'N/A'}</p>
            <p>Bank: {vendor.bank_account || 'N/A'}</p>
            <p>IFSC: {vendor.ifsc || 'N/A'}</p>
            <p>Active: {vendor.is_active ? 'Yes' : 'No'}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}