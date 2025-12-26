import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import AdminSidebar from '../components/AdminSidebar';
import ProductDetailModal from '../components/ProductDetailModal';
import { searchProducts, type SearchResponse } from '../api/productsService';
import type { ProductDto } from '../types/ProductDto';

export default function AdminProductsPage() {
    const [products, setProducts] = useState<ProductDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const pageSize = 10;

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const filters: Record<string, unknown> = {
                pageNo: page,
                pageSize: pageSize,
                sort: 'createdAt,desc'
            };

            // Add search filter if query exists
            if (searchQuery.trim()) {
                filters['title.ilike'] = searchQuery.trim();
            }

            const response: SearchResponse<ProductDto> = await searchProducts(filters);
            setProducts(response.content || []);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);
        } catch (err) {
            console.error('Failed to fetch products:', err);
            setError('Failed to load products. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [page, searchQuery]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(0);
        fetchProducts();
    };

    const getStatusStyles = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return 'bg-[#b2c89d]/50 text-green-800';
            case 'SOLD':
                return 'bg-blue-100 text-blue-800';
            case 'DELETED':
            case 'EXPIRED':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getListingType = (product: ProductDto) => {
        if (product.isFree) return 'Donation';
        return 'Sale';
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const handleDelete = async (productId: number) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            const { default: api } = await import('../api/axios');
            await api.delete(`/products?productId=${productId}`);
            fetchProducts();
        } catch (err) {
            console.error('Failed to delete product:', err);
            alert('Failed to delete product. Please try again.');
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-[#f9f9f9] overflow-x-hidden font-['Public_Sans']">
            <div className="flex flex-1">
                <AdminSidebar activePage="products" />

                <main className="flex-1 p-8 bg-[#f9f9f9]">
                    <div className="mx-auto max-w-7xl">
                        <div className="flex flex-wrap justify-between gap-3 mb-6">
                            <div className="flex flex-col gap-2">
                                <h1 className="text-[#1f2937] text-3xl font-bold tracking-tight">Manage Products</h1>
                                <p className="text-[#6b7280] text-base font-normal leading-normal">
                                    View, edit, and manage product listings on the platform.
                                    {totalElements > 0 && <span className="ml-1">({totalElements} total products)</span>}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
                                <div className="flex-1">
                                    <div className="flex w-full h-12 items-center rounded-lg border border-[#e0e1c6] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#558f9e]">
                                        <div className="flex items-center justify-center pl-4 pr-2">
                                            <Search size={20} className="text-[#6b7280]" />
                                        </div>
                                        <input
                                            className="flex-1 h-full bg-transparent text-[#1f2937] focus:outline-none placeholder:text-[#6b7280] pr-4 text-base font-normal leading-normal"
                                            placeholder="Search by title..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    handleSearch(e);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-3 items-center">
                                    <button
                                        type="submit"
                                        className="flex h-12 shrink-0 items-center justify-center gap-x-2 rounded-lg bg-[#558f9e] px-4 py-2 text-white hover:bg-[#558f9e]/90"
                                    >
                                        <Search size={18} />
                                        <span className="text-sm font-medium leading-normal">Search</span>
                                    </button>
                                </div>
                            </form>

                            <div className="overflow-hidden rounded-lg border border-[#e0e1c6] bg-white">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50">
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Product</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Category</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Type</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Seller</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Date Posted</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Status</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#e0e1c6]">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-8 text-center">
                                                        <div className="flex justify-center items-center">
                                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#558f9e]"></div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : error ? (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-8 text-center text-red-500">
                                                        {error}
                                                        <button
                                                            onClick={fetchProducts}
                                                            className="ml-2 text-[#558f9e] hover:underline"
                                                        >
                                                            Retry
                                                        </button>
                                                    </td>
                                                </tr>
                                            ) : products.length === 0 ? (
                                                <tr>
                                                    <td colSpan={7} className="px-4 py-8 text-center text-[#6b7280]">
                                                        No products found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                products.map((product) => (
                                                    <tr key={product.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-3">
                                                                {product.mainImageUrl ? (
                                                                    <img
                                                                        src={product.mainImageUrl}
                                                                        alt={product.title ?? undefined}
                                                                        className="w-10 h-10 rounded object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center">
                                                                        <span className="text-gray-400 text-xs">No img</span>
                                                                    </div>
                                                                )}
                                                                <span className="text-[#1f2937] text-sm font-medium leading-normal max-w-[200px] truncate">
                                                                    {product.title}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {product.categoryName || 'N/A'}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {getListingType(product)}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {product.sellerFirstName} {product.sellerLastName}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {product.createdAt ? formatDate(product.createdAt) : 'N/A'}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyles(product.status || 'ACTIVE')}`}>
                                                                {product.status || 'ACTIVE'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-x-2">
                                                                <button
                                                                    className="px-3 py-1.5 rounded-md text-sm font-medium leading-normal bg-white border border-[#e0e1c6] hover:bg-gray-50 text-[#1f2937]"
                                                                    onClick={() => {
                                                                        setSelectedProductId(product.id);
                                                                        setIsModalOpen(true);
                                                                    }}
                                                                >
                                                                    View
                                                                </button>
                                                                <button
                                                                    className="px-3 py-1.5 rounded-md text-sm font-medium leading-normal bg-red-600 text-white hover:bg-red-700"
                                                                    onClick={() => handleDelete(product.id)}
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-4 mt-4">
                                    <button
                                        onClick={() => setPage(p => Math.max(0, p - 1))}
                                        disabled={page === 0}
                                        className="px-4 py-2 rounded-lg border border-[#e0e1c6] bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>
                                    <span className="text-sm text-[#6b7280]">
                                        Page {page + 1} of {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                        disabled={page >= totalPages - 1}
                                        className="px-4 py-2 rounded-lg border border-[#e0e1c6] bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            <link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

            {/* Product Detail Modal */}
            <ProductDetailModal
                productId={selectedProductId}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedProductId(null);
                }}
            />
        </div>
    );
}