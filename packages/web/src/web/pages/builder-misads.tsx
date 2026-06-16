import { useState } from 'react';
import { useLocation } from 'wouter';

export default function BuilderMisAdsPage() {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    appName: 'MisAds',
    appBundle: 'com.misads.app',
    primaryColor: '#2563EB',
    secondaryColor: '#10B981',
    appIcon: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleIconUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      // Read as base64 for now (in production, upload to storage)
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData((prev) => ({
          ...prev,
          appIcon: event.target?.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch('/api/builds/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buildName: 'MisAds',
          ...formData,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Build creation failed');
      }

      const result = await response.json();
      setSuccess(`Build created! ID: ${result.buildId}`);

      // Redirect to build detail after 2 seconds
      setTimeout(() => {
        setLocation(`/build/${result.buildId}`);
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <a href="/dashboard" className="text-blue-600 hover:underline text-sm font-semibold mb-2 block">
            ← Back to Dashboard
          </a>
          <h1 className="text-3xl font-bold text-gray-900">Build MisAds APK</h1>
          <p className="text-gray-600 text-sm mt-2">Customize your MisAds application</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* App Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">App Name</label>
              <input
                type="text"
                name="appName"
                value={formData.appName}
                onChange={handleInputChange}
                placeholder="My App"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-xs mt-1">How your app appears on the home screen</p>
            </div>

            {/* App Bundle */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">App Bundle ID</label>
              <input
                type="text"
                name="appBundle"
                value={formData.appBundle}
                onChange={handleInputChange}
                placeholder="com.mycompany.myapp"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-gray-500 text-xs mt-1">Unique identifier for your app (e.g., com.mycompany.myapp)</p>
            </div>

            {/* Colors Section */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Customize Colors</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Primary Color</label>
                  <div className="flex gap-4 items-center">
                    <input
                      type="color"
                      name="primaryColor"
                      value={formData.primaryColor}
                      onChange={handleInputChange}
                      className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.primaryColor}
                      onChange={handleInputChange}
                      name="primaryColor"
                      placeholder="#2563EB"
                      className="px-4 py-2 border border-gray-300 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Secondary Color</label>
                  <div className="flex gap-4 items-center">
                    <input
                      type="color"
                      name="secondaryColor"
                      value={formData.secondaryColor}
                      onChange={handleInputChange}
                      className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={formData.secondaryColor}
                      onChange={handleInputChange}
                      name="secondaryColor"
                      placeholder="#10B981"
                      className="px-4 py-2 border border-gray-300 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* App Icon */}
            <div className="border-t pt-6">
              <label className="block text-sm font-semibold text-gray-900 mb-2">App Icon</label>
              <div className="flex items-center gap-4">
                {formData.appIcon && (
                  <img
                    src={formData.appIcon}
                    alt="App icon preview"
                    className="w-20 h-20 rounded-lg border border-gray-200"
                  />
                )}
                <label className="cursor-pointer px-6 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 font-semibold rounded-lg transition">
                  Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleIconUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-gray-500 text-xs mt-2">PNG or JPG, recommended size: 512x512px</p>
            </div>

            {/* Messages */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg text-sm">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <div className="border-t pt-6 flex gap-4">
              <button
                type="button"
                onClick={() => setLocation('/dashboard')}
                className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-lg transition"
              >
                {loading ? 'Building APK...' : 'Build APK'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
