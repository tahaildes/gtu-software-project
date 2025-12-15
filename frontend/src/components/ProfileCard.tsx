import React from 'react';
import type { User } from "../types/user";


interface ProfileCardProps {
    user?: User | null;
    onEditProfile?: () => void;
    onEditPhoto?: () => void;
}

const ProfileCard: React.FC<ProfileCardProps> = ({
                                                     user,
                                                     onEditProfile,
                                                     onEditPhoto
                                                 }) => {
    // Varsayılan değerler
    const displayName = user?.fullName || 'Kullanıcı';
    const displayDepartment = user?.department || 'Bölüm belirtilmemiş';
    const displayMemberSince = user?.memberSince || new Date().getFullYear();
    const displayDonationPoints = user?.donationPoints ?? 0;
    const displayPhoto = user?.profilePhotoUrl || 'https://via.placeholder.com/128?text=User';

    return (
        <div
            className="bg-white dark:bg-gray-900/50 rounded-xl shadow-md overflow-hidden p-6 md:p-8"
            style={{boxShadow: '0 4px 6px -1px #b2c89d, 0 2px 4px -2px #b2c89d'}}
        >
            <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8">
                {/* Profile Photo */}
                <div className="relative">
                    <div
                        className="w-32 h-32 rounded-full bg-cover bg-center ring-4 ring-white dark:ring-gray-900/50"
                        style={{backgroundImage: `url("${displayPhoto}")`}}
                    ></div>
                    <button
                        onClick={onEditPhoto}
                        className="absolute bottom-1 right-1 bg-[#558f9e] text-white rounded-full p-2 hover:bg-[#469088] transition-all"
                        aria-label="Edit profile photo"
                    >
                        <span className="material-symbols-outlined text-base">edit</span>
                    </button>
                </div>

                {/* User Info */}
                <div className="text-center md:text-left flex-grow">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{displayName}</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">{displayDepartment}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500">Member since {displayMemberSince}</p>
                    <button
                        onClick={onEditProfile}
                        className="mt-4 bg-[#558f9e]/10 dark:bg-[#558f9e]/20 text-[#558f9e] font-bold py-2 px-4 rounded hover:bg-[#469088]/20 dark:hover:bg-[#469088]/30 transition-colors text-sm hover:text-[#469088]"
                    >
                        Edit Profile
                    </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                    <div className="bg-[#f9f9f9] dark:bg-[#1a2528] p-4 rounded-lg text-center">
                        <p className="text-3xl font-bold text-[#558f9e]">{displayDonationPoints}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Donation Score</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileCard;