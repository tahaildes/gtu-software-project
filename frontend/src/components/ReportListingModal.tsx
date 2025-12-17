import { useState } from "react";
import { X, AlertTriangle, Send } from "lucide-react";

interface ReportListingModalProps {
  isOpen: boolean;
  productId: number;
  productTitle: string;
  sellerUserId?: number;
  onClose: () => void;
  onSubmit: (reason: string, description: string) => Promise<void>;
}

export default function ReportListingModal({
  isOpen,
  productId,
  productTitle,
  onClose,
  onSubmit,
}: ReportListingModalProps) {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const reasons = [
    "Inappropriate",
    "Offensive Language",
    "Spam",
    "Fraud/Scam",
    "Misleading Info",
    "Other",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError("Please select a reason");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onSubmit(reason, description);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setReason("");
        setDescription("");
        setSuccess(false);
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to submit report. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md transform transition-all max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-red-500/90 to-red-600/90 dark:from-red-900 dark:to-red-800 p-6 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <AlertTriangle size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Report Listing</h2>
              <p className="text-sm text-white/80">
                Help us keep our community safe
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-white/80 hover:text-white transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Product Info */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
              Reporting
            </p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {productTitle}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Product ID: {productId}
            </p>
          </div>

          {/* Success State */}
          {success && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
              <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                ✓ Report submitted successfully
              </p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                Thank you for helping improve our community
              </p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                {error}
              </p>
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Reason Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  Reason for Report
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {reasons.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setReason(r);
                        setError("");
                      }}
                      className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${
                        reason === r
                          ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-gray-900 dark:text-white font-semibold"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-red-300 dark:hover:border-red-600"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                  Additional Details (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide more information about your report..."
                  maxLength={1000}
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-red-500 dark:focus:border-red-500 transition-colors resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {description.length}/1000 characters
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !reason}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold transition-all ${
                  isSubmitting || !reason
                    ? "bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-red-500 to-red-600 hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] text-white"
                }`}
              >
                <Send size={18} />
                {isSubmitting ? "Submitting..." : "Submit Report"}
              </button>

              {/* Info */}
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                Our team will review your report and take appropriate action
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
