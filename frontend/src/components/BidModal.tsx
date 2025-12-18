import { X, TrendingUp, AlertCircle, Coins } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";

interface BidModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly onSubmit: (amount: number) => Promise<void>;
    readonly productTitle: string;
    readonly currentPrice: number;
    readonly minimumBid: number;
    readonly isDonation?: boolean;
    readonly userPoints?: number;
}

export default function BidModal({
    isOpen,
    onClose,
    onSubmit,
    productTitle,
    currentPrice,
    minimumBid,
    isDonation = false,
    userPoints,
}: BidModalProps) {
    const [bidAmount, setBidAmount] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { refreshUser } = useAuth();

    const formatCurrency = (value: number) => {
        return value.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
    };

    const handleSubmit = async () => {
        const amount = Number(bidAmount);

        // Validation
        if (!bidAmount || amount <= 0) {
            setError(isDonation ? "Please enter a valid point amount" : "Please enter a valid bid amount");
            return;
        }

        if (amount < minimumBid) {
            setError(
                isDonation
                    ? `Minimum bid is ${minimumBid} points`
                    : `Minimum bid is ${formatCurrency(minimumBid)}`
            );
            return;
        }

        if (isDonation && userPoints !== undefined && amount > userPoints) {
            setError(`Insufficient points. You have ${userPoints} points`);
            return;
        }

        setError(null);
        setLoading(true);

        try {
            await onSubmit(amount);

            // Refresh user data to get updated points
            await refreshUser();

            // Reset and close
            setBidAmount("");
            setError(null);
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to place bid. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setBidAmount("");
        setError(null);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn"
            onClick={handleClose}
        >
            <div
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md transform transition-all animate-slideUp"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header with gradient */}
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 dark:from-orange-600 dark:to-orange-700 p-6 rounded-t-2xl relative overflow-hidden">
                    {/* Decorative circles */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12" />

                    <div className="relative flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                {isDonation ? (
                                    <Coins size={24} className="text-white" />
                                ) : (
                                    <TrendingUp size={24} className="text-white" />
                                )}
                                <h2 className="text-2xl font-bold text-white">
                                    {isDonation ? "Make a Donation Bid" : "Make an Offer"}
                                </h2>
                            </div>
                            <p className="text-white/90 text-sm line-clamp-1">{productTitle}</p>
                        </div>
                        <button
                            onClick={handleClose}
                            className="flex-shrink-0 p-2 rounded-full hover:bg-white/20 transition-colors duration-200"
                        >
                            <X size={20} className="text-white" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Current Price Info */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                                    Current {isDonation ? "Minimum" : "Price"}
                                </p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {isDonation ? `${currentPrice} Points` : formatCurrency(currentPrice)}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg">
                                {isDonation ? (
                                    <Coins size={24} className="text-white" />
                                ) : (
                                    <span className="text-white text-2xl font-bold">₺</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Minimum Bid Info */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                                <AlertCircle size={20} className="text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                                    Minimum Bid Required
                                </p>
                                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                    {isDonation ? `${minimumBid} Points` : formatCurrency(minimumBid)}
                                </p>
                                {isDonation && userPoints !== undefined && (
                                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                        You have {userPoints} points available
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Input Field */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Your {isDonation ? "Bid (Points)" : "Bid Amount"}
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                value={bidAmount}
                                onChange={(e) => {
                                    setBidAmount(e.target.value);
                                    setError(null);
                                }}
                                placeholder={isDonation ? `Min. ${minimumBid} points` : `Min. ${minimumBid}`}
                                className="w-full px-4 py-3 pl-12 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 text-lg font-semibold"
                                min={minimumBid}
                                step={isDonation ? "1" : "0.01"}
                            />
                            <div className="absolute left-4 top-1/2 -translate-y-1/2">
                                {isDonation ? (
                                    <Coins size={20} className="text-gray-400" />
                                ) : (
                                    <span className="text-gray-400 text-lg font-bold">₺</span>
                                )}
                            </div>
                        </div>

                        {/* Error message */}
                        {error && (
                            <div className="mt-2 flex items-start gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800">
                                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 pb-6 flex gap-3">
                    <button
                        onClick={handleClose}
                        className="flex-1 py-3 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200 border border-gray-200 dark:border-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Placing Bid...
                            </span>
                        ) : (
                            `Place Bid ${bidAmount ? `(${isDonation ? bidAmount + ' pts' : formatCurrency(Number(bidAmount))})` : ""}`
                        )}
                    </button>
                </div>
            </div>

            <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
        </div>
    );
}
