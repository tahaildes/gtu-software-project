import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface AdminSidebarProps {
    activePage?: 'dashboard' | 'products' | 'users' | 'complaints';
}

export default function AdminSidebar({ activePage }: AdminSidebarProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();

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

    return (
        <aside className="flex w-64 flex-col gap-y-6 border-r border-[#e0e1c6] bg-white p-4">
            {/* Header */}
            <div className="flex items-center gap-3">
                <img
                    src="/default-avatar.png"
                    alt="Admin"
                    className="rounded-full size-10 object-cover"
                />
                <div className="flex flex-col">
                    <h1 className="text-[#1f2937] text-base font-medium leading-normal">Admin Panel</h1>
                    <p className="text-[#6b7280] text-sm font-normal leading-normal">campuslink@gtu.edu.tr</p>
                </div>
            </div>

            {/* Main Navigation */}
            <nav className="flex flex-col gap-2 flex-1">
                {navItems.map((item) => {
                    const isActive = currentPage === item.id;
                    return (
                        <a
                            key={item.id}
                            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${isActive
                                ? 'bg-[#558f9e]/20'
                                : 'text-[#6b7280] hover:bg-[#e0e1c6]'
                                }`}
                            href={item.href}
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
                        </a>
                    );
                })}
            </nav>

            {/* Bottom Navigation */}
            <div className="flex flex-col gap-1">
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
