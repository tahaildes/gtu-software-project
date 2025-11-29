// src/components/PrivacyModal.tsx

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyModal({ isOpen, onClose }: PrivacyModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-bg dark:bg-bg-dark text-text dark:text-text-dark max-w-3xl w-full p-6 rounded-lg shadow-lg overflow-y-auto max-h-[80vh]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-primary dark:text-text-dark">
            Privacy Policy
          </h2>
          <button
            onClick={onClose}
            className="text-text dark:text-text-dark font-bold text-xl"
          >
            &times;
          </button>
        </div>

        <div className="space-y-4 text-sm sm:text-base">
          <p>
            Your privacy is important to us. This Privacy Policy explains how we
            collect, use, and protect your information when you use CampusLink.
          </p>
          <h3 className="font-semibold text-primary dark:text-text-dark">
            Information We Collect
          </h3>
          <p>
            We may collect information such as your name, email address, and
            usage data to provide a better experience on our platform.
          </p>

          <h3 className="font-semibold text-primary dark:text-text-dark">
            How We Use Your Information
          </h3>
          <p>
            The information collected is used to improve our services,
            communicate with you, and for security purposes.
          </p>

          <h3 className="font-semibold text-primary dark:text-text-dark">
            Sharing Your Information
          </h3>
          <p>
            We do not share your personal information with third parties except
            as necessary to provide our services or comply with legal
            obligations.
          </p>

          <h3 className="font-semibold text-primary dark:text-text-dark">
            Cookies
          </h3>
          <p>
            Our website uses cookies to enhance your experience. You can manage
            cookie preferences in your browser settings.
          </p>

          <h3 className="font-semibold text-primary dark:text-text-dark">
            Contact Us
          </h3>
          <p>
            If you have any questions about this Privacy Policy, please contact
            us at{" "}
            <a
              href="mailto:support@campuslink.com"
              className="text-accent hover:underline dark:text-accent-dark"
            >
              support@campuslink.com
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
