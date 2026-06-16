import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useRoute } from 'wouter';

interface Build {
  id: number;
  appName: string;
  appBundle: string;
  buildName: string;
  status: string;
  buildUrl?: string;
  buildLog?: string;
  errorMessage?: string;
  createdAt: string;
  downloadCount: number;
  primaryColor: string;
  secondaryColor: string;
}

interface Log {
  id: number;
  level: string;
  message: string;
  timestamp: string;
}

export default function BuildDetailPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/build/:buildId');
  const buildId = params?.buildId;

  const [build, setBuild] = useState<Build | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (buildId) {
      fetchBuildDetails();
      // Poll for updates every 3 seconds
      const interval = setInterval(fetchBuildDetails, 3000);
      return () => clearInterval(interval);
    }
  }, [buildId]);

  async function fetchBuildDetails() {
    try {
      const response = await fetch(`/api/builds/${buildId}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          setLocation('/');
          return;
        }
        throw new Error('Failed to fetch build details');
      }

      const data = await response.json();
      setBuild(data.build);
      setLogs(data.logs || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDownload() {
    if (build?.buildUrl) {
      // Count download
      await fetch(`/api/builds/${build.id}/download`, {
        method: 'POST',
        credentials: 'include',
      });
      // Open download link
      window.open(build.buildUrl, '_blank');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => setLocation('/dashboard')} className="text-blue-600 hover:underline">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!build) {
    return <div className="flex items-center justify-center min-h-screen">Build not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <a href="/dashboard" className="text-blue-600 hover:underline text-sm font-semibold mb-2 block">
            ← Back to Dashboard
          </a>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{build.appName}</h1>
              <p className="text-gray-600 text-sm mt-1">Build ID: {build.id}</p>
            </div>
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                build.status === 'success'
                  ? 'bg-green-100 text-green-800'
                  : build.status === 'failed'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              {build.status.toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Build Info */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Build Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600 text-sm">App Name</p>
              <p className="text-gray-900 font-semibold">{build.appName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Bundle ID</p>
              <p className="text-gray-900 font-semibold break-all">{build.appBundle}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Build Type</p>
              <p className="text-gray-900 font-semibold">{build.buildName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Created</p>
              <p className="text-gray-900 font-semibold">
                {new Date(build.createdAt).toLocaleDateString()} at{' '}
                {new Date(build.createdAt).toLocaleTimeString()}
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Downloads</p>
              <p className="text-gray-900 font-semibold">{build.downloadCount}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Primary Color</p>
              <div className="flex items-center gap-2">
                <div
                  className="w-6 h-6 rounded border border-gray-300"
                  style={{ backgroundColor: build.primaryColor }}
                ></div>
                <p className="text-gray-900 font-semibold">{build.primaryColor}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Download Section */}
        {build.status === 'success' && build.buildUrl && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Your APK is Ready!</h3>
            <button
              onClick={handleDownload}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
            >
              ⬇ Download APK
            </button>
          </div>
        )}

        {/* Error Message */}
        {build.status === 'failed' && build.errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Build Failed</h3>
            <p className="text-red-700">{build.errorMessage}</p>
          </div>
        )}

        {/* Build Logs */}
        <div className="bg-white rounded-lg shadow p-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Build Logs</h2>
          <div className="bg-gray-900 text-gray-100 rounded-lg p-4 font-mono text-sm overflow-x-auto max-h-80 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gray-500">No logs yet. Build is being processed...</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="mb-2">
                  <span className={log.level === 'error' ? 'text-red-400' : log.level === 'warn' ? 'text-yellow-400' : 'text-green-400'}>
                    [{log.level.toUpperCase()}]
                  </span>{' '}
                  <span className="text-gray-400">{new Date(log.timestamp).toLocaleTimeString()}:</span> {log.message}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
