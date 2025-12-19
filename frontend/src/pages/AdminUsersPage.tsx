import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { searchUsers, updateUserStatus, type AdminUserResponse, type PageResponse } from '../api/userService';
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
            setUsers(response.content || []);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);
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

    const handleDeactivate = async (user: AdminUserResponse) => {
        const action = user.isActive ? 'deactivate' : 'activate';
        if (!confirm(`Are you sure you want to ${action} this user?`)) return;

        try {
            await updateUserStatus(user.id, user.firstName, user.lastName, user.department || '', !user.isActive);
            fetchUsers(); // Refresh list
        } catch (err) {
            console.error(`Failed to ${action} user:`, err);
            alert(`Failed to ${action} user. Please try again.`);
        }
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
                                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${user.isActive
                                                                ? 'bg-[#b2c89d]/50 text-green-800'
                                                                : 'bg-yellow-100 text-yellow-800'
                                                                }`}>
                                                                {user.isActive ? 'Active' : 'Inactive'}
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
                                                                <button
                                                                    className={`px-3 py-1.5 rounded-md text-sm font-medium leading-normal ${user.isActive
                                                                        ? 'bg-red-600 text-white hover:bg-red-700'
                                                                        : 'bg-green-600 text-white hover:bg-green-700'
                                                                        }`}
                                                                    onClick={() => handleDeactivate(user)}
                                                                >
                                                                    {user.isActive ? 'Deactivate' : 'Activate'}
                                                                </button>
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
        </div>
    );
}