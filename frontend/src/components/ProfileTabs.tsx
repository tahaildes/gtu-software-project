// ProfileTabs.tsx
interface ProfileTabsProps {
    tabs: string[];
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export default function ProfileTabs({ tabs, activeTab, onTabChange }: ProfileTabsProps) {
    return (
        <div className="mb-8">
            <div className="border-b" style={{borderColor: '#b2c89d'}}>
                <nav className="-mb-px flex space-x-6 overflow-x-auto">
                    {tabs.map((tab) => (
                        <a
                            key={tab}
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                onTabChange(tab);
                            }}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === tab
                                    ? 'border-[#558f9e] text-[#558f9e]'
                                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-[#b2c89d]'
                            }`}
                        >
                            {tab}
                        </a>
                    ))}
                </nav>
            </div>
        </div>
    );
}