import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { searchUsers, banUser, checkUserBanStatus, unbanUser, type AdminUserResponse, type PageResponse, type BanDuration } from '../api/userService';
import AdminSidebar from '../components/AdminSidebar';
import UserDetailModal from '../components/UserDetailModal';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUserResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [selectedUser, setSelectedUser] = useState<AdminUserResponse | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const pageSize = 10;

    // Ban modal state
    const [isBanModalOpen, setIsBanModalOpen] = useState(false);
    const [userToBan, setUserToBan] = useState<AdminUserResponse | null>(null);
    const [banReason, setBanReason] = useState('');
    const [banDuration, setBanDuration] = useState<BanDuration>('PERMANENT');
    const [banLoading, setBanLoading] = useState(false);

    // Ban status map: userId -> isBanned
    const [banStatusMap, setBanStatusMap] = useState<Record<number, boolean>>({});

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const filters: Record<string, unknown> = {
                pageNo: page,
                pageSize: pageSize,
                sort: 'createdAt,desc'
            };

            // Add search filter if query exists - use email.ilike which searches email field
            // Backend's ilike does partial matching, so this will find users by email
            if (searchQuery.trim()) {
                filters['email.ilike'] = searchQuery.trim();
            }

            const response: PageResponse<AdminUserResponse> = await searchUsers(filters);
            const userList = response.content || [];
            setUsers(userList);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);

            // Fetch ban status for each user
            const banStatuses: Record<number, boolean> = {};
            await Promise.all(
                userList.map(async (user) => {
                    try {
                        const status = await checkUserBanStatus(user.id);
                        banStatuses[user.id] = status.isBanned;
                    } catch {
                        banStatuses[user.id] = false;
                    }
                })
            );
            setBanStatusMap(banStatuses);
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setError('Failed to load users. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [page, searchQuery]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(0); // Reset to first page on new search
        fetchUsers();
    };

    // Check if user is banned based on banStatusMap
    const isUserBanned = (userId: number): boolean => {
        return banStatusMap[userId] === true;
    };

    const handleBanToggle = async (user: AdminUserResponse) => {
        const isBanned = isUserBanned(user.id);

        if (!isBanned) {
            // User is not banned, open the ban modal to ban them
            setUserToBan(user);
            setBanReason('');
            setBanDuration('PERMANENT');
            setIsBanModalOpen(true);
        } else {
            // User is banned, unban them
            if (!confirm(`Are you sure you want to unban ${user.firstName} ${user.lastName}?`)) return;
            try {
                // We need to get the ban ID - for now, we'll search for active bans
                // This is a simplified approach - ideally the ban ID should be stored
                await unbanUserByUserId(user.id);
                fetchUsers(); // Refresh list
            } catch (err) {
                console.error('Failed to unban user:', err);
                alert('Failed to unban user. Please try again.');
            }
        }
    };

    // Helper function to unban a user by searching their active ban
    const unbanUserByUserId = async (userId: number) => {
        // Use the axios api instance which already handles auth
        const { default: api } = await import('../api/axios');

        // Search for active ban
        const response = await api.post('/user-bans/search', {
            'user.id.eq': userId,
            'isActive.bool': true,
            pageNo: 0,
            pageSize: 1
        });

        const data = response.data;
        if (data.content && data.content.length > 0) {
            const banId = data.content[0].id;
            await unbanUser(banId);
        } else {
            throw new Error('No active ban found');
        }
    };

    const handleBanSubmit = async () => {
        if (!userToBan) return;
        if (!banReason.trim()) {
            alert('Please provide a reason for the ban.');
            return;
        }

        setBanLoading(true);
        try {
            // Ban the user
            await banUser({
                userId: userToBan.id,
                reason: banReason.trim(),
                duration: banDuration
            });

            setIsBanModalOpen(false);
            setUserToBan(null);
            setBanReason('');
            fetchUsers(); // Refresh list to show updated status
        } catch (err) {
            console.error('Failed to ban user:', err);
            alert('Failed to ban user. Please try again.');
        } finally {
            setBanLoading(false);
        }
    };

    const closeBanModal = () => {
        setIsBanModalOpen(false);
        setUserToBan(null);
        setBanReason('');
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-[#f9f9f9] overflow-x-hidden font-['Public_Sans']">
            <div className="flex flex-1">
                {/* Sidebar */}
                <AdminSidebar activePage="users" />

                {/* Main Content */}
                <main className="flex-1 p-8 bg-[#f9f9f9]">
                    <div className="mx-auto max-w-7xl">
                        <div className="flex flex-wrap justify-between gap-3 mb-6">
                            <div className="flex flex-col gap-2">
                                <h1 className="text-[#1f2937] text-3xl font-bold tracking-tight">Manage Users</h1>
                                <p className="text-[#6b7280] text-base font-normal leading-normal">
                                    View, edit, and manage user accounts on the platform.
                                    {totalElements > 0 && <span className="ml-1">({totalElements} total users)</span>}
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
                                            placeholder="Search by email..."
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

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                                    {error}
                                    <button
                                        onClick={fetchUsers}
                                        className="ml-4 text-red-800 underline hover:no-underline"
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            <div className="overflow-hidden rounded-lg border border-[#e0e1c6] bg-white">
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="bg-gray-50">
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Name</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Department</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Member Since</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Donation Points</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Status</th>
                                                <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#e0e1c6]">
                                            {loading ? (
                                                <tr>
                                                    <td colSpan={6} className="px-4 py-8 text-center text-[#6b7280]">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <div className="animate-spin h-5 w-5 border-2 border-[#558f9e] border-t-transparent rounded-full"></div>
                                                            Loading users...
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : users.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="px-4 py-8 text-center text-[#6b7280]">
                                                        No users found.
                                                    </td>
                                                </tr>
                                            ) : (
                                                users.map((user) => (
                                                    <tr key={user.id} className="hover:bg-gray-50">
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-3">
                                                                {user.profilePhotoUrl ? (
                                                                    <img
                                                                        src={user.profilePhotoUrl}
                                                                        alt={`${user.firstName} ${user.lastName}`}
                                                                        className="w-8 h-8 rounded-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <div className="w-8 h-8 rounded-full bg-[#558f9e]/20 flex items-center justify-center text-[#558f9e] font-medium text-sm">
                                                                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                                                    </div>
                                                                )}
                                                                <div>
                                                                    <p className="text-[#1f2937] text-sm font-medium leading-normal">
                                                                        {user.firstName} {user.lastName}
                                                                    </p>
                                                                    <p className="text-[#6b7280] text-sm font-normal leading-normal">{user.email}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {user.department || '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {user.createdAt ? formatDate(user.createdAt) : '-'}
                                                        </td>
                                                        <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                                                            {user.donationPoints ?? 0}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${!isUserBanned(user.id)
                                                                ? 'bg-[#b2c89d]/50 text-green-800'
                                                                : 'bg-red-100 text-red-800'
                                                                }`}>
                                                                {isUserBanned(user.id) ? 'Banned' : 'Active'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-x-2">
                                                                <button
                                                                    className="px-3 py-1.5 rounded-md text-sm font-medium leading-normal bg-white border border-[#e0e1c6] hover:bg-gray-50 text-[#1f2937]"
                                                                    onClick={() => {
                                                                        setSelectedUser(user);
                                                                        setIsModalOpen(true);
                                                                    }}
                                                                >
                                                                    View
                                                                </button>
                                                                {user.role !== 'ADMIN' && (
                                                                    <button
                                                                        className={`px-3 py-1.5 rounded-md text-sm font-medium leading-normal ${!isUserBanned(user.id)
                                                                            ? 'bg-red-600 text-white hover:bg-red-700'
                                                                            : 'bg-green-600 text-white hover:bg-green-700'
                                                                            }`}
                                                                        onClick={() => handleBanToggle(user)}
                                                                    >
                                                                        {isUserBanned(user.id) ? 'Unban' : 'Ban'}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-between px-4 py-3 border-t border-[#e0e1c6]">
                                        <p className="text-sm text-[#6b7280]">
                                            Page {page + 1} of {totalPages}
                                        </p>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setPage(p => Math.max(0, p - 1))}
                                                disabled={page === 0}
                                                className="px-3 py-1.5 rounded-md text-sm font-medium bg-white border border-[#e0e1c6] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Previous
                                            </button>
                                            <button
                                                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                                disabled={page >= totalPages - 1}
                                                className="px-3 py-1.5 rounded-md text-sm font-medium bg-white border border-[#e0e1c6] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            <link href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" />
            <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />

            {/* User Detail Modal */}
            <UserDetailModal
                user={selectedUser}
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedUser(null);
                }}
            />

            {/* Ban User Modal */}
            {isBanModalOpen && userToBan && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeBanModal}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                        {/* Header with gradient */}
                        <div className="bg-gradient-to-r from-[#558f9e] to-[#6ba3b1] px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-bold text-white">
                                    Ban User
                                </h2>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {/* User info card */}
                            <div className="bg-[#f9f9f9] border border-[#e0e1c6] rounded-xl p-4 mb-5">
                                <div className="flex items-center gap-3">
                                    {userToBan.profilePhotoUrl ? (
                                        <img
                                            src={userToBan.profilePhotoUrl}
                                            alt={`${userToBan.firstName} ${userToBan.lastName}`}
                                            className="w-12 h-12 rounded-full object-cover border-2 border-[#558f9e]/30"
                                        />
                                    ) : (
                                        <div className="w-12 h-12 rounded-full bg-[#558f9e]/20 flex items-center justify-center text-[#558f9e] font-semibold text-lg">
                                            {userToBan.firstName?.charAt(0)}{userToBan.lastName?.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-[#1f2937] font-semibold">
                                            {userToBan.firstName} {userToBan.lastName}
                                        </p>
                                        <p className="text-[#6b7280] text-sm">{userToBan.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {/* Duration Select */}
                                <div>
                                    <label className="block text-sm font-semibold text-[#1f2937] mb-2">
                                        <span className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-[#558f9e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Ban Duration
                                        </span>
                                    </label>
                                    <select
                                        value={banDuration}
                                        onChange={(e) => setBanDuration(e.target.value as BanDuration)}
                                        className="w-full px-4 py-3 border-2 border-[#e0e1c6] rounded-xl bg-white focus:outline-none focus:border-[#558f9e] focus:ring-2 focus:ring-[#558f9e]/20 transition-all text-[#1f2937] font-medium"
                                    >
                                        <option value="ONE_DAY">🕐 1 Day</option>
                                        <option value="ONE_WEEK">📅 1 Week</option>
                                        <option value="ONE_MONTH">📆 1 Month</option>
                                        <option value="PERMANENT">⛔ Permanent</option>
                                    </select>
                                </div>

                                {/* Reason Textarea */}
                                <div>
                                    <label className="block text-sm font-semibold text-[#1f2937] mb-2">
                                        <span className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-[#558f9e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            Reason for Ban <span className="text-red-500">*</span>
                                        </span>
                                    </label>
                                    <textarea
                                        value={banReason}
                                        onChange={(e) => setBanReason(e.target.value)}
                                        placeholder="Please provide a reason for banning this user..."
                                        className="w-full px-4 py-3 border-2 border-[#e0e1c6] rounded-xl bg-white focus:outline-none focus:border-[#558f9e] focus:ring-2 focus:ring-[#558f9e]/20 transition-all min-h-[100px] resize-none text-[#1f2937] placeholder:text-[#9ca3af]"
                                        maxLength={500}
                                    />
                                    <div className="flex justify-between items-center mt-2">
                                        <p className="text-xs text-[#6b7280]">
                                            {!banReason.trim() && <span className="text-amber-600">⚠️ Required field</span>}
                                        </p>
                                        <p className="text-xs text-[#6b7280] font-medium">
                                            <span className={banReason.length > 450 ? 'text-amber-600' : ''}>{banReason.length}</span>/500
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer with buttons */}
                        <div className="bg-[#f9f9f9] border-t border-[#e0e1c6] px-6 py-4 flex justify-end gap-3">
                            <button
                                onClick={closeBanModal}
                                className="px-5 py-2.5 text-sm font-semibold text-[#1f2937] bg-white border-2 border-[#e0e1c6] rounded-xl hover:bg-gray-50 hover:border-[#558f9e]/50 transition-all disabled:opacity-50"
                                disabled={banLoading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBanSubmit}
                                disabled={banLoading || !banReason.trim()}
                                className="px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#558f9e] to-[#6ba3b1] rounded-xl hover:from-[#4a7d8a] hover:to-[#5a9199] shadow-lg shadow-[#558f9e]/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                            >
                                {banLoading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        Banning...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                        </svg>
                                        Ban User
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}