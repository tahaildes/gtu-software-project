import { useState, useRef, useCallback } from 'react';

interface PhotoUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpload: (imageUrl: string) => Promise<void>;
    currentPhotoUrl?: string | null;
}

export default function PhotoUploadModal({ isOpen, onClose, onUpload, currentPhotoUrl }: PhotoUploadModalProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState('');
    const [uploadMethod, setUploadMethod] = useState<'url' | 'file'>('url');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (file: File | null) => {
        if (!file) return;

        // Dosya tipi kontrolü
        if (!file.type.startsWith('image/')) {
            setError('Lütfen geçerli bir resim dosyası seçin.');
            return;
        }

        // Dosya boyutu kontrolü (5MB)
        if (file.size > 5 * 1024 * 1024) {
            setError('Dosya boyutu 5MB\'dan küçük olmalıdır.');
            return;
        }

        setError(null);
        const reader = new FileReader();
        reader.onloadend = () => {
            const result = reader.result as string;
            setPreview(result);
            setImageUrl(result); // Base64 olarak kullanılacak (veya backend'e upload edilecek)
        };
        reader.readAsDataURL(file);
    };

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    }, []);

    const handleUrlChange = (url: string) => {
        setImageUrl(url);
        setError(null);
        if (url) {
            setPreview(url);
        } else {
            setPreview(null);
        }
    };

    const handleSubmit = async () => {
        if (!imageUrl) {
            setError('Lütfen bir fotoğraf seçin veya URL girin.');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await onUpload(imageUrl);
            handleClose();
        } catch (err) {
            console.error('Upload failed:', err);
            setError('Fotoğraf yüklenirken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setPreview(null);
        setImageUrl('');
        setError(null);
        setUploadMethod('url');
        onClose();
    };

    const handleRemovePhoto = async () => {
        setLoading(true);
        try {
            await onUpload(''); // Boş string göndererek fotoğrafı kaldır
            handleClose();
        } catch (err) {
            console.error('Remove failed:', err);
            setError('Fotoğraf kaldırılırken bir hata oluştu.');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black/50 transition-opacity"
                onClick={handleClose}
            />

            {/* Modal */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md transform transition-all">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Profil Fotoğrafı
                        </h3>
                        <button
                            onClick={handleClose}
                            className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                        >
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-4">
                        {/* Current/Preview Photo */}
                        <div className="flex justify-center">
                            <div className="relative">
                                <div
                                    className="w-32 h-32 rounded-full bg-cover bg-center bg-gray-200 dark:bg-gray-700 ring-4 ring-[#558f9e]/20"
                                    style={{
                                        backgroundImage: `url("${preview || currentPhotoUrl || '/default-avatar.png'}")`
                                    }}
                                />
                                {(preview || currentPhotoUrl) && (
                                    <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1">
                                        <span className="material-symbols-outlined text-sm">check</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Upload Method Tabs */}
                        <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() => setUploadMethod('url')}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                                    uploadMethod === 'url'
                                        ? 'border-[#558f9e] text-[#558f9e]'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                                }`}
                            >
                                URL ile
                            </button>
                            <button
                                onClick={() => setUploadMethod('file')}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                                    uploadMethod === 'file'
                                        ? 'border-[#558f9e] text-[#558f9e]'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                                }`}
                            >
                                Dosya Yükle
                            </button>
                        </div>

                        {/* URL Input */}
                        {uploadMethod === 'url' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Fotoğraf URL'si
                                </label>
                                <input
                                    type="url"
                                    value={imageUrl}
                                    onChange={(e) => handleUrlChange(e.target.value)}
                                    placeholder="https://example.com/photo.jpg"
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-[#558f9e] focus:border-transparent"
                                />
                            </div>
                        )}

                        {/* File Upload */}
                        {uploadMethod === 'file' && (
                            <div
                                className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                                    dragActive
                                        ? 'border-[#558f9e] bg-[#558f9e]/10'
                                        : 'border-gray-300 dark:border-gray-600 hover:border-[#558f9e]'
                                }`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                                    className="hidden"
                                />
                                <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">
                                    cloud_upload
                                </span>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                    Fotoğrafı sürükleyip bırakın veya
                                </p>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-[#558f9e] hover:text-[#469088] font-medium text-sm"
                                >
                                    dosya seçin
                                </button>
                                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                    PNG, JPG, GIF (max. 5MB)
                                </p>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-2 rounded-lg text-sm">
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                            onClick={handleRemovePhoto}
                            disabled={loading || !currentPhotoUrl}
                            className="text-red-500 hover:text-red-600 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Fotoğrafı Kaldır
                        </button>
                        <div className="flex gap-2">
                            <button
                                onClick={handleClose}
                                disabled={loading}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading || !imageUrl}
                                className="px-4 py-2 text-sm font-medium text-white bg-[#558f9e] rounded-lg hover:bg-[#469088] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading && (
                                    <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                                )}
                                Kaydet
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
