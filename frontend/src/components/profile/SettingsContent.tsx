import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, deleteAccount, getMe } from '../../api/userService';

interface FormData {
    firstName: string;
    lastName: string;
    email: string;
    faculty: string;
    classYear: string;
    phone: string;
}

interface PasswordData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

interface Notifications {
    bids: boolean;
    sold: boolean;
    announcements: boolean;
}

export default function SettingsContent() {
    const { user, logout, updateUser } = useAuth();

    const [formData, setFormData] = useState<FormData>({
        firstName: user?.fullName?.split(' ')[0] || '',
        lastName: user?.fullName?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        faculty: user?.department || '',
        classYear: '',
        phone: '',
    });

    const [profileLoading, setProfileLoading] = useState(true);

    // Sayfa açılınca /users/me'den güncel verileri çek (telefon numarası dahil)
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const profile = await getMe();
                setFormData(prev => ({
                    ...prev,
                    firstName: profile.fullName?.split(' ')[0] || prev.firstName,
                    lastName: profile.fullName?.split(' ').slice(1).join(' ') || prev.lastName,
                    email: profile.email || prev.email,
                    faculty: profile.department || prev.faculty,
                    phone: profile.phoneNumber || '',
                }));
            } catch (error) {
                console.error('Failed to fetch profile:', error);
            } finally {
                setProfileLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const [passwordData, setPasswordData] = useState<PasswordData>({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [notifications, setNotifications] = useState<Notifications>({
        bids: true,
        sold: true,
        announcements: false,
    });

    const [saving, setSaving] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setPasswordData(prev => ({ ...prev, [id]: value }));
    };

    const handleNotificationToggle = (key: keyof Notifications) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleProfileSubmit = async () => {
        if (!user?.userId) {
            alert('Kullanıcı bilgisi bulunamadı!');
            return;
        }
        setSaving(true);
        try {
            await updateProfile({
                id: user.userId,
                firstName: formData.firstName,
                lastName: formData.lastName,
                department: formData.faculty,
                classLevel: formData.classYear || undefined,
                phoneNumber: formData.phone || undefined,
            });
            // Frontend state'ini de güncelle
            updateUser({
                fullName: `${formData.firstName} ${formData.lastName}`,
                department: formData.faculty,
            });
            alert('Profil bilgileri güncellendi!');
        } catch (error) {
            console.error('Failed to save profile:', error);
            alert('Profil güncellenirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert('Yeni şifreler eşleşmiyor!');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            alert('Şifre en az 6 karakter olmalıdır!');
            return;
        }
        setSaving(true);
        try {
            // TODO: Backend'de şifre değiştirme endpoint'i eklenince aktif edilecek
            console.log('Updating password');
            alert('Şifre güncellendi!');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            console.error('Failed to update password:', error);
            alert('Şifre güncellenirken hata oluştu.');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!user?.userId) {
            alert('Kullanıcı bilgisi bulunamadı!');
            return;
        }
        if (confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
            try {
                await deleteAccount(user.userId);
                alert('Hesabınız silindi.');
                logout();
            } catch (error) {
                console.error('Failed to delete account:', error);
                alert('Hesap silinirken hata oluştu.');
            }
        }
    };

    return (
        <div className="space-y-8">
            {/* Profile Information */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6" style={{ backgroundColor: '#f9f9f9' }}>
                <h2 className="text-xl font-bold text-[#558f9e] dark:text-[#b2c89d] mb-4">Profile Information</h2>
                {profileLoading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#558f9e]"></div>
                        <span className="ml-2 text-gray-500">Yükleniyor...</span>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="firstName">First Name</label>
                                <input
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                    id="firstName"
                                    type="text"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="lastName">Last Name</label>
                                <input
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                    id="lastName"
                                    type="text"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">Email Address</label>
                                <input
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-white shadow-sm sm:text-sm p-2 border cursor-not-allowed"
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    disabled
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="faculty">Department</label>
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                    id="faculty"
                                    value={formData.faculty}
                                    onChange={(e) => setFormData(prev => ({ ...prev, faculty: e.target.value }))}
                                >
                                    <option value="">Select Department</option>

                                    {/* Engineering Faculty */}
                                    <optgroup label="Engineering">
                                        <option value="Aeronautical Engineering">Aeronautical Engineering</option>
                                        <option value="Bioengineering">Bioengineering</option>
                                        <option value="Chemical Engineering">Chemical Engineering</option>
                                        <option value="Civil Engineering">Civil Engineering</option>
                                        <option value="Computer Engineering">Computer Engineering</option>
                                        <option value="Electronics Engineering">Electronics Engineering</option>
                                        <option value="Environmental Engineering">Environmental Engineering</option>
                                        <option value="Geomatics Engineering">Geomatics Engineering</option>
                                        <option value="Industrial Engineering">Industrial Engineering</option>
                                        <option value="Materials Science and Engineering">Materials Science and Engineering</option>
                                        <option value="Mechanical Engineering">Mechanical Engineering</option>
                                    </optgroup>

                                    {/* Science Faculty */}
                                    <optgroup label="Science">
                                        <option value="Chemistry">Chemistry</option>
                                        <option value="Data Science and Analytics">Data Science and Analytics</option>
                                        <option value="Mathematics">Mathematics</option>
                                        <option value="Molecular Biology and Genetics">Molecular Biology and Genetics</option>
                                        <option value="Physics">Physics</option>
                                    </optgroup>

                                    {/* Business Administration Faculty */}
                                    <optgroup label="Business Administration">
                                        <option value="Business Administration">Business Administration</option>
                                        <option value="Economics">Economics</option>
                                        <option value="Management Information Systems">Management Information Systems</option>
                                    </optgroup>

                                    {/* Architecture Faculty */}
                                    <optgroup label="Architecture">
                                        <option value="Architecture">Architecture</option>
                                        <option value="Industrial Design">Industrial Design</option>
                                        <option value="Urban and Regional Planning">Urban and Regional Planning</option>
                                    </optgroup>
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="classYear">Class Year</label>
                                <select
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                    id="classYear"
                                    value={formData.classYear}
                                    onChange={(e) => setFormData(prev => ({ ...prev, classYear: e.target.value }))}
                                >
                                    <option value="">Select Year</option>
                                    <option value="Preparatory">Preparatory (English Prep)</option>
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year</option>
                                    <option value="Extension">Extension Year</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="phone">Phone Number</label>
                                <input
                                    className="mt-1 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                    id="phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button
                                className="bg-[#469088] text-white font-bold py-2 px-4 rounded hover:bg-[#558f9e] transition-colors text-sm disabled:opacity-50"
                                onClick={handleProfileSubmit}
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Security */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6" style={{ backgroundColor: '#f9f9f9' }}>
                <h2 className="text-xl font-bold text-[#558f9e] dark:text-[#b2c89d] mb-4">Security</h2>
                <div className="space-y-4">
                    <div>
                        <h3 className="font-medium text-gray-800 dark:text-gray-200">Change Password</h3>
                        <div className="mt-2 space-y-4">
                            <input
                                className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                placeholder="Current Password"
                                type="password"
                                id="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                            />
                            <input
                                className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                placeholder="New Password"
                                type="password"
                                id="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                            />
                            <input
                                className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                placeholder="Confirm New Password"
                                type="password"
                                id="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                            />
                            <div className="flex justify-end">
                                <button
                                    className="bg-[#469088] text-white font-bold py-2 px-4 rounded hover:bg-[#558f9e] transition-colors text-sm disabled:opacity-50"
                                    onClick={handlePasswordSubmit}
                                    disabled={saving}
                                >
                                    {saving ? 'Updating...' : 'Update Password'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6" style={{ backgroundColor: '#f9f9f9' }}>
                <h2 className="text-xl font-bold text-[#558f9e] dark:text-[#b2c89d] mb-4">Notification Preferences</h2>
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Bids on your items</span>
                        <button
                            onClick={() => handleNotificationToggle('bids')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.bids ? 'bg-[#469088]' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.bids ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Item sold</span>
                        <button
                            onClick={() => handleNotificationToggle('sold')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.sold ? 'bg-[#469088]' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.sold ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Platform announcements</span>
                        <button
                            onClick={() => handleNotificationToggle('announcements')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${notifications.announcements ? 'bg-[#469088]' : 'bg-gray-300'
                                }`}
                        >
                            <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${notifications.announcements ? 'translate-x-6' : 'translate-x-1'
                                    }`}
                            />
                        </button>
                    </div>
                </div>
            </div>

            {/* Delete Account */}
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 rounded-r-lg p-4">
                <div className="flex">
                    <div className="flex-shrink-0">
                        <span className="material-symbols-outlined text-red-500">warning</span>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-sm font-medium text-red-800 dark:text-red-300">Delete Account</h3>
                        <div className="mt-2 text-sm text-red-700 dark:text-red-400">
                            <p>Once you delete your account, there is no going back. All your data, including listings, bids, and reviews will be permanently removed. Please be certain.</p>
                        </div>
                        <div className="mt-4">
                            <button
                                className="bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700 transition-colors text-sm"
                                onClick={handleDeleteAccount}
                            >
                                Delete My Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
