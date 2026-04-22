'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import Link from 'next/link';

interface Payout {
  _id: string;
  amount: number;
  mode: string;
  status: string;
  vendor_id: { name: string };
  createdAt: string;
}

interface DecodedToken {
  role: string;
}

export default function Dashboard() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [vendorFilter, setVendorFilter] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    const decoded: DecodedToken = jwtDecode(token);
    setRole(decoded.role);
    fetchPayouts(token);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchPayouts(token);
    }
  }, [statusFilter, vendorFilter, page]);

  const fetchPayouts = async (token: string) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (vendorFilter) params.append('vendor', vendorFilter);
      params.append('page', page.toString());
      params.append('limit', '10');
      const res = await axios.get(`http://localhost:5000/payouts?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPayouts(res.data.payouts);
      setTotal(res.data.total);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch payouts');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: string, reason?: string) => {
    const token = localStorage.getItem('token');
    try {
      if (action === 'submit') {
        await axios.post(`http://localhost:5000/payouts/${id}/submit`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else if (action === 'approve') {
        await axios.post(`http://localhost:5000/payouts/${id}/approve`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else if (action === 'reject') {
        await axios.post(`http://localhost:5000/payouts/${id}/reject`, { reason }, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      fetchPayouts(token!);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      Draft: 'bg-gray-200 text-gray-800',
      Submitted: 'bg-yellow-200 text-yellow-800',
      Approved: 'bg-green-200 text-green-800',
      Rejected: 'bg-red-200 text-red-800',
    };
    return badges[status as keyof typeof badges] || 'bg-gray-200 text-gray-800';
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Dashboard</h1>
      <div className="mb-4 flex gap-4">
        <Link href="/payouts/create" className="bg-green-500 text-white px-4 py-2">Create Payout</Link>
        <Link href="/vendors" className="bg-blue-500 text-white px-4 py-2">Manage Vendors</Link>
      </div>
      <div className="mb-4 flex gap-4">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="p-2 border">
          <option value="">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Submitted">Submitted</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <input
          type="text"
          placeholder="Filter by vendor"
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
          className="p-2 border"
        />
      </div>
      <ul>
        {payouts.map((p) => (
          <li key={p._id} className="mb-2 p-4 border flex justify-between items-center">
            <div>
              <p>Vendor: {p.vendor_id.name}</p>
              <p>Amount: {p.amount}</p>
              <p>Mode: {p.mode}</p>
              <p>Status: <span className={`px-2 py-1 rounded text-sm ${getStatusBadge(p.status)}`}>{p.status}</span></p>
              <p>Created: {new Date(p.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <Link href={`/payouts/${p._id}`} className="bg-gray-500 text-white px-2 py-1">View</Link>
              {role === 'OPS' && p.status === 'Draft' && (
                <button onClick={() => handleAction(p._id, 'submit')} className="bg-yellow-500 text-white px-2 py-1">Submit</button>
              )}
              {role === 'FINANCE' && p.status === 'Submitted' && (
                <>
                  <button onClick={() => handleAction(p._id, 'approve')} className="bg-green-500 text-white px-2 py-1">Approve</button>
                  <button onClick={() => {
                    const reason = prompt('Reason for rejection:');
                    if (reason) handleAction(p._id, 'reject', reason);
                  }} className="bg-red-500 text-white px-2 py-1">Reject</button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="bg-gray-500 text-white px-4 py-2 disabled:opacity-50"
        >
          Previous
        </button>
        <span>Page {page} of {Math.ceil(total / 10)}</span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={page * 10 >= total}
          className="bg-gray-500 text-white px-4 py-2 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}