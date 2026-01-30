import { Loader2 } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { CancellationReasonDropdown } from "../../components/ui/CancellationReasonDropdown";

interface CancellationModalProps {
  isOpen: boolean;
  isCancelling: boolean;
  cancellationReason: string;
  onReasonChange: (reason: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export const CancellationModal = ({
  isOpen,
  isCancelling,
  cancellationReason,
  onReasonChange,
  onClose,
  onConfirm,
}: CancellationModalProps) => {
  const isReasonTooShort =
    cancellationReason.trim().length > 0 &&
    cancellationReason.trim().length < 10;

  const isValid = cancellationReason.trim().length >= 10 && !isCancelling;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Batalkan Pesanan?"
      description="Pesanan akan dibatalkan, stok dikembalikan, dan notifikasi otomatis terkirim ke customer."
    >
      <div className="space-y-4">
        <CancellationReasonDropdown
          value={cancellationReason}
          onChange={(value) => {
            if (value !== "custom") {
              onReasonChange(value);
            }
          }}
          label="Pilih Alasan Cepat"
          showLabel={true}
        />

        <div>
          <label
            htmlFor="cancellation-reason"
            className="block text-sm font-medium text-stone-700 mb-2"
          >
            Alasan Pembatalan <span className="text-red-600">*</span>
            <span className="text-xs text-stone-500 ml-1">
              (akan dikirim ke customer)
            </span>
          </label>
          <textarea
            id="cancellation-reason"
            value={cancellationReason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="Contoh: Stok habis mendadak, mohon maaf atas ketidaknyamanannya"
            className="w-full border border-stone-300 rounded-lg px-3 py-3 text-sm text-stone-900 bg-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900 min-h-[100px] resize-none"
            required
            minLength={10}
            aria-invalid={isReasonTooShort}
            aria-describedby="reason-error reason-hint"
            disabled={isCancelling}
          />
          <div id="reason-hint" className="text-xs text-stone-500 mt-1">
            {cancellationReason.trim().length}/10 karakter minimum
          </div>
          {isReasonTooShort && (
            <p id="reason-error" className="text-xs text-red-500 mt-1">
              Alasan terlalu singkat (minimal 10 karakter)
            </p>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-white border border-stone-200 text-stone-700 py-3 rounded-xl font-bold hover:bg-stone-50 transition-all cursor-pointer"
            disabled={isCancelling}
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!isValid}
            className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-200 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-red-600 disabled:active:scale-100 flex items-center justify-center gap-2"
          >
            {isCancelling && <Loader2 size={16} className="animate-spin" />}
            {isCancelling ? "Memproses..." : "Ya, Batalkan"}
          </button>
        </div>
      </div>
    </Modal>
  );
};
