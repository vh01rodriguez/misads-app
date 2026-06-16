import { useState } from 'react';
import { useLocation } from 'wouter';

export default function DownloadMisAdsPage() {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

  async function handleQuickDownload() {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Descargar APK directamente
      const response = await fetch('/api/compiler/download-misads', {
        method: 'GET',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      // Crear blob y descargar
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MisAds.apk';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setSuccess('APK downloaded! Check your Downloads folder.');
      setTimeout(() => setSuccess(''), 5000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <a href="/dashboard" className="text-blue-600 hover:underline text-sm font-semibold mb-2 block">
            ← Back to Dashboard
          </a>
          <h1 className="text-4xl font-bold text-gray-900">MisAds APK</h1>
          <p className="text-gray-600 text-sm mt-2">Download and install to start earning</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-green-600 px-8 py-12 text-white text-center">
            <div className="inline-block bg-white bg-opacity-20 rounded-full p-4 mb-6">
              <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold mb-2">Ready to Download</h2>
            <p className="text-blue-100 text-lg">Get MisAds on your Android device</p>
          </div>

          <div className="px-8 py-12">
            {/* Features */}
            <div className="mb-10">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">What You'll Get:</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { icon: '👁️', title: 'Watch Ads', desc: 'View quality advertisements' },
                  { icon: '💰', title: 'Earn Money', desc: 'Get paid per ad click' },
                  { icon: '📊', title: 'Track Stats', desc: 'Daily, weekly, monthly earnings' },
                  { icon: '💳', title: 'Withdraw Weekly', desc: 'Cash out every 7 days' },
                ].map((feature, idx) => (
                  <div key={idx} className="flex gap-3 p-4 bg-gray-50 rounded-lg">
                    <span className="text-3xl">{feature.icon}</span>
                    <div>
                      <p className="font-semibold text-gray-900">{feature.title}</p>
                      <p className="text-sm text-gray-600">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div className="mb-10 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">✓</span>
                  Android 5.0 or higher
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">✓</span>
                  Minimum 50MB free space
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">✓</span>
                  Internet connection
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600 font-bold">✓</span>
                  Google Play Services (optional)
                </li>
              </ul>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                ❌ {error}
              </div>
            )}

            {success && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg text-sm">
                ✅ {success}
              </div>
            )}

            {/* Download Button */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleQuickDownload}
                disabled={loading}
                className="flex-1 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-lg transition text-lg shadow-lg flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Downloading...
                  </>
                ) : (
                  <>
                    <span>📥</span>
                    Download APK
                  </>
                )}
              </button>
              <button
                onClick={() => setLocation('/dashboard')}
                className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Back
              </button>
            </div>

            {/* Installation Steps */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">How to Install</h3>
              <ol className="space-y-3 text-sm text-gray-700">
                <li className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full font-bold text-xs">1</span>
                  <span><strong>Download</strong> the APK file above</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full font-bold text-xs">2</span>
                  <span>Open your <strong>Downloads</strong> folder on your phone</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full font-bold text-xs">3</span>
                  <span>Tap <strong>MisAds.apk</strong> to install</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full font-bold text-xs">4</span>
                  <span>Allow installation from <strong>Unknown Sources</strong> if prompted</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-blue-600 text-white rounded-full font-bold text-xs">5</span>
                  <span>Launch the app and <strong>Register</strong> your account</span>
                </li>
              </ol>
            </div>

            {/* File Info */}
            <div className="border-t pt-6 text-center text-sm text-gray-600">
              <p>APK File: <strong>MisAds.apk</strong></p>
              <p>Size: <strong>~25MB</strong></p>
              <p>Version: <strong>1.0.0</strong></p>
              <p className="mt-3 text-xs">For Android 5.0 and higher</p>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">Need help?</p>
          <a href="#" className="text-blue-600 hover:underline font-semibold">
            Check FAQ or contact support
          </a>
        </div>
      </main>
    </div>
  );
}
