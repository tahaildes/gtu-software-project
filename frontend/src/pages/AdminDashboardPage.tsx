import { useState, useEffect, useCallback } from 'react';
import { ArrowUpRight, TrendingUp, TrendingDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { useAuth } from '../hooks/useAuth';
import { searchProducts, type SearchResponse } from '../api/productsService';
import { searchUsers, type PageResponse, type AdminUserResponse } from '../api/userService';
import { getAdminStats } from '../api/statsService';
import type { ProductDto } from '../types/ProductDto';

interface DashboardStats {
    totalListings: number;
    totalUsers: number;
    pendingComplaints: number;
    listingsChange: number;
    usersChange: number;
    complaintsChange: number;
}

// Skeleton component for reusable skeleton elements
function Skeleton({ className }: { className?: string }) {
    return (
        <div className={`animate-pulse bg-[#e0e1c6]/50 rounded ${className}`} />
    );
}

// Skeleton for stat cards - shows title but skeleton for data
function StatCardSkeleton({ title, href }: { title: string; href: string }) {
    const navigate = useNavigate();
    return (
        <div className="bg-white rounded-xl border border-[#e0e1c6] p-5">
            <div className="flex items-start justify-between mb-4">
                <h3 className="text-[#1f2937] text-base font-medium">
                    {title}
                </h3>
                <button
                    onClick={() => navigate(href)}
                    className="p-1.5 rounded-lg hover:bg-[#558f9e]/10 transition-colors text-[#6b7280] hover:text-[#558f9e]"
                    title={`Go to ${title}`}
                >
                    <ArrowUpRight size={20} />
                </button>
            </div>
            <div className="flex items-baseline gap-3">
                <Skeleton className="h-10 w-20" />
                <Skeleton className="h-5 w-16" />
            </div>
        </div>
    );
}

// Skeleton for table rows
function TableRowSkeleton() {
    return (
        <tr className="border-b border-[#e0e1c6] last:border-b-0">
            <td className="py-3 px-2">
                <Skeleton className="h-4 w-40" />
            </td>
            <td className="py-3 px-2">
                <Skeleton className="h-4 w-24" />
            </td>
            <td className="py-3 px-2">
                <Skeleton className="h-4 w-16" />
            </td>
            <td className="py-3 px-2">
                <Skeleton className="h-4 w-20" />
            </td>
        </tr>
    );
}

// Skeleton for user registration items
function UserItemSkeleton() {
    return (
        <div className="flex items-center gap-3">
            <Skeleton className="w-10 h-10 rounded-full" />
            <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
            </div>
        </div>
    );
}

export default function AdminDashboardPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats>({
        totalListings: 0,
        totalUsers: 0,
        pendingComplaints: 0,
        listingsChange: 0,
        usersChange: 0,
        complaintsChange: 0,
    });
    const [recentListings, setRecentListings] = useState<ProductDto[]>([]);
    const [recentUsers, setRecentUsers] = useState<AdminUserResponse[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch stats from dedicated endpoint (includes weekly changes)
            const statsResponse = await getAdminStats();
            setStats({
                totalListings: statsResponse.totalListings,
                totalUsers: statsResponse.totalUsers,
                pendingComplaints: statsResponse.pendingComplaints,
                listingsChange: statsResponse.listingsChange,
                usersChange: statsResponse.usersChange,
                complaintsChange: statsResponse.complaintsChange,
            });

            // Fetch recent listings for the table
            const productsResponse: SearchResponse<ProductDto> = await searchProducts({
                pageNo: 0,
                pageSize: 5,
                sort: 'createdAt,desc',
                'status.eq': 'ACTIVE',
            });

            // Fetch recent users for the list
            const usersResponse: PageResponse<AdminUserResponse> = await searchUsers({
                pageNo: 0,
                pageSize: 5,
                sort: 'createdAt,desc',
            });

            setRecentListings(productsResponse.content);
            setRecentUsers(usersResponse.content);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).replaceAll('/', '-');
    };

    const getListingType = (product: ProductDto) => {
        if (product.listingType === 'AUCTION') return 'Auction';
        if (product.listingType === 'DONATION') return 'Donation';
        if (product.isFree) return 'Donation';
        return 'Sale';
    };

    // Get first name from fullName
    const getFirstName = () => {
        if (!user?.fullName) return 'Admin';
        return user.fullName.split(' ')[0];
    };

    const statCards = [
        {
            id: 'listings',
            title: 'Total Active Listings',
            value: stats.totalListings.toLocaleString(),
            change: stats.listingsChange,
            isPositive: stats.listingsChange >= 0,
            href: '/admin/products',
        },
        {
            id: 'users',
            title: 'Total Registered Users',
            value: stats.totalUsers.toLocaleString(),
            change: stats.usersChange,
            isPositive: stats.usersChange >= 0,
            href: '/admin/users',
        },
        {
            id: 'complaints',
            title: 'Pending Complaints',
            value: stats.pendingComplaints.toString(),
            change: stats.complaintsChange,
            isPositive: stats.complaintsChange <= 0, // Less complaints is good
            href: '/admin/complaints',
        },
    ];

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-[#f9f9f9] overflow-x-hidden font-['Public_Sans']">
            <div className="flex flex-1">
                {/* Sidebar */}
                <AdminSidebar activePage="dashboard" />

                {/* Main Content */}
                <main className="flex-1 p-8 bg-[#f9f9f9]">
                    <div className="mx-auto max-w-7xl">
                        {/* Header */}
                        <div className="flex flex-col gap-2 mb-8">
                            <h1 className="text-[#1f2937] text-3xl font-bold tracking-tight">CampusLink Dashboard</h1>
                            <p className="text-[#6b7280] text-base font-normal leading-normal">
                                Welcome back, {getFirstName()}! Here's a summary of platform activity.
                            </p>
                        </div>

                        {/* Stat Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            {loading ? (
                                <>
                                    <StatCardSkeleton title="Total Active Listings" href="/admin/products" />
                                    <StatCardSkeleton title="Total Registered Users" href="/admin/users" />
                                    <StatCardSkeleton title="Pending Complaints" href="/admin/complaints" />
                                </>
                            ) : (
                                statCards.map((card) => (
                                    <div
                                        key={card.id}
                                        className="bg-white rounded-xl border border-[#e0e1c6] p-5 relative"
                                    >
                                        <div className="flex items-start justify-between mb-4">
                                            <h3 className="text-[#1f2937] text-base font-medium">
                                                {card.title}
                                            </h3>
                                            <button
                                                onClick={() => navigate(card.href)}
                                                className="p-1.5 rounded-lg hover:bg-[#558f9e]/10 transition-colors text-[#6b7280] hover:text-[#558f9e]"
                                                title={`Go to ${card.title}`}
                                            >
                                                <ArrowUpRight size={20} />
                                            </button>
                                        </div>
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-[#1f2937] text-4xl font-bold">
                                                {card.value}
                                            </span>
                                            <div className={`flex items-center gap-1 text-sm font-medium ${card.isPositive ? 'text-green-600' : 'text-red-500'
                                                }`}>
                                                {card.isPositive ? (
                                                    <TrendingUp size={16} />
                                                ) : (
                                                    <TrendingDown size={16} />
                                                )}
                                                <span>
                                                    {card.isPositive && card.change > 0 ? '+' : ''}
                                                    {card.change}%
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Recent Activity Sections */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {/* Recent Listings - Takes 2 columns */}
                            <div className="lg:col-span-2 bg-white rounded-xl border border-[#e0e1c6] p-5">
                                <h2 className="text-[#1f2937] text-lg font-semibold mb-4">Recent Listings</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-[#e0e1c6]">
                                                <th className="text-left py-3 px-2 text-[#6b7280] text-sm font-medium">Product</th>
                                                <th className="text-left py-3 px-2 text-[#6b7280] text-sm font-medium">Seller</th>
                                                <th className="text-left py-3 px-2 text-[#6b7280] text-sm font-medium">Type</th>
                                                <th className="text-left py-3 px-2 text-[#6b7280] text-sm font-medium">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <>
                                                    <TableRowSkeleton />
                                                    <TableRowSkeleton />
                                                    <TableRowSkeleton />
                                                    <TableRowSkeleton />
                                                    <TableRowSkeleton />
                                                </>
                                            ) : recentListings.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="py-8 text-center text-[#6b7280]">
                                                        No recent listings found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                recentListings.map((product) => (
                                                    <tr key={product.id} className="border-b border-[#e0e1c6] last:border-b-0">
                                                        <td className="py-3 px-2">
                                                            <span className="text-[#1f2937] text-sm font-medium">
                                                                {product.title}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-2">
                                                            <span className="text-[#6b7280] text-sm">
                                                                {product.sellerFirstName} {product.sellerLastName}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-2">
                                                            <span className="text-[#6b7280] text-sm">
                                                                {getListingType(product)}
                                                            </span>
                                                        </td>
                                                        <td className="py-3 px-2">
                                                            <span className="text-[#6b7280] text-sm">
                                                                {product.createdAt ? formatDate(product.createdAt) : '-'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Recent User Registrations - Takes 1 column */}
                            <div className="bg-white rounded-xl border border-[#e0e1c6] p-5">
                                <h2 className="text-[#1f2937] text-lg font-semibold mb-4">Recent User Registrations</h2>
                                <div className="space-y-4">
                                    {loading ? (
                                        <>
                                            <UserItemSkeleton />
                                            <UserItemSkeleton />
                                            <UserItemSkeleton />
                                            <UserItemSkeleton />
                                            <UserItemSkeleton />
                                        </>
                                    ) : recentUsers.length === 0 ? (
                                        <div className="py-8 text-center text-[#6b7280]">
                                            No recent registrations found.
                                        </div>
                                    ) : (
                                        recentUsers.map((user) => (
                                            <div key={user.id} className="flex items-center gap-3">
                                                {user.profilePhotoUrl ? (
                                                    <img
                                                        src={user.profilePhotoUrl}
                                                        alt={`${user.firstName} ${user.lastName}`}
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-10 h-10 rounded-full bg-[#e0e1c6] flex items-center justify-center text-[#6b7280] font-medium text-sm">
                                                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                                    </div>
                                                )}
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-[#1f2937] text-sm font-medium truncate">
                                                        {user.firstName} {user.lastName}
                                                    </span>
                                                    <span className="text-[#6b7280] text-xs truncate">
                                                        {user.email}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        </div>
    );
}
