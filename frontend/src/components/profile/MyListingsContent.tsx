import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, Package, ImageIcon, Heart } from 'lucide-react';
import {
    getMyListings,
    deleteListing,
    markAsSold,
    type ListingItem
} from '../../api/listingsService';

type FilterType = 'All' | 'Active' | 'Sold';

// Price format
const formatPrice = (price: number | null, isFree: boolean): string => {
    if (isFree) return 'Free';
    if (price === null) return 'Price not specified';
    return `$${price.toFixed(2)}`;
};

// Status badge colors
const getStatusBadge = (status: string, isSold: boolean) => {
    if (isSold) {
        return { label: 'Sold', color: 'text-gray-500', bg: 'bg-gray-100' };
    }
    switch (status) {
        case 'ACTIVE':
            return { label: 'Active', color: 'text-[#469088]', bg: 'bg-[#469088]/10' };
        case 'INACTIVE':
            return { label: 'Inactive', color: 'text-yellow-600', bg: 'bg-yellow-100' };
        case 'PENDING':
            return { label: 'Pending', color: 'text-orange-600', bg: 'bg-orange-100' };
        default:
            return { label: status, color: 'text-gray-600', bg: 'bg-gray-100' };
    }
};

export default function MyListingsContent() {
    const navigate = useNavigate();
    const [listings, setListings] = useState<ListingItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [totalElements, setTotalElements] = useState(0);
    const [activeFilter, setActiveFilter] = useState<FilterType>('All');
    const [isSoldModalOpen, setIsSoldModalOpen] = useState(false);
    const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
    const [buyerEmail, setBuyerEmail] = useState('');
    const [soldError, setSoldError] = useState<string | null>(null);
    const [isMarkingSold, setIsMarkingSold] = useState(false);

    const filters: FilterType[] = ['All', 'Active', 'Sold'];

    useEffect(() => {
        fetchListings();
    }, [activeFilter]);

    const fetchListings = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getMyListings({ pageSize: 50 });

            // Frontend filtering
            let filteredListings = response.content;
            if (activeFilter === 'Active') {
                filteredListings = filteredListings.filter(l => !l.isSold && l.status === 'ACTIVE');
            } else if (activeFilter === 'Sold') {
                filteredListings = filteredListings.filter(l => l.isSold);
            }

            setListings(filteredListings);
            setTotalElements(filteredListings.length);
        } catch (err) {
            console.error('Failed to fetch listings:', err);
            setError('An error occurred while loading listings.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to delete this listing?')) return;

        try {
            await deleteListing(productId);
            setListings(prev => prev.filter(l => l.id !== productId));
            setTotalElements(prev => prev - 1);
        } catch (err) {
            console.error('Failed to delete listing:', err);
            alert('An error occurred while deleting the listing.');
        }
    };

    const openSoldModal = (listing: ListingItem) => {
        setSelectedListing(listing);
        setBuyerEmail('');
        setSoldError(null);
        setIsSoldModalOpen(true);
    };

    const closeSoldModal = () => {
        setIsSoldModalOpen(false);
        setSelectedListing(null);
        setBuyerEmail('');
        setSoldError(null);
    };

    const handleMarkAsSold = async () => {
        if (!selectedListing) return;
        const trimmedEmail = buyerEmail.trim();
        if (!trimmedEmail) {
            setSoldError('Please enter the buyer email.');
            return;
        }

        setSoldError(null);
        setIsMarkingSold(true);
        try {
            await markAsSold(selectedListing.id, trimmedEmail);
            closeSoldModal();
            fetchListings();
        } catch (err: any) {
            console.error('Failed to mark as sold:', err);
            // Extract error message from API response
            const errorMessage = err?.response?.data?.message ||
                err?.message ||
                'Failed to mark as sold. Please try again.';
            setSoldError(errorMessage);
        } finally {
            setIsMarkingSold(false);
        }
    };

    // Keyboard shortcuts for modal
    useEffect(() => {
        if (!isSoldModalOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                closeSoldModal();
            } else if (e.key === 'Enter' && !isMarkingSold) {
                e.preventDefault();
                handleMarkAsSold();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isSoldModalOpen, isMarkingSold, buyerEmail, selectedListing]);

    return (
        <>
            <div
                className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-6 md:p-8"
                style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
            >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">
                        My Listings {totalElements > 0 && `(${totalElements})`}
                    </h2>
                    <div className="flex items-center gap-2">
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
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-8">
                        <Loader2 size={40} className="animate-spin text-[#558f9e] mx-auto" />
                        <p className="mt-2 text-gray-500">Loading...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="text-center py-8 text-red-500">
                        <AlertCircle size={40} className="mx-auto" />
                        <p className="mt-2">{error}</p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && listings.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        <Package size={40} className="mx-auto" />
                        <p className="mt-2">
                            {activeFilter === 'Active' && 'You have no active listings.'}
                            {activeFilter === 'Sold' && 'You have no sold items.'}
                            {activeFilter === 'All' && 'You have not added any listings yet.'}
                        </p>
                    </div>
                )}

                {/* Listings */}
                {!loading && !error && listings.length > 0 && (
                    <div className="space-y-6">
                        {listings.map((listing) => {
                            const statusBadge = getStatusBadge(listing.status, listing.isSold);
                            return (
                                <div
                                    key={listing.id}
                                    onClick={() => navigate(`/product/${listing.id}`)}
                                    className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-4 flex flex-col md:flex-row items-center gap-4 cursor-pointer hover:shadow-md hover:border-[#558f9e]/50 transition-all duration-200 border border-transparent"
                                    style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
                                >
                                    <div
                                        className="w-full md:w-48 h-32 rounded bg-cover bg-center bg-gray-200 dark:bg-gray-700"
                                        style={{
                                            backgroundImage: listing.mainImageUrl
                                                ? `url("${listing.mainImageUrl}")`
                                                : 'none'
                                        }}
                                    >
                                        {!listing.mainImageUrl && (
                                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                <ImageIcon size={30} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-grow">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${statusBadge.color} ${statusBadge.bg}`}>
                                                {statusBadge.label}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                {listing.categoryName} / {listing.subcategoryName}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-1">{listing.title}</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{listing.description}</p>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                            <span className={`font-semibold ${listing.isFree ? 'text-[#b2c89d]' : 'text-[#469088]'}`}>
                                                {formatPrice(listing.price, listing.isFree)}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Heart size={14} />
                                                {listing.favoriteCount}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-full md:w-auto" onClick={(e) => e.stopPropagation()}>
                                        {/* Hide Sold button for donation/auction products */}
                                        {!listing.isSold && !listing.isFree && !listing.isNegotiable && (
                                            <button
                                                onClick={() => openSoldModal(listing)}
                                                className="bg-[#b2c89d] text-white font-bold py-2 px-4 rounded hover:bg-[#9ab589] transition-colors text-sm flex-1 md:flex-none"
                                            >
                                                Sold
                                            </button>
                                        )}
                                        {/* Hide Edit button for donation/auction products */}
                                        {!listing.isFree && !listing.isNegotiable && (
                                            <button
                                                onClick={() => navigate(`/add-listing/${listing.id}`)}
                                                className="bg-[#558f9e] text-white font-bold py-2 px-4 rounded hover:bg-[#469088] transition-colors text-sm flex-1 md:flex-none"
                                            >
                                                Edit
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(listing.id)}
                                            className="bg-red-500 text-white font-bold py-2 px-4 rounded hover:bg-red-600 transition-colors text-sm flex-1 md:flex-none"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Sold Modal */}
            {isSoldModalOpen && selectedListing && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={closeSoldModal}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-gray-900">
                            Mark as Sold
                        </h3>
                        <p className="mt-1 text-sm text-gray-600">
                            Enter the buyer email for <span className="font-semibold">{selectedListing.title}</span>.
                        </p>

                        <label className="mt-4 block text-sm font-medium text-gray-700">
                            Buyer email
                        </label>
                        <input
                            type="email"
                            value={buyerEmail}
                            onChange={(e) => setBuyerEmail(e.target.value)}
                            className="mt-2 w-full rounded-lg border border-[#469088]/40 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#558f9e]/40"
                            placeholder="buyer@gtu.edu.tr"
                        />

                        {soldError && (
                            <p className="mt-2 text-sm text-red-600">{soldError}</p>
                        )}

                        <div className="mt-6 flex gap-3">
                            <button
                                className="flex-1 rounded-lg border border-[#469088]/40 px-4 py-2 text-sm font-semibold text-[#469088] transition hover:bg-[#469088]/10"
                                onClick={closeSoldModal}
                                disabled={isMarkingSold}
                            >
                                Cancel
                            </button>
                            <button
                                className="flex-1 rounded-lg bg-[#558f9e] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#469088] disabled:cursor-not-allowed disabled:opacity-70"
                                onClick={handleMarkAsSold}
                                disabled={isMarkingSold}
                            >
                                {isMarkingSold ? 'Saving...' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
