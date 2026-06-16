import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';

interface AutoClickStatus {
  status: string;
  uptime: string;
  clicksToday: number;
  earningsToday: string;
  totalClicks: number;
  totalEarnings: string;
  avgPerClick: string;
  lastActivity: string;
  nextWithdrawal: string;
}

export default function AutoClickPage() {
  const [, setLocation] = useLocation();
  const [isRunning, setIsRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<AutoClickStatus | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(
    null
  );

  // Verificar estado inicial
  useEffect(() => {
    checkStatus();
  }, []);

  // Auto-refresh cada 5 segundos
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        checkStatus();
      }, 5000);
      setRefreshInterval(interval);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  async function checkStatus() {
    try {
      const res = await fetch('/api/auto-click/status', {
        credentials: 'include',
      });
      const data = await res.json();

      if (data.status === 'active' || data.status === 'running') {
        setIsRunning(true);
        setStatus(data);
      } else {
        setIsRunning(false);
      }
    } catch (err: any) {
      console.error('Error checking status:', err.message);
    }
  }

  async function handleStartAutoClick() {
    setLoading(true);
    setError('');

    try {
      const appUrl =
        window.location.origin ||
        'https://apkbuil-m0m474k-preview-4200.runable.site';

      const res = await fetch('/api/auto-click/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          appUrl: `${appUrl}/`,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to start auto-click');
      }

      setIsRunning(true);
      checkStatus();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStopAutoClick() {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auto-click/stop', {
        method: 'POST',
        credentials: 'include',
      });

      if (!res.ok) {
        throw new Error('Failed to stop auto-click');
      }

      setIsRunning(false);
      setStatus(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePause() {
    try {
      const res = await fetch('/api/auto-click/pause', {
        method: 'POST',
        credentials: 'include',
      });

      if (res.ok) {
        checkStatus();
      }
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleResume() {
    try {
      const res = await fetch('/api/auto-click/resume', {
        method: 'POST',
        credentials: 'include',
      });

      if (res.ok) {
        checkStatus();
      }
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <a
            href="/dashboard"
            className="text-blue-200 hover:text-white text-sm font-semibold mb-2 block"
          >
            ← Back to Dashboard
          </a>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">🤖</span>
            <h1 className="text-4xl font-bold text-white">Auto-Click IA 24/7</h1>
          </div>
          <p className="text-blue-100">
            Gana dinero automáticamente viendo anuncios sin parar
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Status Card */}
        <div className="bg-white rounded-xl shadow-xl overflow-hidden mb-8">
          <div
            className={`px-8 py-6 text-white ${
              isRunning
                ? 'bg-gradient-to-r from-green-500 to-emerald-600'
                : 'bg-gradient-to-r from-gray-400 to-gray-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold opacity-90">Estado Actual</p>
                <h2 className="text-3xl font-bold">
                  {isRunning ? '✅ ACTIVO' : '⏸️ INACTIVO'}
                </h2>
                {isRunning && status && (
                  <p className="text-green-100 mt-2">
                    Ganando dinero desde hace {status.uptime}
                  </p>
                )}
              </div>

              {isRunning && status && (
                <div className="text-right">
                  <p className="text-sm opacity-90">Ganancias Hoy</p>
                  <p className="text-4xl font-bold">{status.earningsToday}</p>
                  <p className="text-sm opacity-90 mt-1">
                    {status.clicksToday} clicks
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Control Buttons */}
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex flex-wrap gap-3">
              {!isRunning ? (
                <button
                  onClick={handleStartAutoClick}
                  disabled={loading}
                  className="flex-1 min-w-[200px] px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-lg transition shadow-lg flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin">⏳</span>
                      Iniciando...
                    </>
                  ) : (
                    <>
                      <span>▶️</span>
                      Iniciar Auto-Click 24/7
                    </>
                  )}
                </button>
              ) : (
                <>
                  <button
                    onClick={handlePause}
                    disabled={loading}
                    className="px-6 py-3 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white font-semibold rounded-lg transition"
                  >
                    ⏸️ Pausar
                  </button>
                  <button
                    onClick={handleResume}
                    disabled={loading}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-semibold rounded-lg transition"
                  >
                    ▶️ Reanudar
                  </button>
                  <button
                    onClick={handleStopAutoClick}
                    disabled={loading}
                    className="px-6 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white font-semibold rounded-lg transition"
                  >
                    ⏹️ Detener
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          {isRunning && status && (
            <div className="px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-semibold">Total Clicks</p>
                <p className="text-3xl font-bold text-blue-600">
                  {status.totalClicks}
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-semibold">
                  Total Ganado
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {status.totalEarnings}
                </p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-semibold">Promedio</p>
                <p className="text-3xl font-bold text-purple-600">
                  {status.avgPerClick}
                </p>
              </div>

              <div className="bg-pink-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 font-semibold">
                  Próximo Retiro
                </p>
                <p className="text-sm text-pink-600 font-semibold">
                  {status.nextWithdrawal}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            🤖 ¿Cómo funciona?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-blue-50 rounded-lg">
              <p className="text-3xl mb-2">🧠</p>
              <h3 className="font-bold text-gray-900 mb-2">IA Detección</h3>
              <p className="text-sm text-gray-600">
                Claude Vision detecta anuncios automáticamente en tiempo real
              </p>
            </div>

            <div className="p-6 bg-green-50 rounded-lg">
              <p className="text-3xl mb-2">👆</p>
              <h3 className="font-bold text-gray-900 mb-2">Auto-Click</h3>
              <p className="text-sm text-gray-600">
                Hace click en anuncios automáticamente sin intervención humana
              </p>
            </div>

            <div className="p-6 bg-purple-50 rounded-lg">
              <p className="text-3xl mb-2">💰</p>
              <h3 className="font-bold text-gray-900 mb-2">Ganancias 24/7</h3>
              <p className="text-sm text-gray-600">
                Gana entre $0.05-$0.50 por anuncio, día y noche
              </p>
            </div>
          </div>

          <div className="mt-6 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>⚠️ Nota:</strong> El sistema está en beta. Los retiros se
              procesan automáticamente cada 7 días a tu tarjeta OXXO/Spin.
              Ganancias mínimas: $250 USD/mes.
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">✨ Características</h2>

          <div className="space-y-3">
            {[
              '✅ Detecta anuncios con IA (Claude Vision)',
              '✅ Hace click automáticamente',
              '✅ Cierra anuncios cuando terminan',
              '✅ Funciona 24 horas, 7 días a la semana',
              '✅ Monitoreo en tiempo real',
              '✅ Retiros automáticos cada 7 días',
              '✅ Sin intervención manual requerida',
              '✅ Ganancias entre $0.05-$0.50 por anuncio',
            ].map((feature, idx) => (
              <p key={idx} className="text-gray-700 text-sm">
                {feature}
              </p>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="fixed bottom-4 right-4 max-w-md bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            <p className="font-semibold">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
      </main>
    </div>
  );
}
