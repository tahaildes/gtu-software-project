import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, Gavel, PartyPopper, ThumbsDown, Hourglass, Timer, CalendarX, Coins } from 'lucide-react';
import { getMyBids, getMyDonationBids, type MyBid, type MyDonationBid } from '../../api/bidsService';
import { useAuth } from '../../hooks/useAuth';
import api from '../../api/axios';

// Helper function to calculate bid status
const getBidStatus = (bid: MyBid): { status: string; statusIcon: 'won' | 'lost' | 'ongoing'; statusColor: string } => {
    const isEnded = bid.auctionStatus === 'ENDED' || new Date(bid.endTime) < new Date();

    if (isEnded) {
        if (bid.isWinning) {
            return {
                status: 'Won',
                statusIcon: 'won',
                statusColor: 'bg-[#b2c89d]/20 text-green-800 dark:text-green-300'
            };
        } else {
            return {
                status: 'Lost',
                statusIcon: 'lost',
                statusColor: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
            };
        }
    }

    return {
        status: 'Ongoing',
        statusIcon: 'ongoing',
        statusColor: 'bg-[#558f9e]/20 text-[#558f9e]'
    };
};

// Helper function for donation bid status
const getDonationBidStatus = (bid: MyDonationBid): { status: string; statusIcon: 'won' | 'lost' | 'ongoing'; statusColor: string } => {
    const isEnded = bid.auctionStatus === 'ENDED' || (bid.endTime && new Date(bid.endTime) < new Date());

    if (isEnded) {
        if (bid.isWinning) {
            return {
                status: 'Won',
                statusIcon: 'won',
                statusColor: 'bg-[#b2c89d]/20 text-green-800 dark:text-green-300'
            };
        } else {
            return {
                status: 'Lost',
                statusIcon: 'lost',
                statusColor: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
            };
        }
    }

    return {
        status: 'Ongoing',
        statusIcon: 'ongoing',
        statusColor: 'bg-[#558f9e]/20 text-[#558f9e]'
    };
};

// Helper function to calculate remaining time
const getTimeLeft = (endTime: string): string => {
    const end = new Date(endTime);
    const now = new Date();
    const diff = end.getTime() - now.getTime();

    if (diff <= 0) return 'Auction Ended';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
};

// Currency format
const formatCurrency = (amount: number): string => {
    return `$${amount.toFixed(2)}`;
};

export default function MyBidsContent() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'auction' | 'donation'>('auction');
    const [activeFilter, setActiveFilter] = useState('All');
    const [bids, setBids] = useState<MyBid[]>([]);
    const [donationBids, setDonationBids] = useState<MyDonationBid[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const filters = ['All', 'Won', 'Ongoing', 'Lost'];
    const mainTabs = [
        { key: 'auction' as const, label: 'Auction Bids', icon: Gavel },
        { key: 'donation' as const, label: 'Donation Bids', icon: PartyPopper },
    ];

    // Fetch auction bids
    useEffect(() => {
        const fetchBids = async () => {
            setLoading(true);
            setError(null);
            try {
                let statusParam: string | undefined;
                if (activeFilter === 'Won' || activeFilter === 'Lost') {
                    statusParam = 'ENDED';
                } else if (activeFilter === 'Ongoing') {
                    statusParam = 'ACTIVE';
                }

                const response = await getMyBids({ status: statusParam, pageSize: 50 });

                // Group bids by productId and keep only the latest bid for each product
                const bidsByProduct = new Map<number, MyBid>();
                response.content.forEach(bid => {
                    const existingBid = bidsByProduct.get(bid.productId);
                    if (!existingBid || new Date(bid.bidCreatedAt) > new Date(existingBid.bidCreatedAt)) {
                        bidsByProduct.set(bid.productId, bid);
                    }
                });

                let filteredBids = Array.from(bidsByProduct.values());
                if (activeFilter === 'Won') {
                    filteredBids = filteredBids.filter(bid => bid.isWinning);
                } else if (activeFilter === 'Lost') {
                    filteredBids = filteredBids.filter(bid => !bid.isWinning);
                }

                setBids(filteredBids);
            } catch (err) {
                console.error('Failed to fetch bids:', err);
                setError('An error occurred while loading bids.');
            } finally {
                setLoading(false);
            }
        };

        if (activeTab === 'auction') {
            fetchBids();
        }
    }, [activeFilter, activeTab]);

    // Fetch donation bids with auction and product details
    useEffect(() => {
        const fetchDonationBids = async () => {
            if (!user?.userId) return;

            setLoading(true);
            setError(null);
            try {
                const bidsData = await getMyDonationBids(user.userId);

                // Fetch auction and product details for each bid
                const enrichedBids = await Promise.all(
                    bidsData.map(async (bid) => {
                        try {
                            // Get auction details
                            const auctionRes = await api.get(`/donation-auctions/${bid.donationAuctionId}`);
                            const auction = auctionRes.data.data || auctionRes.data;

                            // Get product details for image and title
                            let productTitle = 'Donation Item';
                            let productImageUrl = '';

                            if (auction.productId) {
                                try {
                                    const productRes = await api.get(`/products/${auction.productId}`);
                                    const product = productRes.data.data || productRes.data;
                                    productTitle = product.title || 'Donation Item';
                                    // Get first image URL
                                    if (product.images && product.images.length > 0) {
                                        productImageUrl = product.images[0].url || product.images[0].imageUrl || '';
                                    }
                                } catch {
                                    console.warn('Failed to fetch product details for', auction.productId);
                                }
                            }

                            return {
                                ...bid,
                                productId: auction.productId,
                                productTitle,
                                productImageUrl,
                                auctionStatus: auction.status,
                                endTime: auction.endTime,
                                startingPoints: auction.startingPoints,
                                currentPoints: auction.currentPoints,
                            };
                        } catch {
                            return bid;
                        }
                    })
                );

                // Group bids by productId and keep only the latest bid for each product
                const bidsByProduct = new Map<number, typeof enrichedBids[0]>();
                enrichedBids.forEach(bid => {
                    if (bid.productId) {
                        const existingBid = bidsByProduct.get(bid.productId);
                        if (!existingBid || new Date(bid.createdAt) > new Date(existingBid.createdAt)) {
                            bidsByProduct.set(bid.productId, bid);
                        }
                    }
                });

                // Apply filters on deduplicated bids
                let filteredBids = Array.from(bidsByProduct.values());
                if (activeFilter === 'Won') {
                    filteredBids = filteredBids.filter(bid => {
                        const status = getDonationBidStatus(bid);
                        return status.status === 'Won';
                    });
                } else if (activeFilter === 'Lost') {
                    filteredBids = filteredBids.filter(bid => {
                        const status = getDonationBidStatus(bid);
                        return status.status === 'Lost';
                    });
                } else if (activeFilter === 'Ongoing') {
                    filteredBids = filteredBids.filter(bid => {
                        const status = getDonationBidStatus(bid);
                        return status.status === 'Ongoing';
                    });
                }

                setDonationBids(filteredBids);
            } catch (err) {
                console.error('Failed to fetch donation bids:', err);
                setError('An error occurred while loading donation bids.');
            } finally {
                setLoading(false);
            }
        };

        if (activeTab === 'donation') {
            fetchDonationBids();
        }
    }, [activeFilter, activeTab, user?.userId]);

    const handleAuctionBidClick = (productId: number) => {
        navigate(`/product/${productId}`);
    };

    const handleDonationBidClick = (productId?: number) => {
        if (productId) {
            navigate(`/product/${productId}`);
        }
    };

    return (
        <div
            className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-6 md:p-8"
            style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
        >
            {/* Main Title */}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Bids</h2>

            {/* Main Tabs - Auction Bids / Donation Bids */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-4">
                    {mainTabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => {
                                    setActiveTab(tab.key);
                                    setActiveFilter('All');
                                }}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key
                                    ? 'border-[#558f9e] text-[#558f9e]'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300'
                                    }`}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Filter Buttons - Shared between both tabs */}
            <div className="flex items-center gap-2 mb-6">
                {filters.map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${activeFilter === filter
                            ? 'bg-[#469088] text-white'
                            : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-[#558f9e]/20 hover:text-[#558f9e] dark:hover:bg-[#558f9e]/30'
                            }`}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {/* Auction Bids Tab Content */}
            {activeTab === 'auction' && (
                <div className="space-y-4">
                    {loading && (
                        <div className="text-center py-8">
                            <Loader2 size={40} className="animate-spin text-[#558f9e] mx-auto" />
                            <p className="mt-2 text-gray-500">Loading...</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-center py-8 text-red-500">
                            <AlertCircle size={40} className="mx-auto" />
                            <p className="mt-2">{error}</p>
                        </div>
                    )}

                    {!loading && !error && bids.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <Gavel size={40} className="mx-auto" />
                            <p className="mt-2">
                                {activeFilter === 'Won' && 'You haven\'t won any bids yet.'}
                                {activeFilter === 'Lost' && 'You haven\'t lost any bids yet.'}
                                {activeFilter === 'Ongoing' && 'You have no ongoing bids.'}
                                {activeFilter === 'All' && 'You haven\'t placed any bids yet.'}
                            </p>
                        </div>
                    )}

                    {!loading && !error && bids.map((bid) => {
                        const bidStatus = getBidStatus(bid);
                        const timeLeft = getTimeLeft(bid.endTime);

                        return (
                            <div
                                key={bid.bidId}
                                onClick={() => handleAuctionBidClick(bid.productId)}
                                className="bg-[#f9f9f9] dark:bg-[#1a2528] p-4 rounded-lg flex flex-col sm:flex-row items-center gap-4 border border-gray-200 dark:border-gray-800 cursor-pointer hover:shadow-md hover:border-[#558f9e]/50 transition-all duration-200"
                            >
                                <img
                                    alt={bid.productTitle}
                                    className="w-full sm:w-24 h-24 object-cover rounded-md"
                                    src={bid.productImageUrl || 'https://via.placeholder.com/96'}
                                />
                                <div className="flex-grow text-center sm:text-left">
                                    <h3 className="font-semibold text-gray-800 dark:text-gray-100">{bid.productTitle}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {bidStatus.status === 'Lost' ? 'Final Bid: ' : 'Current Bid: '}
                                        <span className="font-bold text-[#469088]">{formatCurrency(bid.currentPrice)}</span>
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-1 mt-1">
                                        {bidStatus.status === 'Lost' ? <CalendarX size={14} /> : <Timer size={14} />}
                                        {bidStatus.status === 'Lost' ? timeLeft : `Ends in: ${timeLeft}`}
                                    </p>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${bidStatus.statusColor}`}>
                                        {bidStatus.statusIcon === 'won' && <PartyPopper size={16} className="mr-1.5" />}
                                        {bidStatus.statusIcon === 'lost' && <ThumbsDown size={16} className="mr-1.5" />}
                                        {bidStatus.statusIcon === 'ongoing' && <Hourglass size={16} className="mr-1.5" />}
                                        {bidStatus.status}
                                    </span>
                                    <span className="text-xs text-gray-500">Your Bid: {formatCurrency(bid.bidAmount)}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Donation Bids Tab Content */}
            {activeTab === 'donation' && (
                <div className="space-y-4">
                    {loading && (
                        <div className="text-center py-8">
                            <Loader2 size={40} className="animate-spin text-[#558f9e] mx-auto" />
                            <p className="mt-2 text-gray-500">Loading...</p>
                        </div>
                    )}

                    {error && (
                        <div className="text-center py-8 text-red-500">
                            <AlertCircle size={40} className="mx-auto" />
                            <p className="mt-2">{error}</p>
                        </div>
                    )}

                    {!loading && !error && donationBids.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                            <PartyPopper size={40} className="mx-auto" />
                            <p className="mt-2">
                                {activeFilter === 'Won' && 'You haven\'t won any donation bids yet.'}
                                {activeFilter === 'Lost' && 'You haven\'t lost any donation bids yet.'}
                                {activeFilter === 'Ongoing' && 'You have no ongoing donation bids.'}
                                {activeFilter === 'All' && 'You haven\'t placed any donation bids yet.'}
                            </p>
                        </div>
                    )}

                    {!loading && !error && donationBids.map((bid) => {
                        const bidStatus = getDonationBidStatus(bid);
                        const timeLeft = bid.endTime ? getTimeLeft(bid.endTime) : 'N/A';

                        return (
                            <div
                                key={bid.id}
                                onClick={() => handleDonationBidClick(bid.productId)}
                                className="bg-[#f9f9f9] dark:bg-[#1a2528] p-4 rounded-lg flex flex-col sm:flex-row items-center gap-4 border border-gray-200 dark:border-gray-800 cursor-pointer hover:shadow-md hover:border-[#558f9e]/50 transition-all duration-200"
                            >
                                <img
                                    alt={bid.productTitle || 'Donation Item'}
                                    className="w-full sm:w-24 h-24 object-cover rounded-md bg-gray-200"
                                    src={bid.productImageUrl || 'https://via.placeholder.com/96?text=No+Image'}
                                />
                                <div className="flex-grow text-center sm:text-left">
                                    <h3 className="font-semibold text-gray-800 dark:text-gray-100">{bid.productTitle || 'Donation Item'}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-1">
                                        <Coins size={14} className="text-[#b2c89d]" />
                                        {bidStatus.status === 'Lost' ? 'Final Points: ' : 'Current Points: '}
                                        <span className="font-bold text-[#469088]">{bid.currentPoints ?? bid.bidPoints} pts</span>
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-1 mt-1">
                                        {bidStatus.status === 'Lost' ? <CalendarX size={14} /> : <Timer size={14} />}
                                        {bidStatus.status === 'Lost' ? timeLeft : `Ends in: ${timeLeft}`}
                                    </p>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${bidStatus.statusColor}`}>
                                        {bidStatus.statusIcon === 'won' && <PartyPopper size={16} className="mr-1.5" />}
                                        {bidStatus.statusIcon === 'lost' && <ThumbsDown size={16} className="mr-1.5" />}
                                        {bidStatus.statusIcon === 'ongoing' && <Hourglass size={16} className="mr-1.5" />}
                                        {bidStatus.status}
                                    </span>
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                        <Coins size={12} />
                                        Your Bid: {bid.bidPoints} pts
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
