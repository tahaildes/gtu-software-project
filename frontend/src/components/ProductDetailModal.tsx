import { useState, useEffect } from 'react';
import { X, Package, Tag, MapPin, Truck, Eye, Heart, Calendar, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { getProductById } from '../api/productsService';
import type { ProductDto } from '../types/ProductDto';

interface ProductDetailModalProps {
    productId: number | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function ProductDetailModal({ productId, isOpen, onClose }: ProductDetailModalProps) {
    const [product, setProduct] = useState<ProductDto | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        if (isOpen && productId) {
            fetchProduct();
        }
    }, [isOpen, productId]);

    const fetchProduct = async () => {
        if (!productId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await getProductById(productId);
            setProduct(data);
            setCurrentImageIndex(0);
        } catch (err) {
            console.error('Failed to fetch product:', err);
            setError('Failed to load product details.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const images = product?.images || [];
    const hasMultipleImages = images.length > 1;

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % images.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price: number | string | null | undefined) => {
        if (price === null || price === undefined) return 'N/A';
        return `₺${Number(price).toLocaleString()}`;
    };

    const getStatusColor = (status: string | null | undefined) => {
        switch (status) {
            case 'ACTIVE':
                return 'bg-green-100 text-green-800';
            case 'SOLD':
                return 'bg-blue-100 text-blue-800';
            case 'DELETED':
            case 'EXPIRED':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getConditionLabel = (condition: string | null | undefined) => {
        switch (condition) {
            case 'NEW':
                return 'New';
            case 'LIKE_NEW':
                return 'Like New';
            case 'GOOD':
                return 'Good';
            case 'FAIR':
                return 'Fair';
            case 'POOR':
                return 'Poor';
            default:
                return condition || 'N/A';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-900">Product Details</h2>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex justify-center items-center py-16">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#558f9e]"></div>
                        </div>
                    ) : error ? (
                        <div className="text-center py-16 text-red-500">
                            {error}
                            <button
                                onClick={fetchProduct}
                                className="ml-2 text-[#558f9e] hover:underline"
                            >
                                Retry
                            </button>
                        </div>
                    ) : product ? (
                        <div>
                            {/* Image Gallery */}
                            <div className="relative bg-gray-100">
                                {images.length > 0 ? (
                                    <>
                                        <img
                                            src={images[currentImageIndex]?.url || product.mainImageUrl}
                                            alt={product.title ?? 'Product'}
                                            className="w-full h-64 object-contain"
                                        />

                                        {hasMultipleImages && (
                                            <>
                                                <button
                                                    onClick={prevImage}
                                                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-md"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                                <button
                                                    onClick={nextImage}
                                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-md"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>

                                                {/* Image indicators */}
                                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                                                    {images.map((_, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={() => setCurrentImageIndex(idx)}
                                                            className={`w-2 h-2 rounded-full transition-colors ${idx === currentImageIndex ? 'bg-[#558f9e]' : 'bg-white/60'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </>
                                ) : product.mainImageUrl ? (
                                    <img
                                        src={product.mainImageUrl}
                                        alt={product.title ?? 'Product'}
                                        className="w-full h-64 object-contain"
                                    />
                                ) : (
                                    <div className="w-full h-64 flex items-center justify-center text-gray-400">
                                        <Package size={48} />
                                    </div>
                                )}

                                {/* Image thumbnails */}
                                {images.length > 1 && (
                                    <div className="flex gap-2 p-2 overflow-x-auto">
                                        {images.map((img, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setCurrentImageIndex(idx)}
                                                className={`flex-shrink-0 w-16 h-16 rounded overflow-hidden border-2 transition-colors ${idx === currentImageIndex ? 'border-[#558f9e]' : 'border-transparent'
                                                    }`}
                                            >
                                                <img
                                                    src={img.url}
                                                    alt={`Thumbnail ${idx + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Product Info */}
                            <div className="p-6 space-y-4">
                                {/* Title and Status */}
                                <div className="flex items-start justify-between gap-4">
                                    <h3 className="text-xl font-bold text-gray-900">{product.title}</h3>
                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusColor(product.status)}`}>
                                        {product.status || 'ACTIVE'}
                                    </span>
                                </div>

                                {/* Price */}
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl font-bold text-[#558f9e]">
                                        {product.isFree ? 'FREE (Donation)' : formatPrice(product.price)}
                                    </span>
                                    {product.isNegotiable && (
                                        <span className="text-sm text-gray-500">(Negotiable)</span>
                                    )}
                                </div>

                                {/* Description */}
                                {product.description && (
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-700 mb-1">Description</h4>
                                        <p className="text-gray-600 text-sm whitespace-pre-wrap">{product.description}</p>
                                    </div>
                                )}

                                {/* Details Grid */}
                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                    {/* Category */}
                                    <div className="flex items-center gap-2">
                                        <Tag size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Category</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {product.category?.name || product.categoryName || 'N/A'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Condition */}
                                    <div className="flex items-center gap-2">
                                        <Package size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Condition</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {getConditionLabel(product.conditionStatus)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Location */}
                                    {product.meetingLocation && (
                                        <div className="flex items-center gap-2">
                                            <MapPin size={16} className="text-gray-400" />
                                            <div>
                                                <p className="text-xs text-gray-500">Meeting Location</p>
                                                <p className="text-sm font-medium text-gray-900">{product.meetingLocation}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Delivery */}
                                    {product.deliveryMethod && (
                                        <div className="flex items-center gap-2">
                                            <Truck size={16} className="text-gray-400" />
                                            <div>
                                                <p className="text-xs text-gray-500">Delivery</p>
                                                <p className="text-sm font-medium text-gray-900">{product.deliveryMethod}</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Views */}
                                    <div className="flex items-center gap-2">
                                        <Eye size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Views</p>
                                            <p className="text-sm font-medium text-gray-900">{product.viewCount ?? 0}</p>
                                        </div>
                                    </div>

                                    {/* Favorites */}
                                    <div className="flex items-center gap-2">
                                        <Heart size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Favorites</p>
                                            <p className="text-sm font-medium text-gray-900">{product.favoriteCount ?? 0}</p>
                                        </div>
                                    </div>

                                    {/* Created At */}
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Created</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {product.createdAt ? formatDate(product.createdAt) : 'N/A'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Seller */}
                                    <div className="flex items-center gap-2">
                                        <User size={16} className="text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500">Seller</p>
                                            <p className="text-sm font-medium text-gray-900">
                                                {product.user?.firstName || product.sellerFirstName} {product.user?.lastName || product.sellerLastName}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Product ID */}
                                <div className="text-xs text-gray-400 pt-2 border-t border-gray-100">
                                    Product ID: #{product.id}
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="w-full py-2.5 px-4 bg-[#558f9e] text-white rounded-lg hover:bg-[#4a7d8a] transition-colors font-medium"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
