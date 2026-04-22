'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';

interface Payout {
  _id: string;
  amount: number;
  mode: string;
  note?: string;
  status: string;
  decision_reason?: string;
  vendor_id: { name: string };
  user: { username: string };
  createdAt: string;
  audit_logs: Array<{
    action: string;
    performed_by: { username: string };
    timestamp: string;
  }>;
}

export default function PayoutDetail() {
  const { id } = useParams();
  const [payout, setPayout] = useState<Payout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    fetchPayout();
  }, [id]);

  const fetchPayout = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`http://localhost:5000/payouts/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPayout(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch payout');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;
  if (!payout) return <div className="p-6">Payout not found</div>;

  return (
    <div className="p-6">
      <button onClick={() => router.back()} className="mb-4 bg-gray-500 text-white px-4 py-2">Back</button>
      <h1 className="text-2xl mb-4">Payout Details</h1>
      <div className="mb-6 p-4 border">
        <p><strong>Vendor:</strong> {payout.vendor_id.name}</p>
        <p><strong>Amount:</strong> {payout.amount}</p>
        <p><strong>Mode:</strong> {payout.mode}</p>
        <p><strong>Note:</strong> {payout.note || 'N/A'}</p>
        <p><strong>Status:</strong> {payout.status}</p>
        {payout.decision_reason && <p><strong>Decision Reason:</strong> {payout.decision_reason}</p>}
        <p><strong>Created By:</strong> {payout.user.username}</p>
        <p><strong>Created At:</strong> {new Date(payout.createdAt).toLocaleString()}</p>
      </div>
      <h2 className="text-xl mb-2">Audit Trail</h2>
      <ul className="border">
        {payout.audit_logs.map((log, index) => (
          <li key={index} className="p-2 border-b">
            <p><strong>Action:</strong> {log.action}</p>
            <p><strong>Performed By:</strong> {log.performed_by.username}</p>
            <p><strong>Timestamp:</strong> {new Date(log.timestamp).toLocaleString()}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}