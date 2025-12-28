import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import productsService from "../api/productsService";
import * as reportService from "../api/reportService";
import type { ProductDto } from "../types/ProductDto";

type ReasonOption = {
  label: string;
  value: string;
};

const reasonOptions: ReasonOption[] = [
  { label: "Item did not arrive", value: "NOT_RECEIVED" },
  { label: "Item arrived damaged", value: "DAMAGED" },
  { label: "Received the wrong item", value: "WRONG_ITEM" },
  { label: "Missing accessories or parts", value: "MISSING_PARTS" },
  { label: "Pickup location issue", value: "PICKUP_ISSUE" },
  { label: "Other", value: "OTHER" },
];

const descriptionLimit = 500;

export default function ReportProblemPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [productError, setProductError] = useState<string | null>(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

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

  const productDate = product?.createdAt ? new Date(product.createdAt) : null;
  const sellerName = product?.user
    ? `${product.user.firstName ?? ""} ${product.user.lastName ?? ""}`.trim()
    : "";
  const sellerId =
    product?.user?.id ?? (product as { userId?: number } | null)?.userId;

  useEffect(() => {
    if (!productId) {
      setProduct(null);
      setProductError("Missing or invalid product link.");
      return;
    }

    let isActive = true;
    const controller = new AbortController();

    setIsLoadingProduct(true);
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
        setIsLoadingProduct(false);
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
    <div
      className="min-h-screen bg-[#f9f9f9] text-slate-700"
      style={{ fontFamily: '"Manrope", "Helvetica Neue", Arial, sans-serif' }}
    >
      <header className="border-b border-[#469088]/20 bg-white/70 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#469088]/40 bg-[#e0e1c6] text-sm font-semibold text-[#469088]">
              CL
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-700">
                University Marketplace
              </p>
              <p className="text-xs text-slate-500">CampusLink</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="inline-flex items-center gap-2 text-sm font-medium text-[#469088] transition hover:text-[#558f9e]"
              type="button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={16} />
              Back to Orders
            </button>
            <div className="h-9 w-9 rounded-full border border-[#469088]/30 bg-[#e0e1c6]" />
          </div>
        </div>
      </header>

      <main className="flex flex-col items-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <div className="rounded-[26px] border border-[#469088]/30 bg-[#e0e1c6] shadow-[0_25px_60px_-45px_rgba(58,93,97,0.7)]">
            <div className="p-7 sm:p-10">
              <div>
                <h1
                  className="text-2xl font-semibold text-slate-700 sm:text-3xl"
                  style={{
                    fontFamily: '"Fraunces", "Georgia", serif',
                    letterSpacing: "-0.01em",
                  }}
                >
                  Report a Problem
                </h1>
                <p className="mt-3 text-sm text-slate-600 sm:text-base">
                  We are sorry to hear you are having issues. Please let us know
                  what went wrong with your auction or donation item so we can
                  help resolve it.
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-[#469088]/30 bg-[#f9f9f9] p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <img
                    alt={product?.title ?? "Product thumbnail"}
                    className="h-20 w-20 rounded-2xl border border-[#469088]/40 object-cover shadow-sm"
                    src={thumbnailUrl}
                  />
                  <div>
                    <p className="text-base font-semibold text-slate-700 sm:text-lg">
                      {product?.title || "Loading product..."}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {productId && <span>#{productId}</span>}
                      {productDate && (
                        <span>{productDate.toLocaleDateString()}</span>
                      )}
                      {isLoadingProduct && <span>Loading details...</span>}
                    </div>
                    {sellerName && (
                      <p className="mt-1 text-xs text-slate-500">
                        Seller: {sellerName}
                      </p>
                    )}
                  </div>
                </div>
                {productError && (
                  <p className="mt-3 text-sm text-[#3f7f78]">
                    {productError}
                  </p>
                )}
              </div>

              {submitError && (
                <div className="mt-5 rounded-2xl border border-[#469088]/40 bg-[#f9f9f9] p-4 text-sm text-slate-600">
                  {submitError}
                </div>
              )}

              {submitSuccess && (
                <div className="mt-5 rounded-2xl border border-[#b2c89d] bg-[#b2c89d]/40 p-4 text-sm text-slate-600">
                  {submitSuccess}
                </div>
              )}

              <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">
                    What is the issue?
                  </span>
                  <select
                    className="mt-2 w-full rounded-xl border border-[#469088]/40 bg-[#f9f9f9] px-3 py-2 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#558f9e]/40"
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
                </label>

                <label className="block">
                  <span className="text-sm font-semibold text-slate-700">
                    Description
                  </span>
                  <textarea
                    className="mt-2 min-h-[160px] w-full resize-none rounded-xl border border-[#469088]/40 bg-[#f9f9f9] px-3 py-3 text-sm text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#558f9e]/40"
                    placeholder="Please provide as much detail as possible. If the item is damaged, describe the extent of the damage."
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={descriptionLimit}
                    required
                  />
                  <p className="mt-1 text-right text-xs text-slate-500">
                    {description.length}/{descriptionLimit} characters
                  </p>
                </label>

                <button
                  className="inline-flex w-full items-center justify-center rounded-xl bg-[#558f9e] px-6 py-3 text-sm font-semibold text-[#f9f9f9] shadow-[0_15px_30px_-20px_rgba(73,127,136,0.9)] transition hover:bg-[#4d8190] focus:outline-none focus:ring-2 focus:ring-[#558f9e]/40 disabled:cursor-not-allowed disabled:bg-[#7aa9b3]"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit Report"}
                </button>

                <p className="text-xs text-slate-500">
                  By submitting this report, you agree to our terms of service
                  regarding dispute resolution.
                </p>
              </form>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-slate-500">
            Need help with this form? Contact Support
          </p>
        </div>
      </main>
    </div>
  );
}
