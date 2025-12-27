import { useEffect, useState } from "react";
import { Clock, User as UserIcon, Award } from "lucide-react";
import api from "../api/axios";
import { formatDistanceToNow } from "date-fns";

interface NormalizedBid {
    id: number;
    amount: number;
    createdAt: string;
    userFirstName?: string;
    userLastName?: string;
    userProfilePhotoUrl?: string;
    isWinning: boolean;
}

interface BidHistoryProps {
    productId: number;
    listingType?: "AUCTION" | "DONATION" | string;
    refreshKey?: number | string; // Force refresh when this changes
}

export default function BidHistory({ productId, listingType, refreshKey }: BidHistoryProps) {
    const [bids, setBids] = useState<NormalizedBid[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasAction, setHasAction] = useState(false); // Action exists?

    // Helper to mask name: "Ahmet Yılmaz" -> "Ahmet Y***"
    const maskName = (firstName?: string, lastName?: string) => {
        if (!firstName) return "Anonymous";
        const first = firstName; // Show full first name
        const last = lastName ? " " + lastName.charAt(0).toUpperCase() + "***" : "";
        return first + last;
    };

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setHasAction(false);
                setBids([]);

                if (listingType === 'DONATION') {
                    // --- DONATION AUCTION LOGIC ---
                    // 1. Get Donation Auction by Product ID
                    const auctionRes = await api.get(`/donation-auctions/product/${productId}`);
                    const auction = auctionRes.data?.data;

                    if (!auction) return;
                    setHasAction(true);
                    const auctionId = auction.id;

                    // 2. Get Bids
                    const bidsRes = await api.get(`/donation-auction-bids/auction/${auctionId}`);
                    const rawBids: any[] = bidsRes.data?.data || [];

                    // Normalize
                    // Donation bids DTO: { id, bidPoints, createdAt, userFirstName, userLastName, isWinning }
                    // Sort desc by bidPoints and take top 5
                    const sorted = rawBids.sort((a, b) => (b.bidPoints || 0) - (a.bidPoints || 0)).slice(0, 5);

                    const normalized: NormalizedBid[] = sorted.map((b, idx) => ({
                        id: b.id,
                        amount: b.bidPoints, // Map bidPoints to amount for normalized structure
                        createdAt: b.createdAt,
                        userFirstName: b.userFirstName,
                        userLastName: b.userLastName,
                        userProfilePhotoUrl: b.userProfilePhotoUrl,
                        isWinning: idx === 0 // First element is winning
                    }));

                    setBids(normalized);

                } else {
                    // --- REGULAR AUCTION LOGIC ---
                    // 1. Search Auction View
                    const auctionRes = await api.post("/auctions/search", {
                        "productId.eq": productId,
                        pageNo: 0,
                        pageSize: 1,
                        "auctionStatus.eq": "ACTIVE" // Optional: maybe we want to see history even if closed? Remove if needed.
                    });

                    // If no active auction, try without status filter to find closed ones?
                    // Let's stick to simple first.
                    let auction = auctionRes.data?.content?.[0];

                    // Retry without status if not found (to show history for sold items)
                    if (!auction) {
                        const anyAuctionRes = await api.post("/auctions/search", {
                            "productId.eq": productId,
                            pageNo: 0,
                            pageSize: 1
                        });
                        auction = anyAuctionRes.data?.content?.[0];
                    }

                    if (!auction) return;
                    setHasAction(true);
                    const auctionId = auction.auctionId || auction.id;

                    // 2. Search Bids (top 5 only)
                    const bidsRes = await api.post("/auction-bids/search", {
                        "auctionId.eq": auctionId,
                        pageNo: 0,
                        pageSize: 5,
                        sort: "bidAmount,desc",
                    });

                    const rawBids: any[] = bidsRes.data?.content || [];

                    // Normalize
                    // Regular bids: { bidId, bidAmount, bidCreatedAt, userFirstName... }
                    const normalized: NormalizedBid[] = rawBids.map((b, idx) => ({
                        id: b.bidId,
                        amount: b.bidAmount,
                        createdAt: b.bidCreatedAt,
                        userFirstName: b.userFirstName,
                        userLastName: b.userLastName,
                        userProfilePhotoUrl: b.userProfilePhotoUrl,
                        isWinning: idx === 0
                    }));

                    setBids(normalized);
                }

            } catch (error) {
                console.error("Failed to fetch bid history", error);
            } finally {
                setLoading(false);
            }
        }

        if (productId) {
            fetchData();
        }
    }, [productId, listingType, refreshKey]);

    if (loading) return <div className="p-4 text-center text-sm text-gray-500 mt-6">Loading bid history...</div>;

    if (!hasAction || bids.length === 0) {
        // If product is auction/donation but no bids exist yet
        return (
            <div className="p-6 rounded-lg bg-white dark:bg-background-dark shadow-sm border border-orange-100 dark:border-orange-900/30 mt-6">
                <div className="flex items-center gap-2 mb-2">
                    <Clock size={20} className="text-orange-600 dark:text-orange-400" />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Bid History</h3>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">No bids yet. Be the first to bid!</p>
            </div>
        );
    }

    const isDonation = listingType === 'DONATION';

    return (
        <div className="p-6 rounded-lg bg-white dark:bg-background-dark shadow-sm border border-orange-100 dark:border-orange-900/30 mt-6">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg">
                    <Clock size={20} className="text-orange-600 dark:text-orange-400" />
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                    Bid History
                </h3>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                {bids.map((bid) => {
                    return (
                        <div
                            key={bid.id}
                            className={`flex items-center justify-between p-3 rounded-lg border transition-all ${bid.isWinning
                                ? "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800"
                                : "bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-700"
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                {bid.userProfilePhotoUrl ? (
                                    <img
                                        src={bid.userProfilePhotoUrl}
                                        alt="Bidder"
                                        className={`w-8 h-8 rounded-full object-cover blur-sm ring-2 ${bid.isWinning
                                                ? "ring-orange-500 dark:ring-orange-400"
                                                : "ring-gray-300 dark:ring-gray-600"
                                            }`}
                                    />
                                ) : (
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${bid.isWinning ? "bg-orange-500 text-white" : "bg-gray-200 dark:bg-gray-700 text-gray-500"}`}>
                                        {bid.isWinning ? <Award size={16} /> : <UserIcon size={16} />}
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {maskName(bid.userFirstName, bid.userLastName)}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {bid.createdAt ? formatDistanceToNow(new Date(bid.createdAt), { addSuffix: true }) : '-'}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className={`block font-bold ${bid.isWinning ? "text-orange-600 dark:text-orange-400" : "text-gray-700 dark:text-gray-300"}`}>
                                    {isDonation
                                        ? `${bid.amount} Points`
                                        : (bid.amount ?? 0).toLocaleString("tr-TR", { style: "currency", currency: "TRY" })
                                    }
                                </span>
                                {bid.isWinning && <span className="text-[10px] uppercase font-bold text-orange-500">Leading</span>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
