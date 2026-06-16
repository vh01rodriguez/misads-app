import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';

interface Build {
  id: number;
  buildName: string;
  appName: string;
  status: string;
  createdAt: string;
  buildUrl?: string;
  downloadCount: number;
}

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [builds, setBuilds] = useState<Build[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserAndBuilds();
  }, []);

  async function fetchUserAndBuilds() {
    try {
      // Get current user
      const userRes = await fetch('/api/auth/me', { credentials: 'include' });
      if (!userRes.ok) throw new Error('Not authenticated');
      const userData = await userRes.json();
      setUser(userData.user);

      // Get user's builds
      const buildsRes = await fetch('/api/builds/list', { credentials: 'include' });
      if (buildsRes.ok) {
        const buildsData = await buildsRes.json();
        setBuilds(buildsData.builds || []);
      }
    } catch (err: any) {
      setError(err.message);
      // Redirect to login if not authenticated
      setTimeout(() => setLocation('/'), 2000);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/');
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => setLocation('/')} className="text-blue-600 hover:underline">
            Return to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">APK Builder</h1>
            <p className="text-gray-600 text-sm mt-1">Welcome, {user?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            {user?.role === 'admin' && (
              <a
                href="/admin"
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-semibold transition"
              >
                Admin Panel
              </a>
            )}
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm font-semibold transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Quick Actions */}
        <section className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <a
              href="/auto-click"
              className="p-6 bg-gradient-to-br from-red-50 to-pink-100 border border-red-200 rounded-lg hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="font-bold text-gray-900 mb-2">🤖 Auto-Click IA</h3>
              <p className="text-sm text-gray-600 mb-4">Gana 24/7 automáticamente</p>
              <span className="text-red-600 font-semibold text-sm">→ Activar</span>
            </a>

            <a
              href="/descargar-misads"
              className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="font-bold text-gray-900 mb-2">📥 Download MisAds</h3>
              <p className="text-sm text-gray-600 mb-4">Get the app now (ready to use)</p>
              <span className="text-purple-600 font-semibold text-sm">→ Download</span>
            </a>

            <a
              href="/builder/misads"
              className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="font-bold text-gray-900 mb-2">Build MisAds APK</h3>
              <p className="text-sm text-gray-600 mb-4">Customize and build your MisAds app</p>
              <span className="text-blue-600 font-semibold text-sm">→ Start Building</span>
            </a>

            <a
              href="/builder/compiler"
              className="p-6 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg hover:shadow-lg transition cursor-pointer"
            >
              <h3 className="font-bold text-gray-900 mb-2">Build Custom App</h3>
              <p className="text-sm text-gray-600 mb-4">Create a custom APK from scratch</p>
              <span className="text-green-600 font-semibold text-sm">→ Start Building</span>
            </a>
          </div>
        </section>

        {/* Recent Builds */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Builds</h2>
          {builds.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-600 mb-4">No builds yet. Start creating one!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">App Name</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Type</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Status</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Downloads</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Created</th>
                    <th className="text-left px-4 py-3 font-semibold text-gray-900">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {builds.map((build) => (
                    <tr key={build.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900">{build.appName}</td>
                      <td className="px-4 py-3 text-gray-600">{build.buildName}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            build.status === 'success'
                              ? 'bg-green-100 text-green-800'
                              : build.status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {build.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{build.downloadCount || 0}</td>
                      <td className="px-4 py-3 text-gray-600 text-sm">
                        {new Date(build.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <a
                          href={`/build/${build.id}`}
                          className="text-blue-600 hover:underline text-sm font-semibold"
                        >
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
