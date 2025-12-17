import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Header from "../components/Header";
import ProfileCard from '../components/ProfileCard';
import { Loader2, AlertCircle, Package, ImageIcon, Heart } from 'lucide-react';
import api from '../api/axios';
import type { User } from '../types/user';
import type { ListingItem } from '../api/listingsService';

// Para formatı
const formatPrice = (price: number | null, isFree: boolean): string => {
    if (isFree) return 'Ücretsiz';
    if (price === null) return 'Fiyat belirtilmemiş';
    return `₺${price.toFixed(2)}`;
};

// Status badge renkleri
const getStatusBadge = (status: string, isSold: boolean) => {
    if (isSold) {
        return { label: 'Sold', color: 'text-gray-500', bg: 'bg-gray-100' };
    }
    switch (status) {
        case 'ACTIVE':
            return { label: 'Active', color: 'text-[#469088]', bg: 'bg-[#469088]/10' };
        case 'INACTIVE':
            return { label: 'Inactive', color: 'text-yellow-600', bg: 'bg-yellow-100' };
        default:
            return { label: status, color: 'text-gray-600', bg: 'bg-gray-100' };
    }
};

export default function ProfileView() {
    const { userId } = useParams<{ userId: string }>();
    const [user, setUser] = useState<User | null>(null);
    const [listings, setListings] = useState<ListingItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (userId) {
            fetchUserData();
        }
    }, [userId]);

    const fetchUserData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Kullanıcı bilgilerini getir
            const userResponse = await api.get(`/users/${userId}`);
            setUser(userResponse.data);

            // Kullanıcının ürünlerini getir
            const productsResponse = await api.post('/products/search', {
                'userId.eq': Number(userId),
                'status.eq': 'ACTIVE',
                pageNo: 0,
                pageSize: 50,
                sort: 'createdAt,desc'
            });
            setListings(productsResponse.data.content || []);
        } catch (err) {
            console.error('Failed to fetch user data:', err);
            setError('Kullanıcı bilgileri yüklenirken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };



    if (loading) {
        return (
            <div className="flex flex-col min-h-screen bg-[#f9f9f9] dark:bg-[#1a2528]">
                <Header searchDisabled={true} />
                <main className="flex-grow flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 size={48} className="animate-spin text-[#558f9e] mx-auto" />
                        <p className="mt-4 text-gray-500">Profil yükleniyor...</p>
                    </div>
                </main>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="flex flex-col min-h-screen bg-[#f9f9f9] dark:bg-[#1a2528]">
                <Header searchDisabled={true} />
                <main className="flex-grow flex items-center justify-center">
                    <div className="text-center text-red-500">
                        <AlertCircle size={48} className="mx-auto" />
                        <p className="mt-4">{error || 'Kullanıcı bulunamadı.'}</p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-[#f9f9f9] dark:bg-[#1a2528] font-[Public_Sans] text-gray-800 dark:text-gray-200">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;700;900&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
            `}</style>

            {/* Header */}
            <Header searchDisabled={true} />

            {/* Main Content */}
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-4xl mx-auto">
                    {/* Profile Card - View Mode (No Edit Button) */}
                    <ProfileCard
                        user={user}
                        viewMode={true}
                    />

                    {/* Listings Section - Same style as MyListingsContent but View Only */}
                    <div
                        className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-6 md:p-8 mt-6"
                        style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
                    >
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                            Listings {listings.length > 0 && `(${listings.length})`}
                        </h2>

                        {/* Empty State */}
                        {listings.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                                <Package size={40} className="mx-auto" />
                                <p className="mt-2">Bu kullanıcının henüz ilanı yok.</p>
                            </div>
                        )}

                        {/* Listings - View Only (No Edit/Delete/Sold buttons) */}
                        {listings.length > 0 && (
                            <div className="space-y-6">
                                {listings.map((listing) => {
                                    const statusBadge = getStatusBadge(listing.status, listing.isSold);
                                    return (
                                        <div
                                            key={listing.id}
                                            className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-4 flex flex-col md:flex-row items-center gap-4 cursor-pointer hover:shadow-md transition-shadow"
                                            style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
                                            onClick={() => window.location.href = `/product/${listing.id}`}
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
                                            {/* No Edit/Delete/Sold buttons - View Only */}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
