import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';

export default function IndexPage() {
  const [, setLocation] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    // Check if user is logged in
    fetch('/api/auth/me', { credentials: 'include' })
      .then((res) => {
        if (res.ok) {
          setIsAuthenticated(true);
          setLocation('/dashboard');
        } else {
          setIsAuthenticated(false);
        }
      })
      .catch(() => setIsAuthenticated(false));
  }, [setLocation]);

  if (isAuthenticated === null) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (isAuthenticated) {
    return <div className="flex items-center justify-center min-h-screen">Redirecting...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">APK Builder Pro</h1>
          <button
            onClick={() => setLocation('/')}
            className="text-gray-600 hover:text-gray-900 font-semibold"
          >
            Home
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8 text-center">
        <h2 className="text-5xl font-bold text-gray-900 mb-6">
          Build Custom APKs <span className="text-blue-600">Instantly</span>
        </h2>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          Create personalized Android apps with custom colors, names, and icons. Perfect for MisAds and other projects.
        </p>

        <div className="flex gap-4 justify-center mb-16 flex-wrap">
          <button
            onClick={() => setLocation('/descargar-misads')}
            className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition"
          >
            ⬇️ Descargar MisAds
          </button>
          <button
            onClick={() => setLocation('/auth')}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
          >
            Sign In
          </button>
          <button
            onClick={() => setLocation('/auth')}
            className="px-8 py-3 border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold rounded-lg transition"
          >
            Sign Up
          </button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Customize Colors</h3>
            <p className="text-gray-600">
              Choose primary and secondary colors that match your brand identity
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Custom Names</h3>
            <p className="text-gray-600">
              Give your app a unique name that appears on the home screen
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Instant Builds</h3>
            <p className="text-gray-600">
              Get your APK within minutes, ready to download and install
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2026 APK Builder Pro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
