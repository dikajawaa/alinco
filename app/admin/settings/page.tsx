"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { uploadAvatar } from "@/lib/supabase";
import { Save, Check, Camera, Loader2, Trash2 } from "lucide-react";
import Modal from "../../components/ui/Modal";

export default function SettingsPage() {
  const { user } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // State for deferred upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Save states
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Listen to avatar changes from Firestore (real-time)
  useEffect(() => {
    if (!user?.uid) return;

    const userDocRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setAvatarUrl(data.avatarUrl || null);
      }
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("File harus berupa gambar");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Ukuran file maksimal 2MB");
      return;
    }

    // Create local preview
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setSelectedFile(file);
  };

  const confirmDeleteAvatar = async () => {
    setShowDeleteModal(false);

    // Clear preview immediately
    setPreviewUrl(null);
    setSelectedFile(null);

    // If there's an existing avatar, delete it from Firestore immediately
    if (avatarUrl && user?.uid) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        await setDoc(userDocRef, { avatarUrl: null }, { merge: true });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } catch (error) {
        console.error("Error deleting avatar:", error);
        alert("Gagal menghapus foto profil");
      }
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (user?.uid && selectedFile) {
        const url = await uploadAvatar(selectedFile, user.uid);
        if (url) {
          const userDocRef = doc(db, "users", user.uid);
          await setDoc(userDocRef, { avatarUrl: url }, { merge: true });
          setSelectedFile(null);
          setPreviewUrl(null);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Gagal menyimpan perubahan");
    } finally {
      setSaving(false);
    }
  };

  const displayImage = previewUrl || avatarUrl;

  return (
    <div className="p-8 pb-32">
      {/* Content */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-stone-800 mb-6">
            Informasi Profil
          </h2>

          {/* Avatar Area */}
          <div className="flex items-start sm:items-center gap-6 mb-8 flex-col sm:flex-row">
            <div className="relative group shrink-0">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white ring-2 ring-amber-500/50 shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center text-amber-600 text-3xl font-bold border-4 border-white ring-2 ring-amber-500/50 shadow-lg">
                  {user?.email?.charAt(0).toUpperCase() || "A"}
                </div>
              )}

              {/* Upload Overlay */}
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-200 backdrop-blur-[1px]">
                <Camera className="w-8 h-8 text-white drop-shadow-md" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />
              </label>

              {/* Delete Button (Icon only) */}
              {(avatarUrl || previewUrl) && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowDeleteModal(true);
                  }}
                  className="absolute -bottom-1 -right-1 p-2 bg-white text-red-500 rounded-full border border-stone-100 shadow-md hover:bg-red-50 hover:text-red-600 transition-all z-20 cursor-pointer"
                  title="Hapus Foto"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <p className="font-semibold text-stone-900 text-lg">
                  Foto Profil
                </p>
                <p className="text-sm text-stone-500 max-w-xs">
                  Format: JPG, PNG, GIF. Maksimal 2MB.
                </p>
              </div>
            </div>
          </div>

          <div className="w-full h-px bg-stone-100 mb-8" />

          {/* Form */}
          <div className="space-y-6 max-w-2xl">
            <div className="grid gap-2">
              <label className="text-sm font-medium text-stone-700">
                Nama Tampilan
              </label>
              <input
                type="text"
                value={user?.email?.split("@")[0] || ""}
                disabled
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl bg-stone-50 text-stone-500 cursor-not-allowed shadow-inner"
              />
              <p className="text-xs text-stone-400">
                Username diambil otomatis dari alamat email.
              </p>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="w-full px-4 py-2.5 border border-stone-200 rounded-xl bg-stone-50 text-stone-500 cursor-not-allowed shadow-inner"
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-stone-100 bg-stone-50/50 flex justify-between items-center rounded-b-xl">
          <p className="text-sm text-stone-500 italic">
            {selectedFile ? "* Ada perubahan yang belum disimpan" : ""}
          </p>
          <button
            onClick={handleSave}
            disabled={saving || !selectedFile}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all shadow-sm cursor-pointer ${
              saved
                ? "bg-green-600 text-white shadow-green-200"
                : "bg-amber-600 hover:bg-amber-700 text-white hover:shadow-md disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
            }`}
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : saved ? (
              <>
                <Check size={18} />
                <span>Tersimpan!</span>
              </>
            ) : (
              <>
                <Save size={18} />
                <span>Simpan Perubahan</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* REUSABLE MODAL: DELETE AVATAR CONFIRMATION */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Hapus Foto Profil"
        description="Apakah Anda yakin ingin menghapus foto profil ini? Tindakan ini tidak dapat dibatalkan."
      >
        <div className="flex justify-end gap-3 mt-4">
          <button
            onClick={() => setShowDeleteModal(false)}
            className="px-4 py-2 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-lg transition-colors cursor-pointer "
          >
            Batal
          </button>
          <button
            onClick={confirmDeleteAvatar}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors shadow-sm shadow-red-200 cursor-pointer"
          >
            Hapus Foto
          </button>
        </div>
      </Modal>
    </div>
  );
}
