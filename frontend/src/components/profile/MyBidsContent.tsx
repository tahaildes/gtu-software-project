import { useState, useEffect } from 'react';
import { Loader2, AlertCircle, Gavel, PartyPopper, ThumbsDown, Hourglass, Timer, CalendarX } from 'lucide-react';
import { getMyBids, type MyBid } from '../../api/bidsService';

// Bid durumunu hesaplayan yardımcı fonksiyon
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

// Kalan süreyi hesaplayan yardımcı fonksiyon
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

// Para formatı
const formatCurrency = (amount: number): string => {
    return `$${amount.toFixed(2)}`;
};

export default function MyBidsContent() {
    const [activeFilter, setActiveFilter] = useState('All');
    const [bids, setBids] = useState<MyBid[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const filters = ['All', 'Won', 'Ongoing', 'Lost'];

    // Filter değiştiğinde veya sayfa yüklendiğinde bids'leri çek
    useEffect(() => {
        const fetchBids = async () => {
            setLoading(true);
            setError(null);
            try {
                // Backend'den status filtresini map et
                // DB enum values: ACTIVE, ENDED, CANCELLED
                let statusParam: string | undefined;
                if (activeFilter === 'Won' || activeFilter === 'Lost') {
                    statusParam = 'ENDED';
                } else if (activeFilter === 'Ongoing') {
                    statusParam = 'ACTIVE';
                }
                
                const response = await getMyBids({ status: statusParam, pageSize: 50 });
                
                // Frontend'de Won/Lost filtreleme (backend sadece ENDED döner)
                let filteredBids = response.content;
                if (activeFilter === 'Won') {
                    filteredBids = filteredBids.filter(bid => bid.isWinning);
                } else if (activeFilter === 'Lost') {
                    filteredBids = filteredBids.filter(bid => !bid.isWinning);
                }
                
                setBids(filteredBids);
            } catch (err) {
                console.error('Failed to fetch bids:', err);
                setError('Teklifler yüklenirken bir hata oluştu.');
            } finally {
                setLoading(false);
            }
        };

        fetchBids();
    }, [activeFilter]);

    return (
        <div
            className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-6 md:p-8"
            style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">My Bids</h2>
                <div className="flex items-center gap-2">
                    {filters.map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setActiveFilter(filter)}
                            className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${
                                activeFilter === filter
                                    ? 'bg-[#469088] text-white'
                                    : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-[#558f9e]/20 hover:text-[#558f9e] dark:hover:bg-[#558f9e]/30'
                            }`}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
            </div>

            {/* Bids List */}
            <div className="space-y-4">
                {loading && (
                    <div className="text-center py-8">
                        <Loader2 size={40} className="animate-spin text-[#558f9e] mx-auto" />
                        <p className="mt-2 text-gray-500">Yükleniyor...</p>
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
                            {activeFilter === 'Won' && 'Henüz kazandığınız teklif yok.'}
                            {activeFilter === 'Lost' && 'Henüz kaybettiğiniz teklif yok.'}
                            {activeFilter === 'Ongoing' && 'Devam eden teklifiniz yok.'}
                            {activeFilter === 'All' && 'Henüz teklif vermediniz.'}
                        </p>
                    </div>
                )}
                
                {!loading && !error && bids.map((bid) => {
                    const bidStatus = getBidStatus(bid);
                    const timeLeft = getTimeLeft(bid.endTime);
                    
                    return (
                        <div
                            key={bid.bidId}
                            className="bg-[#f9f9f9] dark:bg-[#1a2528] p-4 rounded-lg flex flex-col sm:flex-row items-center gap-4 border border-gray-200 dark:border-gray-800"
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
        </div>
    );
}
