"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { RefreshCw, CheckCircle, Smartphone, Loader2 } from "lucide-react";
import Modal from "../../../components/ui/Modal";

const POLLING_INTERVAL = 3000;
const MAX_LOGS = 5;
const FETCH_TIMEOUT = 10000;
const API_BASE_URL = process.env.NEXT_PUBLIC_WA_API_URL;

type ConnectionStatus = "disconnected" | "connected" | "loading";

interface ApiResponse {
  connected?: boolean;
  message?: string;
  success?: boolean;
  qr?: string;
}

export default function WhatsAppSettingsPage() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("loading");
  const [lastCheck, setLastCheck] = useState<Date>(new Date());
  const [logs, setLogs] = useState<string[]>([]);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Helper: Add log with size limit
  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] ${msg}`,
      ...prev.slice(0, MAX_LOGS - 1),
    ]);
  }, []);

  // Helper: Validate base64 QR code
  const isValidBase64 = (str: string): boolean => {
    try {
      return str.startsWith("data:image/") && str.length > 100;
    } catch {
      return false;
    }
  };

  // Helper: Fetch with timeout
  const fetchWithTimeout = async (
    url: string,
    options: RequestInit = {},
    timeout: number = FETCH_TIMEOUT,
  ): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  };

  const handleConnectedResponse = useCallback(() => {
    setQrCode(null);
    setStatus("connected");
    setLogs([]);
  }, []);

  const handleQrCodeResponse = useCallback(
    (qr: string) => {
      if (isValidBase64(qr)) {
        setQrCode(qr);
        setStatus("disconnected");
        setLogs([]);
      } else {
        addLog("QR code tidak valid dari server");
      }
    },
    [addLog],
  );

  const handleLoadingResponse = useCallback(
    (message?: string) => {
      setStatus("loading");
      if (message === "QR not ready yet") {
        addLog("Menunggu generate QR dari Server...");
      } else if (message) {
        addLog(`API Response: ${message}`);
      }
    },
    [addLog],
  );

  const handleConnectionError = useCallback(
    (error: unknown) => {
      console.error("Gagal connect:", error);
      setStatus("loading");

      if (error instanceof Error) {
        if (error.name === "AbortError") {
          addLog("Request timeout (10s)");
        } else {
          addLog(error.message || "Network/CORS Error");
        }
      } else {
        addLog("Unknown error occurred");
      }
    },
    [addLog],
  );

  const checkConnection = useCallback(async () => {
    try {
      // Use internal Next.js API route
      const res = await fetchWithTimeout("/api/whatsapp/qr");

      if (!res.ok) {
        throw new Error(`HTTP Error: ${res.status}`);
      }

      const data: ApiResponse = await res.json();
      setLastCheck(new Date());

      // Early returns to reduce nesting
      if (data.connected === true || data.message === "Already connected") {
        handleConnectedResponse();
        return;
      }

      if (data.success && data.qr) {
        handleQrCodeResponse(data.qr);
        return;
      }

      handleLoadingResponse(data.message);
    } catch (error: unknown) {
      handleConnectionError(error);
    }
  }, [
    handleConnectedResponse,
    handleQrCodeResponse,
    handleLoadingResponse,
    handleConnectionError,
  ]);

  // Logout handler
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      // Use internal Next.js API route
      await fetchWithTimeout("/api/whatsapp/logout", {
        method: "POST",
      });

      setQrCode(null);
      setStatus("loading");
      addLog("Logout berhasil. Meminta QR baru...");
      toast.success("Berhasil logout dari WhatsApp");
      setIsLogoutModalOpen(false);

      setTimeout(() => checkConnection(), 500);
    } catch (error: unknown) {
      console.error(error);
      toast.error("Gagal logout. Cek koneksi backend.");
      if (error instanceof Error) {
        addLog(`Logout error: ${error.message}`);
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  // Polling with cleanup
  useEffect(() => {
    checkConnection();

    const interval = setInterval(() => {
      checkConnection();
    }, POLLING_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [checkConnection]);

  return (
    <div className="p-8 pb-32">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* KOLOM KIRI: STATUS & QR */}
        <section
          className="bg-white rounded-2xl shadow-sm border border-stone-200 p-8 flex flex-col items-center justify-center min-h-[400px]"
          aria-label="Status koneksi WhatsApp"
        >
          {status === "loading" && (
            <div className="text-center">
              <output
                className="block w-12 h-12 border-4 border-stone-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-4"
                aria-label="Memuat status koneksi"
              />
              <p className="font-bold text-stone-600">Mencari Robot WA...</p>
              <p className="text-xs text-stone-400 mt-2">
                Pastikan terminal backend sudah jalan
              </p>
            </div>
          )}

          {status === "disconnected" && qrCode && (
            <div className="text-center animate-in fade-in zoom-in duration-300">
              <div className="relative inline-block p-4 bg-white border-2 border-stone-900 rounded-xl shadow-lg mb-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrCode}
                  alt="QR Code untuk menghubungkan WhatsApp"
                  className="w-64 h-64 object-contain"
                />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                  <Smartphone
                    className="text-white"
                    size={24}
                    aria-hidden="true"
                  />
                </div>
              </div>
              <h2 className="text-xl font-bold text-stone-900 mb-2">
                Scan QR Code
              </h2>
              <p className="text-stone-500 max-w-xs mx-auto mb-6">
                Buka WhatsApp di HP &gt; Perangkat Tertaut &gt; Tautkan
                Perangkat
              </p>
              <div className="flex items-center justify-center gap-2 text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
                <RefreshCw
                  size={12}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span>Auto-refresh setiap 3 detik</span>
              </div>
            </div>
          )}

          {status === "connected" && (
            <div className="text-center animate-in fade-in zoom-in duration-500">
              <output
                className="block w-32 h-32 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto mb-6 shadow-green-200 shadow-xl"
                aria-label="WhatsApp terhubung"
              >
                <CheckCircle size={64} aria-hidden="true" />
              </output>
              <h2 className="text-2xl font-bold text-green-700 mb-2">
                Terhubung!
              </h2>
              <p className="text-stone-500 mb-8">
                Robot WA JUMA COFFE siap bekerja.
              </p>
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(true)}
                className="px-6 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-bold cursor-pointer"
                aria-label="Putuskan koneksi WhatsApp"
              >
                Putuskan Koneksi (Reset)
              </button>
            </div>
          )}
        </section>

        {/* KOLOM KANAN: PANDUAN & LOG */}
        <div className="space-y-6">
          <section className="bg-stone-900 text-white p-6 rounded-2xl shadow-lg">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Smartphone size={20} aria-hidden="true" /> Panduan Koneksi
            </h2>
            <ol className="space-y-4 text-sm text-stone-300 list-decimal list-inside">
              <li className="pl-2">
                Tunggu sampai QR Code muncul di sebelah kiri.
              </li>
              <li className="pl-2">
                Scan menggunakan aplikasi WhatsApp resmi.
              </li>
              <li className="pl-2">
                Setelah terhubung, notifikasi order akan otomatis terkirim.
              </li>
            </ol>
          </section>

          <section
            className="bg-white border border-stone-200 p-6 rounded-2xl"
            aria-label="Informasi status jaringan"
          >
            <h3 className="font-bold text-stone-900 mb-4 text-sm uppercase tracking-wider">
              Status Jaringan
            </h3>
            <dl className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <dt className="text-stone-500">Backend API</dt>
                <dd className="font-mono text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                  {API_BASE_URL}
                </dd>
              </div>
              <div className="flex justify-between items-center text-sm">
                <dt className="text-stone-500">Last Check</dt>
                <dd className="font-mono text-green-600">
                  {lastCheck.toLocaleTimeString()}
                </dd>
              </div>
              <div className="flex justify-between items-center text-sm">
                <dt className="text-stone-500">Status</dt>
                <dd
                  className={`font-bold px-2 py-0.5 rounded text-xs ${
                    status === "connected"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {status.toUpperCase()}
                </dd>
              </div>
            </dl>

            {/* LOGS DISPLAY */}
            <div className="mt-6 pt-4 border-t border-stone-100">
              <h4 className="text-xs font-bold text-stone-400 mb-2 uppercase">
                Activity Log
              </h4>
              <output
                className="block bg-stone-50 rounded-lg p-3 text-xs font-mono text-stone-600 space-y-1 h-32 overflow-y-auto"
                aria-live="polite"
                aria-label="Log aktivitas"
              >
                {logs.length > 0 ? (
                  logs.map((log, idx) => (
                    <div
                      key={`log-${idx}-${log.slice(1, 10)}`}
                      className="border-b border-stone-100 pb-1"
                    >
                      {log}
                    </div>
                  ))
                ) : (
                  <p className="text-stone-400 italic">Belum ada aktivitas.</p>
                )}
              </output>
            </div>
          </section>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <Modal
        isOpen={isLogoutModalOpen}
        onClose={() => !isLoggingOut && setIsLogoutModalOpen(false)}
        title="Putuskan Koneksi WhatsApp?"
        description="Anda akan logout dari sesi WhatsApp saat ini. Bot tidak akan bisa mengirim notifikasi sampai Anda scan QR ulang."
      >
        <div className="flex justify-end gap-3 mt-4">
          <button
            type="button"
            onClick={() => setIsLogoutModalOpen(false)}
            disabled={isLoggingOut}
            className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 transition-colors font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-bold shadow-lg shadow-red-200 flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoggingOut && (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            )}
            {isLoggingOut ? "Memproses..." : "Ya, Putuskan"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
