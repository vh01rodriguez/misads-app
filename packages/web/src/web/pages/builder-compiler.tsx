import { useState } from "react";
import { useLocation } from "wouter";

interface BuildFormData {
  appName: string;
  appBundle: string;
  version: string;
  primaryColor: string;
  secondaryColor: string;
  wortiseBannerId: string;
  wortiseInterstitialId: string;
  wortiseRewardedId: string;
}

interface BuildResponse {
  message: string;
  buildId: number;
  status: string;
  estimatedTime: string;
}

export default function BuilderCompilerPage() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [buildId, setBuildId] = useState<number | null>(null);
  const [buildStatus, setBuildStatus] = useState<string>("");
  const [error, setError] = useState<string>("");

  const [formData, setFormData] = useState<BuildFormData>({
    appName: "MisAds",
    appBundle: "com.misads.app",
    version: "1.0.0",
    primaryColor: "#2563EB",
    secondaryColor: "#10B981",
    wortiseBannerId: "",
    wortiseInterstitialId: "",
    wortiseRewardedId: "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Validar formulario
      if (!formData.appName.trim()) {
        throw new Error("El nombre de la app es requerido");
      }
      if (!formData.appBundle.trim()) {
        throw new Error("El package ID es requerido");
      }
      if (!formData.wortiseBannerId.trim()) {
        throw new Error("El ID de anuncios Banner de Wortise es requerido");
      }
      if (!formData.wortiseInterstitialId.trim()) {
        throw new Error("El ID de anuncios Interstitial de Wortise es requerido");
      }
      if (!formData.wortiseRewardedId.trim()) {
        throw new Error("El ID de anuncios Rewarded de Wortise es requerido");
      }

      console.log("📱 Compilando APK con configuración:", formData);

      // Enviar solicitud de compilación
      const response = await fetch("/api/compiler/build", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error compilando APK");
      }

      const data: BuildResponse = await response.json();

      console.log("✅ Build iniciado:", data.buildId);
      setBuildId(data.buildId);
      setBuildStatus("building");

      // Esperar a que se complete
      await waitForBuild(data.buildId);
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const waitForBuild = async (id: number) => {
    let attempts = 0;
    const maxAttempts = 60; // 5 minutos máximo

    while (attempts < maxAttempts) {
      try {
        const response = await fetch(`/api/compiler/build/${id}`);

        if (!response.ok) {
          throw new Error("Error verificando status");
        }

        const { build } = await response.json();

        if (build.status === "success") {
          setBuildStatus("success");
          setIsLoading(false);
          console.log("✅ APK compilado exitosamente!");
          return;
        }

        if (build.status === "failed") {
          throw new Error(build.errorMessage || "Build falló");
        }

        // Aún compilando
        setBuildStatus(`building (${attempts}s)`);
        await new Promise((resolve) => setTimeout(resolve, 1000));
        attempts++;
      } catch (err: any) {
        setError(err.message);
        setIsLoading(false);
        return;
      }
    }

    setError("Timeout esperando compilación");
    setIsLoading(false);
  };

  const handleDownload = async () => {
    if (!buildId) return;

    try {
      const response = await fetch(`/api/compiler/download/${buildId}`);

      if (!response.ok) {
        throw new Error("Error descargando APK");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${formData.appName.replace(/\s+/g, "-")}.apk`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log("📥 APK descargado");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-2xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => setLocation("/")}
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4"
          >
            <span>←</span> Volver
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Compilador de APK
          </h1>
          <p className="text-gray-600">
            Crea tu propia app de MisAds personalizada
          </p>
        </div>

        {/* Success State */}
        {buildStatus === "success" && buildId && (
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                ¡APK Compilado Exitosamente!
              </h2>
              <p className="text-gray-600 mb-6">
                Tu aplicación personalizada está lista para descargar e
                instalar
              </p>

              <button
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                <span>📥</span> Descargar APK
              </button>

              <button
                onClick={() => {
                  setBuildId(null);
                  setBuildStatus("");
                  setFormData({
                    appName: "MisAds",
                    appBundle: "com.misads.app",
                    version: "1.0.0",
                    primaryColor: "#2563EB",
                    secondaryColor: "#10B981",
                    wortiseBannerId: "",
                    wortiseInterstitialId: "",
                    wortiseRewardedId: "",
                  });
                }}
                className="mt-4 inline-flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg font-semibold hover:bg-gray-700 transition"
              >
                <span>➕</span> Compilar otra APK
              </button>
            </div>
          </div>
        )}

        {/* Building State */}
        {buildStatus.includes("building") && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="animate-spin">
                <span className="text-3xl">⚙️</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">Compilando...</p>
                <p className="text-sm text-gray-600">
                  Esto puede tomar 30-60 segundos
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-800 font-semibold mb-2">❌ Error:</p>
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => setError("")}
              className="mt-3 text-red-600 hover:text-red-800 font-semibold"
            >
              Descartar
            </button>
          </div>
        )}

        {/* Build Form */}
        {!buildId && (
          <form
            onSubmit={handleBuild}
            className="bg-white rounded-xl shadow-lg p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nombre de App */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Nombre de la App
                </label>
                <input
                  type="text"
                  name="appName"
                  value={formData.appName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: MisAds, Gana Dinero"
                />
              </div>

              {/* Package ID */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Package ID
                </label>
                <input
                  type="text"
                  name="appBundle"
                  value={formData.appBundle}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ej: com.misads.app"
                />
              </div>

              {/* Versión */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Versión
                </label>
                <input
                  type="text"
                  name="version"
                  value={formData.version}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1.0.0"
                />
              </div>

              {/* Color Primario */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Color Primario
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    name="primaryColor"
                    value={formData.primaryColor}
                    onChange={handleInputChange}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.primaryColor}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                    name="primaryColor"
                  />
                </div>
              </div>

              {/* Color Secundario */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Color Secundario
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    name="secondaryColor"
                    value={formData.secondaryColor}
                    onChange={handleInputChange}
                    className="w-12 h-10 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.secondaryColor}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm"
                    name="secondaryColor"
                  />
                </div>
              </div>
            </div>

            {/* Wortise IDs Section */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Configuración de Anuncios (Wortise)
              </h3>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-amber-800">
                  <strong>ℹ️ Nota:</strong> Obtén tus IDs de Wortise desde{" "}
                  <a
                    href="https://wortise.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold hover:text-amber-900"
                  >
                    wortise.com/dashboard
                  </a>
                </p>
              </div>

              <div className="space-y-4">
                {/* Banner Ad ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Banner Ad Unit ID
                  </label>
                  <input
                    type="text"
                    name="wortiseBannerId"
                    value={formData.wortiseBannerId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: banner_12345"
                    required
                  />
                </div>

                {/* Interstitial Ad ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Interstitial Ad Unit ID
                  </label>
                  <input
                    type="text"
                    name="wortiseInterstitialId"
                    value={formData.wortiseInterstitialId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: interstitial_12345"
                    required
                  />
                </div>

                {/* Rewarded Ad ID */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Rewarded Ad Unit ID
                  </label>
                  <input
                    type="text"
                    name="wortiseRewardedId"
                    value={formData.wortiseRewardedId}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ej: rewarded_12345"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Compilando..." : "🚀 Compilar APK"}
            </button>
          </form>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-gray-900 mb-3">
            ℹ️ ¿Cómo funciona?
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>
              ✅ Llena el formulario con tus datos y IDs de Wortise
            </li>
            <li>
              ✅ Click en "Compilar APK" para generar tu APK personalizado
            </li>
            <li>
              ✅ Espera 30-60 segundos mientras se compila
            </li>
            <li>
              ✅ Descarga el APK cuando esté listo
            </li>
            <li>
              ✅ Instala en tu teléfono Android y ¡comienza a ganar!
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
