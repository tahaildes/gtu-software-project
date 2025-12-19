import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { updateProfile, deleteAccount, getMe } from '../../api/userService';
import { sendForgotCode, resetPasswordRequest } from '../../api/forgotService';
import { toast } from 'react-toastify';
import ConfirmModal from '../ConfirmModal';

interface FormData {
    firstName: string;
    lastName: string;
    email: string;
    faculty: string;
    classYear: string;
    phone: string;
}

interface PasswordData {
    verificationCode: string;
    newPassword: string;
    confirmPassword: string;
}

export default function SettingsContent() {
    const { user, logout, refreshUser } = useAuth();

    const [formData, setFormData] = useState<FormData>({
        firstName: user?.fullName?.split(' ')[0] || '',
        lastName: user?.fullName?.split(' ').slice(1).join(' ') || '',
        email: user?.email || '',
        faculty: user?.department || '',
        classYear: '',
        phone: '',
    });

    const [profileLoading, setProfileLoading] = useState(true);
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
                    classYear: profile.classLevel ? String(profile.classLevel) : prev.classYear,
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
        verificationCode: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [saving, setSaving] = useState(false);
    const [codeSent, setCodeSent] = useState(false);
    const [sendingCode, setSendingCode] = useState(false);
    const [codeCountdown, setCodeCountdown] = useState(0);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setPasswordData(prev => ({ ...prev, [id]: value }));
    };

    const handleProfileSubmit = async () => {
        if (!user?.userId) {
            alert('User information not found!');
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

            // Refresh user data from /me endpoint to update all components
            await refreshUser();

            alert('Profile information updated!');
        } catch (error) {
            console.error('Failed to save profile:', error);
            alert('An error occurred while updating profile.');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async () => {
        if (!codeSent) {
            alert('Please send the verification code first!');
            return;
        }
        if (!passwordData.verificationCode) {
            alert('Please enter the verification code!');
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert('New passwords do not match!');
            return;
        }
        if (passwordData.newPassword.length < 6) {
            alert('Password must be at least 6 characters!');
            return;
        }
        setSaving(true);
        try {
            await resetPasswordRequest(
                user?.email || '',
                passwordData.verificationCode,
                passwordData.newPassword
            );
            alert('Password updated successfully!');
            setPasswordData({ verificationCode: '', newPassword: '', confirmPassword: '' });
            setCodeSent(false);
        } catch (error: any) {
            console.error('Failed to update password:', error);
            alert(error.message || 'An error occurred while updating password.');
        } finally {
            setSaving(false);
        }
    };

    const handleSendCode = async () => {
        if (!user?.email) {
            alert('Email address not found!');
            return;
        }
        setSendingCode(true);
        try {
            await sendForgotCode(user.email);
            setCodeSent(true);
            setCodeCountdown(60);
            alert('Verification code sent to your email address!');
        } catch (error: any) {
            console.error('Failed to send code:', error);
            alert(error.message || 'An error occurred while sending code.');
        } finally {
            setSendingCode(false);
        }
    };

    // Countdown timer for resend code
    useEffect(() => {
        if (codeCountdown > 0) {
            const timer = setTimeout(() => setCodeCountdown(codeCountdown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [codeCountdown]);

    const handleDeleteAccount = async () => {
        if (!user?.userId) {
            toast.error('User information not found!');
            return;
        }

        try {
            await deleteAccount(user.userId);
            toast.success('Your account has been deleted.');
            logout();
        } catch (error: any) {
            console.error('Failed to delete account:', error);
            const errorMessage = error?.response?.data?.message || error?.message || 'An error occurred while deleting account.';

            // Check if the error is about active products
            if (errorMessage.includes('active products') || errorMessage.includes('delete your products') || error?.response?.status === 400) {
                toast.error('You cannot delete your account while you have active listings. Please delete or deactivate all your products first.', {
                    autoClose: 5000,
                });
            } else {
                toast.error(errorMessage);
            }
        } finally {
            setShowDeleteConfirm(false); // Close modal regardless of success/failure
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
                        <span className="ml-2 text-gray-500">Loading...</span>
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
                        <p className="text-sm text-gray-500 mb-3">A verification code will be sent to your email address.</p>
                        <div className="mt-2 space-y-4">
                            {/* Step 1: Send Code */}
                            <div className="flex gap-2">
                                <input
                                    className="flex-1 rounded-md border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 dark:text-white shadow-sm sm:text-sm p-2 border cursor-not-allowed"
                                    value={user?.email || ''}
                                    disabled
                                    readOnly
                                />
                                <button
                                    className="bg-[#558f9e] text-white font-bold py-2 px-4 rounded hover:bg-[#469088] transition-colors text-sm disabled:opacity-50 whitespace-nowrap"
                                    onClick={handleSendCode}
                                    disabled={sendingCode || codeCountdown > 0}
                                >
                                    {sendingCode ? 'Sending...' : codeCountdown > 0 ? `Resend (${codeCountdown}s)` : codeSent ? 'Resend Code' : 'Send Code'}
                                </button>
                            </div>

                            {/* Step 2: Enter Code & New Password */}
                            {codeSent && (
                                <>
                                    <input
                                        className="block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white shadow-sm focus:border-[#558f9e] focus:ring-[#558f9e] sm:text-sm p-2 border"
                                        placeholder="Verification Code"
                                        type="text"
                                        id="verificationCode"
                                        value={passwordData.verificationCode}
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
                                </>
                            )}
                        </div>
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
                                onClick={() => setShowDeleteConfirm(true)}
                            >
                                Delete My Account
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Confirm Delete Modal */}
            <ConfirmModal
                isOpen={showDeleteConfirm}
                onClose={() => setShowDeleteConfirm(false)}
                onConfirm={handleDeleteAccount}
                title="Delete Account"
                message="Are you sure you want to delete your account? This action cannot be undone!&#10;&#10;All your data, including listings, bids, and reviews will be permanently removed."
                confirmText="Delete My Account"
                cancelText="Cancel"
                confirmButtonClass="bg-red-600 hover:bg-red-700"
            />
        </div>
    );
}
