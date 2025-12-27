import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface AdminSidebarProps {
    activePage?: 'dashboard' | 'products' | 'users' | 'complaints';
}

export default function AdminSidebar({ activePage }: AdminSidebarProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    // Auto-detect active page from URL if not provided
    const currentPage = activePage || (() => {
        const path = location.pathname;
        if (path.includes('/admin/products')) return 'products';
        if (path.includes('/admin/users')) return 'users';
        if (path.includes('/admin/complaints')) return 'complaints';
        return 'dashboard';
    })();

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: '/admin' },
        { id: 'products', label: 'Products', icon: 'inventory_2', href: '/admin/products' },
        { id: 'users', label: 'Users', icon: 'group', href: '/admin/users' },
        { id: 'complaints', label: 'Complaints', icon: 'error', href: '/admin/complaints' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Get user initials for avatar fallback
    const getUserInitials = () => {
        if (!user?.fullName) return 'AD';
        const names = user.fullName.split(' ');
        if (names.length >= 2) {
            return `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
        }
        return names[0].charAt(0).toUpperCase();
    };

    return (
        <aside className="flex w-64 flex-col gap-y-6 border-r border-[#e0e1c6] bg-white p-4">
            {/* Header */}
            <div className="flex items-center gap-3">
                {user?.profilePhotoUrl ? (
                    <img
                        src={user.profilePhotoUrl}
                        alt={user.fullName || 'Admin'}
                        className="rounded-full size-10 object-cover border-2 border-[#558f9e]/30"
                    />
                ) : (
                    <div className="rounded-full size-10 bg-[#558f9e]/20 flex items-center justify-center text-[#558f9e] font-semibold text-sm">
                        {getUserInitials()}
                    </div>
                )}
                <div className="flex flex-col">
                    <h1 className="text-[#1f2937] text-base font-medium leading-normal">
                        {user?.fullName || 'Admin Panel'}
                    </h1>
                    <p className="text-[#6b7280] text-sm font-normal leading-normal truncate max-w-[160px]">
                        {user?.email || 'admin@gtu.edu.tr'}
                    </p>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="flex flex-col gap-2 flex-1">
                {navItems.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                        <Link
                            key={item.id}
                            to={item.href}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive
                                ? 'bg-[#558f9e]/20'
                                : 'text-[#6b7280] hover:bg-[#e0e1c6]'
                                }`}
                        >
                            <span
                                className={`material-symbols-outlined ${isActive ? 'text-[#558f9e]' : 'text-[#1f2937]'}`}
                                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                            >
                                {item.icon}
                            </span>
                            <p className={`text-sm font-medium leading-normal ${isActive ? 'text-[#558f9e]' : 'text-[#1f2937]'}`}>
                                {item.label}
                            </p>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Navigation */}
            <div className="flex flex-col gap-1">
                <Link
                    to="/"
                    className="flex items-center gap-3 px-3 py-2 text-[#6b7280] hover:bg-[#e0e1c6] rounded-lg transition-colors"
                >
                    <span className="material-symbols-outlined text-[#1f2937]">home</span>
                    <p className="text-sm font-medium leading-normal text-[#1f2937]">Go to Site</p>
                </Link>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-2 text-[#6b7280] hover:bg-[#e0e1c6] rounded-lg transition-colors w-full text-left"
                >
                    <span className="material-symbols-outlined text-[#1f2937]">logout</span>
                    <p className="text-sm font-medium leading-normal text-[#1f2937]">Logout</p>
                </button>
            </div>
        </aside>
    );
}

