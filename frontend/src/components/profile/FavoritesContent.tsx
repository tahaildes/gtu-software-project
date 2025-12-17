import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Loader2, AlertCircle, Heart, ImageIcon } from 'lucide-react';
import { getMyFavorites, removeFavorite, type FavoriteItem } from '../../api/favoritesService';

// Para formatı
const formatPrice = (price: number | null, isFree: boolean): string => {
    if (isFree) return 'Ücretsiz';
    if (price === null) return 'Fiyat belirtilmemiş';
    return `₺${price.toFixed(2)}`;
};

export default function FavoritesContent() {
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [totalElements, setTotalElements] = useState(0);

    useEffect(() => {
        fetchFavorites();
    }, []);

    const fetchFavorites = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getMyFavorites({ pageSize: 50 });
            setFavorites(response.content);
            setTotalElements(response.totalElements);
        } catch (err) {
            console.error('Failed to fetch favorites:', err);
            setError('Favoriler yüklenirken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveFavorite = async (favoriteId: number) => {
        try {
            await removeFavorite(favoriteId);
            setFavorites(prev => prev.filter(f => f.favoriteId !== favoriteId));
            setTotalElements(prev => prev - 1);
        } catch (err) {
            console.error('Failed to remove favorite:', err);
            alert('Favori kaldırılırken bir hata oluştu.');
        }
    };

    const handleClearAll = async () => {
        if (!confirm('Tüm favorileri kaldırmak istediğinizden emin misiniz?')) return;
        
        try {
            for (const favorite of favorites) {
                await removeFavorite(favorite.favoriteId);
            }
            setFavorites([]);
            setTotalElements(0);
        } catch (err) {
            console.error('Failed to clear favorites:', err);
            alert('Favoriler kaldırılırken bir hata oluştu.');
        }
    };

    return (
        <div
            className="bg-white dark:bg-gray-900/50 rounded-lg shadow-sm p-6 md:p-8"
            style={{ boxShadow: '0 1px 2px 0 #b2c89d' }}
        >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-0">
                    My Favorites {totalElements > 0 && `(${totalElements})`}
                </h2>
                {favorites.length > 0 && (
                    <button
                        onClick={handleClearAll}
                        className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
                    >
                        <Trash2 size={16} />
                        Clear All
                    </button>
                )}
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-8">
                    <Loader2 size={40} className="animate-spin text-[#558f9e] mx-auto" />
                    <p className="mt-2 text-gray-500">Yükleniyor...</p>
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
            {!loading && !error && favorites.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                    <Heart size={40} className="mx-auto" />
                    <p className="mt-2">Henüz favori eklemediniz.</p>
                </div>
            )}

            {/* Favorites Grid */}
            {!loading && !error && favorites.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {favorites.map((item) => (
                        <div
                            key={item.favoriteId}
                            onClick={() => navigate(`/product/${item.productId}`)}
                            className="bg-[#f9f9f9] dark:bg-[#1a2528] rounded-lg overflow-hidden shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col group cursor-pointer hover:shadow-md transition-shadow"
                        >
                            <div className="relative">
                                <div className="w-full h-32 bg-gray-200 dark:bg-gray-700">
                                    {item.productImageUrl ? (
                                        <img
                                            alt={item.productTitle}
                                            className="w-full h-full object-cover"
                                            src={item.productImageUrl}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                                            <ImageIcon size={30} />
                                        </div>
                                    )}
                                </div>
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveFavorite(item.favoriteId);
                                    }}
                                    className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 dark:bg-black/60 transition-transform duration-150 hover:scale-105 shadow-md"
                                    title="Favorilerden kaldır"
                                >
                                    <Heart size={18} className="text-red-600" fill="currentColor" stroke="none" />
                                </button>
                            </div>
                            <div className="p-3 flex-grow flex flex-col">
                                <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100 group-hover:text-[#558f9e] transition-colors line-clamp-2">
                                    {item.productTitle}
                                </h3>
                                <p className={`text-sm font-semibold mt-1 ${item.isFree ? 'text-[#b2c89d]' : 'text-[#469088]'}`}>
                                    {formatPrice(item.price, item.isFree)}
                                </p>
                                <div className="flex items-center gap-2 mt-auto pt-2">
                                    {item.sellerAvatarUrl ? (
                                        <img
                                            alt={`${item.sellerName}'s avatar`}
                                            className="w-5 h-5 rounded-full object-cover"
                                            src={item.sellerAvatarUrl}
                                        />
                                    ) : (
                                        <div className="w-5 h-5 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-xs font-semibold text-gray-600 dark:text-gray-300">
                                            {item.sellerName?.charAt(0)?.toUpperCase() || 'U'}
                                        </div>
                                    )}
                                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        {item.sellerName}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}