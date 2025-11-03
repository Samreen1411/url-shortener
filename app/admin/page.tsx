'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';

interface Link {
  id: number;
  alias: string | null;
  slug: string;
  targetUrl: string;
  clicksTotal: number;
  createdAt: string;
  lastHitAt: string | null;
}

interface Stat {
  date: string;
  count: number;
}

export default function AdminDashboard() {
  const [links, setLinks] = useState<Link[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchLinks() {
    setLoading(true);
    const res = await fetch('/api/admin/links');
    const data = await res.json();
    setLinks(data);
    setLoading(false);
  }

  async function fetchStats() {
    const res = await fetch('/api/stats');
    const data = await res.json();
    setStats(data);
  }

  useEffect(() => {
    fetchLinks();
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-blue-700">📊 Dashboard</h1>
          <button
            onClick={fetchLinks}
            className="bg-blue-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>

        {/* Stats Summary */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-3">Last 7 Days Clicks</h2>
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 h-64">
            {stats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-600 text-center mt-8">
                No recent click data.
              </p>
            )}
          </div>
        </div>

        {/* Links Table */}
        <h2 className="text-xl font-semibold mb-3">All Short Links</h2>

        {loading ? (
          <p className="text-gray-700 text-center mt-4">Loading...</p>
        ) : links.length === 0 ? (
          <p className="text-gray-700 text-center mt-4">No links created yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-100 text-gray-800">
                <tr>
                  <th className="border-b p-3 text-left">Slug / Alias</th>
                  <th className="border-b p-3 text-left">Target URL</th>
                  <th className="border-b p-3 text-center">Clicks</th>
                  <th className="border-b p-3 text-center">Created</th>
                  <th className="border-b p-3 text-center">Last Hit</th>
                </tr>
              </thead>
              <tbody>
                {links.map((link, idx) => (
                  <tr
                    key={link.id}
                    className={`${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    } hover:bg-blue-50 transition`}
                  >
                    <td className="border-b p-3 font-medium text-blue-700">
                      {link.alias ?? link.slug}
                    </td>
                    <td className="border-b p-3 text-blue-600 break-all">
                      <a href={link.targetUrl} target="_blank">
                        {link.targetUrl}
                      </a>
                    </td>
                    <td className="border-b p-3 text-center font-semibold">
                      {link.clicksTotal}
                    </td>
                    <td className="border-b p-3 text-center">
                      {new Date(link.createdAt).toLocaleString()}
                    </td>
                    <td className="border-b p-3 text-center">
                      {link.lastHitAt
                        ? new Date(link.lastHitAt).toLocaleString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-center text-gray-700 mt-6">
        <a
          href="/"
          className="text-blue-700 font-semibold hover:underline"
        >
          ← Back to Create Short Link
        </a>
      </p>
    </div>
  );
}

