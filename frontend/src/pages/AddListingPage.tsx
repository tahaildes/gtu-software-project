// src/pages/AddListingPage.tsx
import React, { useEffect, useRef, useState, type JSX } from "react";
import Header from "../components/Header";
import { useNavigate } from "react-router-dom";
import productsService from "../api/productsService";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import type { ProductCreateRequestDTO } from "../types/ProductDto";

const MAX_IMAGES = 5;

export default function AddListingPage(): JSX.Element {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = (user as any)?.id ?? 1; // auth yoksa test için 1 kullan

  // form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<number | "">("");
  const [subcategory, setSubcategory] = useState<number | "">("");
  const [condition, setCondition] = useState<"NEW" | "USED">("USED");
  const [description, setDescription] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [listingType, setListingType] = useState<
    "SALE" | "AUCTION" | "DONATION"
  >("SALE");
  const [price, setPrice] = useState<string>("0");
  const [meetingLocation, setMeetingLocation] = useState<string>(""); // will send null if empty
  const [deliveryMethod, setDeliveryMethod] = useState<string>(""); // will send null if empty
  const [showPhone, setShowPhone] = useState(true);
  const [showEmail, setShowEmail] = useState(false);

  // images
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files]);

  // basic validation
  const validate = (): string | null => {
    if (!title.trim()) return "Please enter a title.";
    if (!category) return "Please select a category.";
    // backend requires subcategoryId -> make it required
    if (!subcategory) return "Please select a subcategory.";
    if (listingType === "SALE" && (!price || isNaN(Number(price))))
      return "Please enter a valid price for sale listing.";
    if (files.length === 0) return "Please upload at least one photo.";
    if (files.length > MAX_IMAGES)
      return `You can upload up to ${MAX_IMAGES} images.`;
    return null;
  };

  const onFilesChosen = (chosen: FileList | null) => {
    if (!chosen) return;
    const arr = Array.from(chosen);
    const next = [...files, ...arr].slice(0, MAX_IMAGES);
    setFiles(next);
  };

  const removeImage = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setTitle("");
    setCategory("");
    setSubcategory("");
    setCondition("USED");
    setDescription("");
    setSpecifications("");
    setListingType("SALE");
    setPrice("0");
    setMeetingLocation("");
    setDeliveryMethod("");
    setShowPhone(true);
    setShowEmail(false);
    setFiles([]);
    setPreviews([]);
    setError(null);
    setSuccessMsg(null);
  };

  /**
   * Upload files to backend media endpoint.
   * Adjust endpoint/field names if your backend differs.
   */
  const uploadImages = async (filesToUpload: File[]): Promise<string[]> => {
    if (!filesToUpload || filesToUpload.length === 0) return [];

    const fd = new FormData();
    filesToUpload.forEach((f) => fd.append("files", f)); // backend should accept 'files'

    const res = await api.post("/media/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const data = res?.data;
    if (!data) return [];

    if (Array.isArray(data)) return data as string[];
    if (Array.isArray(data.urls)) return data.urls as string[];
    if (data.data && Array.isArray(data.data.urls))
      return data.data.urls as string[];
    if (Array.isArray(data.data)) return data.data as string[];
    if (Array.isArray((data as any).result)) return (data as any).result;
    if (Array.isArray((data as any).files)) return (data as any).files;

    return [];
  };

  const onSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      // 1) Upload images first
      const imageUrls: string[] = await uploadImages(files);
      if (!imageUrls || imageUrls.length === 0) {
        throw new Error(
          "Image upload failed or returned no URLs. Check backend /media/upload endpoint."
        );
      }

      // 2) Build DTO matching src/types/ProductDto.ts
      const dto: ProductCreateRequestDTO = {
        userId: Number(userId),
        categoryId: Number(category),
        subcategoryId: Number(subcategory), // MUST be a number (backend @NotNull)
        title: title.trim(),
        description: description || "",
        price: listingType === "SALE" ? Number(price || 0) : 0,
        isFree: listingType === "DONATION",
        isNegotiable: false,
        productCondition: condition === "NEW" ? "NEW" : "USED",
        imageUrls: imageUrls, // backend requires at least one
        meetingLocation: meetingLocation ? meetingLocation : null,
        deliveryMethod: deliveryMethod ? deliveryMethod : null,
      };

      // 3) Send create request
      await productsService.createProduct(dto);

      setSuccessMsg("Listing created successfully.");
      navigate("/"); // your createProduct does not return id in current service
    } catch (err: any) {
      console.error("create product error:", err);
      const msg =
        err?.response?.data?.message ??
        err?.message ??
        "An error occurred while creating listing.";
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark font-display text-gray-800 dark:text-gray-200">
      <Header />
      <main className="mx-auto w-full max-w-4xl py-8 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
          Publish your listing
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">
          Fill in the details below to post your item on the marketplace.
        </p>

        <form onSubmit={onSubmit} className="space-y-8">
          {/* Photos */}
          <section className="bg-white dark:bg-[#0b1316] p-6 rounded-lg shadow-sm border border-[#e0e1c6] dark:border-gray-700/50">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
              Item Photos
            </h2>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
              <label
                htmlFor="file-upload"
                className="relative w-full aspect-square border-2 border-dashed border-light-green dark:border-gray-600 rounded-lg flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-light-beige/50 dark:hover:bg-gray-800/50 cursor-pointer"
              >
                <span className="text-xs mt-1 text-center">Add Photo</span>
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  multiple
                  onChange={(ev) => onFilesChosen(ev.target.files)}
                />
              </label>

              {previews.map((src, i) => (
                <div
                  key={i}
                  className="relative w-full aspect-square rounded-lg bg-cover bg-center border border-[#e0e1c6] dark:border-gray-700 overflow-hidden"
                >
                  <img
                    src={src}
                    alt={`preview-${i}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"
                  >
                    <span className="material-symbols-outlined text-sm">
                      close
                    </span>
                  </button>
                </div>
              ))}
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Upload up to {MAX_IMAGES} photos. The first photo will be the main
              one.
            </p>
          </section>

          {/* Details */}
          <section className="bg-white dark:bg-[#0b1316] p-6 rounded-lg shadow-sm border border-[#e0e1c6] dark:border-gray-700/50">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
              Item Details
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Title
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Gently used textbook"
                  className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="category"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value ? Number(e.target.value) : "")
                    }
                    className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                  >
                    <option value="">Select category</option>
                    <option value={1}>Textbooks</option>
                    <option value={2}>Electronics</option>
                    <option value={3}>Furniture</option>
                    <option value={4}>Clothing</option>
                    <option value={5}>Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subcategory"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Subcategory
                  </label>
                  <select
                    id="subcategory"
                    value={subcategory}
                    onChange={(e) =>
                      setSubcategory(
                        e.target.value ? Number(e.target.value) : ""
                      )
                    }
                    className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                  >
                    <option value="">Select subcategory</option>
                    <option value={11}>Laptops</option>
                    <option value={12}>Phones</option>
                    <option value={13}>Headphones</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Condition
                </label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center">
                    <input
                      name="condition"
                      type="radio"
                      checked={condition === "NEW"}
                      onChange={() => setCondition("NEW")}
                      className="h-4 w-4 text-primary border-light-green focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      New
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      name="condition"
                      type="radio"
                      checked={condition === "USED"}
                      onChange={() => setCondition("USED")}
                      className="h-4 w-4 text-primary border-light-green focus:ring-primary"
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Used
                    </span>
                  </label>
                </div>
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your item in detail..."
                  className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>

              <div>
                <label
                  htmlFor="specifications"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Specifications
                </label>
                <textarea
                  id="specifications"
                  rows={3}
                  value={specifications}
                  onChange={(e) => setSpecifications(e.target.value)}
                  placeholder="e.g. Brand: Apple, Model: MacBook Pro 13, Color: Space Gray"
                  className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>
            </div>
          </section>

          {/* Listing type */}
          <section className="bg-white dark:bg-[#0b1316] p-6 rounded-lg shadow-sm border border-[#e0e1c6] dark:border-gray-700/50">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
              Listing Type
            </h2>

            <div className="flex flex-col sm:flex-row gap-2 rounded-lg bg-light-beige/50 dark:bg-gray-800 p-1">
              <button
                type="button"
                onClick={() => setListingType("SALE")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${
                  listingType === "SALE"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                }`}
              >
                For Sale
              </button>
              <button
                type="button"
                onClick={() => setListingType("AUCTION")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${
                  listingType === "AUCTION"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                }`}
              >
                Auction
              </button>
              <button
                type="button"
                onClick={() => setListingType("DONATION")}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${
                  listingType === "DONATION"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                }`}
              >
                Donation
              </button>
            </div>

            <div className="mt-6">
              <label
                htmlFor="price"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Price
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                  ₺
                </span>
                <input
                  disabled={listingType !== "SALE"}
                  id="price"
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>
            </div>
          </section>

          {/* Location & contact */}
          <section className="bg-white dark:bg-[#0b1316] p-6 rounded-lg shadow-sm border border-[#e0e1c6] dark:border-gray-700/50">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-200">
              Location &amp; Contact
            </h2>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="meetingLocation"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Campus / Building
                </label>
                <input
                  id="meetingLocation"
                  type="text"
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  placeholder="e.g. Main Campus - Library"
                  className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>

              <div>
                <label
                  htmlFor="deliveryMethod"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Delivery Method
                </label>
                <input
                  id="deliveryMethod"
                  type="text"
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  placeholder="e.g. In-person pickup"
                  className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Contact Preferences
                </label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center">
                    <input
                      className="h-4 w-4 rounded text-primary border-light-green focus:ring-primary"
                      type="checkbox"
                      checked={showPhone}
                      onChange={(e) => setShowPhone(e.target.checked)}
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Show Phone Number
                    </span>
                  </label>

                  <label className="flex items-center">
                    <input
                      className="h-4 w-4 rounded text-primary border-light-green focus:ring-primary"
                      type="checkbox"
                      checked={showEmail}
                      onChange={(e) => setShowEmail(e.target.checked)}
                    />
                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Show University Email
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* submit */}
          <div className="flex justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={resetForm}
              className="py-3 px-6 rounded-lg bg-gray-100 text-sm"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={loading}
              className="py-3 px-6 rounded-lg bg-primary text-white text-sm font-bold hover:opacity-90 transition flex items-center gap-2"
            >
              {loading ? "Publishing..." : "Publish Listing"}
            </button>
          </div>

          {/* messages */}
          {error && <div className="text-sm text-red-500 mt-2">{error}</div>}
          {successMsg && (
            <div className="text-sm text-green-600 mt-2">{successMsg}</div>
          )}
        </form>
      </main>
    </div>
  );
}
