import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Mail, X, Users } from "lucide-react";

import productsService from "../api/productsService";
import * as reportService from "../api/reportService";
import Header from "../components/Header";
import LoginModal from "../components/LoginModal";
import { useAuth } from "../hooks/useAuth";
import type { ProductDto } from "../types/ProductDto";

type ReasonOption = {
  label: string;
  value: string;
};

const reasonOptions: ReasonOption[] = [
  { label: "Not Received", value: "Not Received" },
  { label: "Damaged", value: "Damaged" },
  { label: "Wrong Item", value: "Wrong Item" },
  { label: "Missing Parts", value: "Missing Parts" },
  { label: "Pickup Issue", value: "Pickup Issue" },
  { label: "Other", value: "Other" },
];

const descriptionLimit = 500;

const getProductPriceDisplay = (product: ProductDto | null): string => {
  if (!product) return "—";
  if (product.isFree) return "Free";
  if (product.donationEndTime) return `${product.price || 0} Points (Donation)`;
  if (product.auctionEndTime) return `₺${product.price || 0} (Auction)`;
  return `₺${product.price || 0}`;
};

const teamMembers = [
  { name: "Taha Emirhan İldeş", email: "t.ildes2023@gtu.edu.tr" },
  { name: "Buse Koca", email: "b.koca2022@gtu.edu.tr" },
  { name: "Ahmet Faruk Kemal Keskinsoy", email: "a.keskinsoy2019@gtu.edu.tr" },
  { name: "Hamdi Enes Taşınma", email: "h.tasinma2023@gtu.edu.tr" },
  { name: "Emirhan Çalışkan", email: "ecaliskan2022@gtu.edu.tr" },
];

export default function ReportProblemPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [productError, setProductError] = useState<string | null>(null);

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const productId = useMemo(() => {
    const raw = searchParams.get("productId");
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [searchParams]);

  const thumbnailUrl =
    product?.images?.find((image) => image?.isMain)?.url ||
    product?.images?.[0]?.url ||
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23b2c89d'/><stop offset='1' stop-color='%23558f9e'/></linearGradient></defs><rect width='160' height='160' rx='24' fill='url(%23g)'/><path d='M45 105l25-25 18 18 27-27 35 34' stroke='%23f9f9f9' stroke-width='7' stroke-linecap='round' stroke-linejoin='round' fill='none'/></svg>";

  const sellerName = product
    ? `${(product as any).sellerFirstName ?? product.user?.firstName ?? ""
      } ${(product as any).sellerLastName ?? product.user?.lastName ?? ""}`.trim()
    : "";

  const sellerId =
    (product as any)?.sellerId ?? product?.user?.id ?? null;

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setProductError("Missing or invalid product link.");
      return;
    }

    let isActive = true;
    const controller = new AbortController();

    setProductError(null);

    productsService
      .getProductById(productId, { signal: controller.signal })
      .then((data) => {
        if (!isActive) return;
        setProduct(data);
      })
      .catch((error: any) => {
        if (!isActive) return;
        if (error?.message === "request-cancelled") return;
        setProductError(
          error?.message || "Unable to load product details right now."
        );
      })
      .finally(() => {
        if (!isActive) return;
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [productId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    if (!productId) {
      setSubmitError("Product link is missing. Please use the email link.");
      return;
    }

    if (!reason) {
      setSubmitError("Please select a reason.");
      return;
    }

    if (!description.trim()) {
      setSubmitError("Please describe the issue.");
      return;
    }

    setIsSubmitting(true);
    try {
      await reportService.reportListing({
        reportedProductId: productId,
        reportedUserId: sellerId,
        reason,
        description: description.trim(),
      });

      setSubmitSuccess("Your report has been submitted.");
      setReason("");
      setDescription("");
    } catch (error: any) {
      setSubmitError(error?.message || "Failed to submit your report.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header searchDisabled={true} />

      <main className="container mx-auto px-4 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="bg-gradient-to-br from-[#558f9e]/5 to-[#469088]/5 dark:from-[#558f9e]/10 dark:to-[#469088]/10 px-6 py-8 sm:px-10">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                Report a Problem
              </h1>
              <p className="mt-3 text-base text-gray-600 dark:text-gray-300">
                We're sorry to hear you're having issues. Please let us know
                what went wrong with your item so we can help resolve it.
              </p>
            </div>

            <div className="p-6 sm:p-10">

              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    alt={product?.title ?? "Product thumbnail"}
                    className="h-24 w-24 rounded-xl object-cover shadow-md ring-2 ring-gray-200 dark:ring-gray-600"
                    src={thumbnailUrl}
                  />
                  <div className="flex-1">
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      {product?.title || "Loading product..."}
                    </p>

                    {/* Product Details Grid */}
                    {product && (
                      <div className="mt-3 text-sm">
                        {product.category?.name && (
                          <div className="mb-2">
                            <span className="font-semibold text-gray-700 dark:text-gray-300">Category:</span>{" "}
                            <span className="text-gray-600 dark:text-gray-400">
                              {product.category.name}
                              {product.subCategory?.name && ` / ${product.subCategory.name}`}
                            </span>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                          {/* Left Column */}
                          <div className="space-y-2">
                            {sellerName && (
                              <div>
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Seller:</span>{" "}
                                <span className="text-gray-600 dark:text-gray-400">{sellerName}</span>
                              </div>
                            )}

                            {product.meetingLocation && (
                              <div>
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Pickup Location:</span>{" "}
                                <span className="text-gray-600 dark:text-gray-400">{product.meetingLocation}</span>
                              </div>
                            )}
                          </div>

                          {/* Right Column */}
                          <div className="space-y-2">
                            <div>
                              <span className="font-semibold text-gray-700 dark:text-gray-300">Price:</span>{" "}
                              <span className="text-gray-600 dark:text-gray-400">
                                {getProductPriceDisplay(product)}
                              </span>
                            </div>

                            {product.conditionStatus && (
                              <div>
                                <span className="font-semibold text-gray-700 dark:text-gray-300">Condition:</span>{" "}
                                <span className="text-gray-600 dark:text-gray-400">{product.conditionStatus}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {productError && (
                  <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <p className="text-sm text-red-700 dark:text-red-400">
                      {productError}
                    </p>
                  </div>
                )}
              </div>

              {submitError && (
                <div className="mt-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <p className="text-sm text-red-700 dark:text-red-400 font-medium">
                    {submitError}
                  </p>
                </div>
              )}

              {submitSuccess && (
                <div className="mt-5 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                  <p className="text-sm text-green-700 dark:text-green-400 font-medium">
                    {submitSuccess}
                  </p>
                </div>
              )}

              <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
                <div>
                  <label htmlFor="reason-select" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    What is the issue?
                  </label>
                  <select
                    id="reason-select"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 pr-10 text-sm text-gray-900 dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#558f9e] focus:border-transparent transition-all appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%236b7280%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] dark:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20fill%3D%22none%22%20viewBox%3D%220%200%2020%2020%22%3E%3Cpath%20stroke%3D%22%239ca3af%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20stroke-width%3D%221.5%22%20d%3D%22m6%208%204%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.5em_1.5em] bg-[right_0.5rem_center] bg-no-repeat"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    required
                  >
                    <option value="" disabled>
                      Select a reason...
                    </option>
                    {reasonOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="description-textarea" className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Description
                  </label>
                  <textarea
                    id="description-textarea"
                    className="min-h-[180px] w-full resize-none rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#558f9e] focus:border-transparent transition-all"
                    placeholder="Please provide as much detail as possible. If the item is damaged, describe the extent of the damage."
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={descriptionLimit}
                    required
                  />
                  <p className="mt-2 text-right text-xs text-gray-500 dark:text-gray-400">
                    {description.length}/{descriptionLimit} characters
                  </p>
                </div>

                {user ? (
                  <button
                    className="w-full rounded-lg bg-gradient-to-r from-[#558f9e] to-[#469088] px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-[#469088] hover:to-[#3a7f7a] focus:outline-none focus:ring-2 focus:ring-[#558f9e] focus:ring-offset-2 dark:focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Report"}
                  </button>
                ) : (
                  <button
                    className="w-full rounded-lg bg-gradient-to-r from-[#558f9e] to-[#469088] px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:shadow-xl hover:from-[#469088] hover:to-[#3a7f7a] focus:outline-none focus:ring-2 focus:ring-[#558f9e] focus:ring-offset-2 dark:focus:ring-offset-gray-800 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                    type="button"
                    onClick={() => setShowLoginModal(true)}
                  >
                    Login to Report
                  </button>
                )}
              </form>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            Need help with this form? <button onClick={() => setShowContactModal(true)} className="text-[#558f9e] hover:text-[#469088] font-semibold hover:underline transition">Contact Support</button>
          </p>
        </div>
      </main>

      {/* Contact Us Modal */}
      {showContactModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowContactModal(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowContactModal(false);
          }}
        >
          <div
            role="document"
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md transform transition-all"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#558f9e] to-[#469088] p-6 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Users size={24} className="text-white" />
                </div>
                <div>
                  <h3 id="contact-modal-title" className="text-xl font-bold text-white">Contact Us</h3>
                  <p className="text-sm text-white/80">Our Development Team</p>
                </div>
              </div>
              <button
                onClick={() => setShowContactModal(false)}
                className="text-white/80 hover:text-white transition-colors p-1"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
              {teamMembers.map((member) => (
                <div
                  key={member.email}
                  className="group bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-800/50 rounded-xl p-4 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#558f9e] to-[#469088] flex items-center justify-center shadow-md">
                      <span className="text-white font-bold text-sm">
                        {member.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {member.name}
                      </p>
                      <a
                        href={`mailto:${member.email}`}
                        className="text-xs text-[#558f9e] hover:text-[#469088] dark:text-[#b2c89d] dark:hover:text-[#c4d8af] transition-colors flex items-center gap-1"
                      >
                        <Mail size={12} />
                        {member.email}
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 pb-6">
              <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-4">
                PentaLink
              </p>
              <button
                onClick={() => setShowContactModal(false)}
                className="w-full py-3 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message="Please log in to report a problem with this item"
      />
    </div>
  );
}
