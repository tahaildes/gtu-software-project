import { useState } from 'react';
import Header from "../components/Header";
import ProfileCard from '../components/ProfileCard';
import ProfileTabs from '../components/ProfileTabs';
import { useAuth } from '../hooks/useAuth';
import MyBidsContent from '../components/profile/MyBidsContent';
import MyListingsContent from '../components/profile/MyListingsContent';
import FavoritesContent from '../components/profile/FavoritesContent';
import SettingsContent from '../components/profile/SettingsContent';

type TabType = 'My Listings' | 'Favorites' | 'My Bids' | 'Settings';

export default function ProfilePage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('My Bids');

    const tabs: TabType[] = ['My Listings', 'Favorites', 'My Bids', 'Settings'];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'My Listings':
                return <MyListingsContent />;
            case 'Favorites':
                return <FavoritesContent />;
            case 'My Bids':
                return <MyBidsContent />;
            case 'Settings':
                return <SettingsContent />;
            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#f9f9f9] dark:bg-[#1a2528] font-[Public_Sans] text-gray-800 dark:text-gray-200">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;700;900&display=swap');
                @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined');
            `}</style>

            {/* Header */}
            <Header searchDisabled={true} />

            {/* Main Content */}
            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="max-w-4xl mx-auto">
                    {/* Profile Card */}
                    <ProfileCard
                        user={user ?? undefined}
                        onEditProfile={() => setActiveTab('Settings')}
                        onEditPhoto={() => alert('Edit Photo')}
                    />

                    {/* Tabs */}
                    <ProfileTabs
                        tabs={tabs}
                        activeTab={activeTab}
                        onTabChange={(tab) => setActiveTab(tab as TabType)}
                    />

                    {/* Tab Content */}
                    {renderTabContent()}
                </div>
            </main>
        </div>
    );
}
