'use client';

import { useState } from 'react';

export default function Home() {
  const [targetUrl, setTargetUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setShortUrl('');
    setLoading(true);

    try {
      const res = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUrl, alias: alias || undefined }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setShortUrl(data.shortUrl);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-gray-900 p-6">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8 border border-gray-200">
        <h1 className="text-4xl font-bold text-center mb-6 text-blue-700">
          🔗 URL Shortener
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Target URL */}
          <div>
            <label className="block text-sm font-semibold mb-1">Target URL</label>
            <input
              type="url"
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full border border-gray-400 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
            />
          </div>

          {/* Alias */}
          <div>
            <label className="block text-sm font-semibold mb-1">
              Custom Alias <span className="text-gray-500 text-xs">(optional)</span>
            </label>
            <input
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="my-custom-alias"
              className="w-full border border-gray-400 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-md hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create Short Link'}
          </button>
        </form>

        {/* Feedback */}
        {error && (
          <p className="text-red-600 text-center font-medium mt-4">{error}</p>
        )}

        {shortUrl && (
          <div className="mt-6 text-center">
            <p className="text-lg font-medium mb-1 text-green-600">
              ✅ Short link created successfully!
            </p>
            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 font-semibold hover:underline break-all"
            >
              {shortUrl}
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="mt-6 text-gray-800 text-sm">
        View analytics in{' '}
        <a
          href="/admin"
          className="text-blue-700 font-semibold hover:underline"
        >
          Dashboard
        </a>
        .
      </p>
    </div>
  );
}

