import { X, Mail, Building2, Calendar, Award, User } from 'lucide-react';
import { type AdminUserResponse } from '../api/userService';

interface UserDetailModalProps {
    user: AdminUserResponse | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function UserDetailModal({ user, isOpen, onClose }: UserDetailModalProps) {
    if (!isOpen || !user) return null;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#558f9e] to-[#6ba5b4] p-6 text-white">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1 hover:bg-white/20 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex items-center gap-4">
                        {user.profilePhotoUrl ? (
                            <img
                                src={user.profilePhotoUrl}
                                alt={`${user.firstName} ${user.lastName}`}
                                className="w-20 h-20 rounded-full object-cover border-4 border-white/30"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold border-4 border-white/30">
                                {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                            </div>
                        )}
                        <div>
                            <h2 className="text-xl font-bold">{user.firstName} {user.lastName}</h2>
                            <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${user.isActive
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                                }`}>
                                {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Email */}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#558f9e]/10 rounded-lg">
                            <Mail size={18} className="text-[#558f9e]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Email</p>
                            <p className="text-sm font-medium text-gray-900">{user.email}</p>
                        </div>
                    </div>

                    {/* Department */}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#558f9e]/10 rounded-lg">
                            <Building2 size={18} className="text-[#558f9e]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Department</p>
                            <p className="text-sm font-medium text-gray-900">{user.department || 'Not specified'}</p>
                        </div>
                    </div>

                    {/* Member Since */}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#558f9e]/10 rounded-lg">
                            <Calendar size={18} className="text-[#558f9e]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Member Since</p>
                            <p className="text-sm font-medium text-gray-900">
                                {user.createdAt ? formatDate(user.createdAt) : 'Unknown'}
                            </p>
                        </div>
                    </div>

                    {/* Donation Points */}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#558f9e]/10 rounded-lg">
                            <Award size={18} className="text-[#558f9e]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Donation Points</p>
                            <p className="text-sm font-medium text-gray-900">{user.donationPoints ?? 0}</p>
                        </div>
                    </div>

                    {/* User ID */}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#558f9e]/10 rounded-lg">
                            <User size={18} className="text-[#558f9e]" />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">User ID</p>
                            <p className="text-sm font-medium text-gray-900">#{user.id}</p>
                        </div>
                    </div>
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
