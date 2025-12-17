// src/pages/AddListingPage.tsx
import React, { useEffect, useRef, useState, type JSX } from "react";
import Header from "../components/Header";
import { useNavigate, useParams } from "react-router-dom";
import productsService, { getProductById } from "../api/productsService";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import { fetchCategories, fetchSubcategories } from "../api/categories";
import type { CategoryResponseDTO, SubCategoryResponseDTO } from "../types/api";
import { updateListing } from "../api/listingsService";
import { Trash2, Star } from "lucide-react";

const MAX_IMAGES = 5;

export default function AddListingPage(): JSX.Element {
  const navigate = useNavigate();
  const { productId } = useParams<{ productId?: string }>();
  const { user } = useAuth();
  const userId = user?.userId;
  const isEditMode = !!productId;

  // form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<number | "">("");
  const [subcategory, setSubcategory] = useState<number | "">("");
  const [condition, setCondition] = useState<
    "NEW" | "LIKE_NEW" | "GOOD" | "USED" | "WORN"
  >("USED");
  const [description, setDescription] = useState("");
  const [listingType, setListingType] = useState<
    "SALE" | "AUCTION" | "DONATION"
  >("SALE");
  const [price, setPrice] = useState<string>("0");
  const [auctionStartPrice, setAuctionStartPrice] = useState<string>("0");
  const [auctionDuration, setAuctionDuration] = useState<number>(7); // days
  const [donationStartPoints, setDonationStartPoints] = useState<string>("0");
  const [donationDuration, setDonationDuration] = useState<number>(7); // days
  const [meetingLocation, setMeetingLocation] = useState<string>(""); // will send null if empty
  const [deliveryMethod, setDeliveryMethod] = useState<string>(""); // will send null if empty

  // category/subcategory data
  const [categories, setCategories] = useState<CategoryResponseDTO[]>([]);
  const [subcategories, setSubcategories] = useState<SubCategoryResponseDTO[]>(
    []
  );
  const [filteredSubcategories, setFilteredSubcategories] = useState<
    SubCategoryResponseDTO[]
  >([]);

  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]); // Store existing image URLs from backend
  const [originalProduct, setOriginalProduct] = useState<any>(null); // Store original product data for reset
  const isLoadingProductRef = useRef(false); // Track if we're loading product to prevent subcategory reset

  // UI state
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEditMode);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load categories and subcategories on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [cats, subs] = await Promise.all([
          fetchCategories(),
          fetchSubcategories(),
        ]);
        setCategories(cats || []);
        setSubcategories(subs || []);
      } catch (err) {
        console.error("Failed to load categories/subcategories:", err);
      }
    };
    loadData();
  }, []);

  // Load existing product if in edit mode
  useEffect(() => {
    if (isEditMode && productId && subcategories.length > 0) {
      const loadProduct = async () => {
        try {
          isLoadingProductRef.current = true; // Prevent subcategory reset
          // Use getProductById to get full product details with all images
          const product = await getProductById(Number(productId));

          if (!product) {
            setError("Product not found");
            setPageLoading(false);
            return;
          }

          // Store original product for reset functionality
          setOriginalProduct(product);

          // Populate form with product data
          setTitle(product.title || "");

          // Set category first
          const productCategoryId = product.category?.id || product.categoryId || "";
          setCategory(productCategoryId);

          // Filter subcategories for this category immediately
          if (productCategoryId && subcategories.length > 0) {
            const filtered = subcategories.filter(
              (sub) => sub.category.id === Number(productCategoryId)
            );
            setFilteredSubcategories(filtered);
          }

          // Now set the subcategory after filtered options are ready
          setSubcategory(product.subCategory?.id || product.subcategoryId || "");

          setCondition(product.conditionStatus as any);
          setDescription(product.description || "");

          // Set price based on listing type (backend will determine this from isFree, isNegotiable)
          if (product.isFree) {
            setListingType("DONATION");
            setDonationStartPoints("0");
          } else if (product.isNegotiable) {
            setListingType("AUCTION");
            setAuctionStartPrice(String(product.price || 0));
          } else {
            setListingType("SALE");
            setPrice(String(product.price || 0));
          }

          setMeetingLocation(product.meetingLocation || "");
          setDeliveryMethod(product.deliveryMethod || "");

          // Load ALL existing images from the product
          const imageUrls: string[] = [];

          // Check for images array (ProductDto has images?: ImageDto[])
          if (Array.isArray(product.images) && product.images.length > 0) {
            product.images.forEach((img: any) => {
              const url = img?.url || img?.src || img?.path;
              if (url && typeof url === 'string') {
                imageUrls.push(url);
              }
            });
          }

          // Fallback to mainImageUrl if images array is empty
          if (imageUrls.length === 0 && product.mainImageUrl) {
            imageUrls.push(product.mainImageUrl);
          }

          // Also check for imageUrls field
          if (imageUrls.length === 0 && Array.isArray((product as any).imageUrls)) {
            (product as any).imageUrls.forEach((url: any) => {
              if (typeof url === 'string') {
                imageUrls.push(url);
              }
            });
          }

          setExistingImageUrls(imageUrls);
          setPreviews(imageUrls);

          setPageLoading(false);
          isLoadingProductRef.current = false; // Allow subcategory changes now
        } catch (err) {
          console.error("Failed to load product:", err);
          setError("Failed to load product details");
          setPageLoading(false);
          isLoadingProductRef.current = false;
        }
      };
      loadProduct();
    }
  }, [isEditMode, productId, subcategories]);

  // Filter subcategories when category changes (but not during product loading)
  useEffect(() => {
    if (category) {
      const filtered = subcategories.filter(
        (sub) => sub.category.id === Number(category)
      );
      setFilteredSubcategories(filtered);
    } else {
      setFilteredSubcategories([]);
    }
    // Only reset subcategory if not loading product
    if (!isLoadingProductRef.current) {
      setSubcategory("");
    }
  }, [category, subcategories]);

  // Update previews when files change (append new file previews to existing images)
  useEffect(() => {
    const newFileUrls = files.map((f) => URL.createObjectURL(f));
    setPreviews([...existingImageUrls, ...newFileUrls]);
    return () => {
      newFileUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [files, existingImageUrls]);

  // basic validation
  const validate = (): string | null => {
    if (!title.trim()) return "Please enter a title.";
    if (!category) return "Please select a category.";
    // backend requires subcategoryId -> make it required
    if (!subcategory) return "Please select a subcategory.";
    if (listingType === "SALE" && (!price || isNaN(Number(price))))
      return "Please enter a valid price for sale listing.";
    if (
      listingType === "AUCTION" &&
      (!auctionStartPrice || isNaN(Number(auctionStartPrice)))
    )
      return "Please enter a valid starting price for auction.";
    if (listingType === "AUCTION" && auctionDuration <= 0)
      return "Please enter a valid auction duration (days).";
    if (
      listingType === "DONATION" &&
      (!donationStartPoints || isNaN(Number(donationStartPoints)))
    )
      return "Please enter a valid starting donation points.";
    if (listingType === "DONATION" && donationDuration <= 0)
      return "Please enter a valid donation duration (days).";
    // Only require photos for new listings
    if (!isEditMode && files.length === 0)
      return "Please upload at least one photo.";
    if (files.length > MAX_IMAGES)
      return `You can upload up to ${MAX_IMAGES} images.`;
    return null;
  };

  const onFilesChosen = (chosen: FileList | null) => {
    if (!chosen) return;
    const MAX_SIZE_MB = 8; // frontend limiti: 8MB
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    const arr = Array.from(chosen);
    const validated = arr.filter((f) => {
      const okType = allowedTypes.includes(f.type);
      const okSize = f.size <= MAX_SIZE_MB * 1024 * 1024;
      return okType && okSize;
    });

    const next = [...files, ...validated].slice(0, MAX_IMAGES);
    setFiles(next);
  };

  const setAsMainImage = (index: number) => {
    // Move the selected image to the front of both existing and new images
    if (index < existingImageUrls.length) {
      // Moving an existing image
      const newExisting = [...existingImageUrls];
      const [movedImage] = newExisting.splice(index, 1);
      newExisting.unshift(movedImage);
      setExistingImageUrls(newExisting);
    } else {
      // Moving a new file
      const fileIndex = index - existingImageUrls.length;
      const newFiles = [...files];
      const [movedFile] = newFiles.splice(fileIndex, 1);
      newFiles.unshift(movedFile);
      setFiles(newFiles);
    }
  };

  const removeImage = (index: number) => {
    // If removing an existing image (from backend)
    if (index < existingImageUrls.length) {
      setExistingImageUrls((prev) => prev.filter((_, i) => i !== index));
    } else {
      // If removing a newly added file
      const fileIndex = index - existingImageUrls.length;
      setFiles((prev) => prev.filter((_, i) => i !== fileIndex));
    }
  };

  const resetForm = () => {
    // In edit mode, reset to original product state
    if (isEditMode && originalProduct) {
      setTitle(originalProduct.title || "");
      setCategory(originalProduct.category?.id || originalProduct.categoryId || "");
      setSubcategory(originalProduct.subCategory?.id || originalProduct.subcategoryId || "");
      setCondition(originalProduct.conditionStatus || "USED");
      setDescription(originalProduct.description || "");

      if (originalProduct.isFree) {
        setListingType("DONATION");
        setDonationStartPoints("0");
      } else if (originalProduct.isNegotiable) {
        setListingType("AUCTION");
        setAuctionStartPrice(String(originalProduct.price || 0));
      } else {
        setListingType("SALE");
        setPrice(String(originalProduct.price || 0));
      }

      setMeetingLocation(originalProduct.meetingLocation || "");
      setDeliveryMethod(originalProduct.deliveryMethod || "");

      // Reset images to original
      const imageUrls: string[] = [];
      if (Array.isArray(originalProduct.images) && originalProduct.images.length > 0) {
        originalProduct.images.forEach((img: any) => {
          const url = img?.url || img?.src || img?.path;
          if (url && typeof url === 'string') imageUrls.push(url);
        });
      }
      if (imageUrls.length === 0 && originalProduct.mainImageUrl) {
        imageUrls.push(originalProduct.mainImageUrl);
      }
      setExistingImageUrls(imageUrls);
      setPreviews(imageUrls);
      setFiles([]);
    } else {
      // In create mode, clear everything
      setTitle("");
      setCategory("");
      setSubcategory("");
      setCondition("USED");
      setDescription("");
      setListingType("SALE");
      setPrice("0");
      setAuctionStartPrice("0");
      setAuctionDuration(7);
      setDonationStartPoints("0");
      setDonationDuration(7);
      setMeetingLocation("");
      setDeliveryMethod("");
      setFiles([]);
      setPreviews([]);
      setExistingImageUrls([]);
    }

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
    filesToUpload.forEach((f) => fd.append("files", f)); // backend 'files' alanı ile çoklu dosya

    const res = await api.post("/media/upload", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    const data = res?.data;
    // Beklenen standart cevap: { urls: string[] }
    if (data && Array.isArray(data.urls)) return data.urls as string[];

    // Geriye uyumsuz cevap geldiyse, hata verip kullanıcıya bildir.
    throw new Error("Upload response malformed: expected { urls: string[] }.");
  };

  const onSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setSuccessMsg(null);

    // Login kontrolü
    if (!userId) {
      setError("Please log in to create a listing.");
      return;
    }

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
      // Start with existing image URLs (in edit mode)
      let imageUrls: string[] = [...existingImageUrls];

      // Upload new files and APPEND to existing images
      if (files.length > 0) {
        const newUrls = await uploadImages(files);
        if (!newUrls || newUrls.length === 0) {
          throw new Error(
            "Image upload failed or returned no URLs. Check backend /media/upload endpoint."
          );
        }
        // Append new URLs to existing ones instead of replacing
        imageUrls = [...imageUrls, ...newUrls];
      }

      // 2) Build DTO matching src/types/ProductDto.ts
      const dto: any = {
        ...(isEditMode && { productId: Number(productId) }),
        userId: Number(userId),
        categoryId: Number(category),
        subcategoryId: Number(subcategory), // MUST be a number (backend @NotNull)
        title: title.trim(),
        description: description || "",
        price:
          listingType === "SALE"
            ? Number(price || 0)
            : listingType === "AUCTION"
              ? Number(auctionStartPrice || 0)
              : 0,
        isFree: listingType === "DONATION",
        isNegotiable: listingType === "AUCTION",
        listingType,
        auctionStartingPrice:
          listingType === "AUCTION" ? Number(auctionStartPrice || 0) : null,
        auctionDurationDays:
          listingType === "AUCTION" ? Number(auctionDuration) : null,
        donationStartingPoints:
          listingType === "DONATION" ? Number(donationStartPoints || 0) : null,
        donationDurationDays:
          listingType === "DONATION" ? Number(donationDuration) : null,
        productCondition: condition,
        imageUrls: imageUrls.length > 0 ? imageUrls : undefined, // backend requires at least one for create
        meetingLocation: meetingLocation ? meetingLocation : null,
        deliveryMethod: deliveryMethod ? deliveryMethod : null,
      };

      // 3) Send create or update request
      let result;
      if (isEditMode) {
        result = await updateListing(Number(productId), dto);
        setSuccessMsg("Listing updated successfully.");
      } else {
        result = await productsService.createProduct(dto);
        setSuccessMsg("Listing created successfully.");
      }

      // Navigate to product detail or home
      const resultId =
        (result as any)?.id ?? (result as any)?.data?.id ?? productId;
      if (resultId) {
        navigate(`/product/${resultId}`);
      } else {
        navigate("/");
      }
    } catch (err: any) {
      console.error("submit product error:", err);
      const msg =
        err?.response?.data?.message ??
        err?.message ??
        `An error occurred while ${isEditMode ? "updating" : "creating"
        } listing.`;
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-gray-800 dark:text-gray-200">
      <Header />

      {pageLoading && (
        <div className="flex items-center justify-center min-h-screen">
          <span className="material-symbols-outlined animate-spin text-4xl text-[#558f9e]">
            progress_activity
          </span>
        </div>
      )}

      {!pageLoading && (
        <main className="mx-auto w-full max-w-4xl py-8 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
            {isEditMode ? "Edit Your Listing" : "Publish your listing"}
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
                    className="relative w-full aspect-square rounded-lg bg-cover bg-center border border-[#e0e1c6] dark:border-gray-700 overflow-hidden group"
                  >
                    <img
                      src={src}
                      alt={`preview-${i}`}
                      className="w-full h-full object-cover"
                    />
                    {/* Set as Main button - top left */}
                    <button
                      type="button"
                      onClick={() => setAsMainImage(i)}
                      className={`absolute top-2 left-2 backdrop-blur-sm text-white rounded-full p-1.5 transition-all duration-200 hover:scale-110 shadow-lg ${i === 0
                        ? 'bg-yellow-500/90 hover:bg-yellow-600/90'
                        : 'bg-gray-700/80 hover:bg-yellow-500/90 opacity-0 group-hover:opacity-100'
                        }`}
                      title={i === 0 ? "Main photo" : "Set as main"}
                    >
                      <Star size={16} strokeWidth={2.5} fill={i === 0 ? "currentColor" : "none"} />
                    </button>
                    {/* Delete button - top right */}
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600/90 backdrop-blur-sm text-white rounded-full p-1.5 transition-all duration-200 hover:scale-110 shadow-lg"
                      title="Remove image"
                    >
                      <Trash2 size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                ))}
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Upload up to {MAX_IMAGES} photos. The first photo will be the
                main one.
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
                        setCategory(
                          e.target.value ? Number(e.target.value) : ""
                        )
                      }
                      className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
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
                      disabled={!category}
                      className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <option value="">
                        {category
                          ? "Select subcategory"
                          : "Select category first"}
                      </option>
                      {filteredSubcategories.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Condition
                  </label>
                  <div className="flex flex-wrap gap-3 mt-2">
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
                        checked={condition === "LIKE_NEW"}
                        onChange={() => setCondition("LIKE_NEW")}
                        className="h-4 w-4 text-primary border-light-green focus:ring-primary"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Like New
                      </span>
                    </label>
                    <label className="flex items-center">
                      <input
                        name="condition"
                        type="radio"
                        checked={condition === "GOOD"}
                        onChange={() => setCondition("GOOD")}
                        className="h-4 w-4 text-primary border-light-green focus:ring-primary"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Good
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
                    <label className="flex items-center">
                      <input
                        name="condition"
                        type="radio"
                        checked={condition === "WORN"}
                        onChange={() => setCondition("WORN")}
                        className="h-4 w-4 text-primary border-light-green focus:ring-primary"
                      />
                      <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                        Worn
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
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${listingType === "SALE"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                    }`}
                >
                  For Sale
                </button>
                <button
                  type="button"
                  onClick={() => setListingType("AUCTION")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${listingType === "AUCTION"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                    }`}
                >
                  Auction
                </button>
                <button
                  type="button"
                  onClick={() => setListingType("DONATION")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-bold ${listingType === "DONATION"
                    ? "bg-primary text-white"
                    : "text-accent dark:text-gray-300"
                    }`}
                >
                  Donation
                </button>
              </div>

              {listingType === "SALE" && (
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
                      id="price"
                      type="text"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-8 rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                    />
                  </div>
                </div>
              )}

              {listingType === "AUCTION" && (
                <div className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="auctionStartPrice"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Starting Price
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                        ₺
                      </span>
                      <input
                        id="auctionStartPrice"
                        type="text"
                        value={auctionStartPrice}
                        onChange={(e) => setAuctionStartPrice(e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-8 rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="auctionDuration"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Auction Duration (Days)
                    </label>
                    <select
                      id="auctionDuration"
                      value={auctionDuration}
                      onChange={(e) =>
                        setAuctionDuration(Number(e.target.value))
                      }
                      className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                    >
                      <option value={1}>1 Day</option>
                      <option value={3}>3 Days</option>
                      <option value={5}>5 Days</option>
                      <option value={7}>7 Days</option>
                    </select>
                  </div>
                </div>
              )}

              {listingType === "DONATION" && (
                <div className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="donationStartPoints"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Starting Donation Points
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                        pts
                      </span>
                      <input
                        id="donationStartPoints"
                        type="text"
                        value={donationStartPoints}
                        onChange={(e) => setDonationStartPoints(e.target.value)}
                        placeholder="0"
                        className="w-full pl-12 rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Donations are still free; points help surface the listing.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="donationDuration"
                      className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                      Donation Duration (Days)
                    </label>
                    <select
                      id="donationDuration"
                      value={donationDuration}
                      onChange={(e) =>
                        setDonationDuration(Number(e.target.value))
                      }
                      className="w-full rounded-lg bg-background-light dark:bg-gray-800 border border-transparent focus:ring-2 focus:ring-primary focus:border-transparent text-sm px-3 py-2"
                    >
                      <option value={1}>1 Day</option>
                      <option value={3}>3 Days</option>
                      <option value={5}>5 Days</option>
                      <option value={7}>7 Days</option>
                    </select>
                  </div>
                </div>
              )}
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
              </div>
            </section>

            {/* submit */}
            <div className="flex justify-end gap-3 pt-4">
              {/* Close Button */}
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="py-3 px-6 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                Close
              </button>

              {/* Reset Button */}
              <button
                type="button"
                onClick={resetForm}
                className="py-3 px-6 rounded-lg bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 text-sm font-medium hover:bg-orange-200 dark:hover:bg-orange-900/50 transition border border-orange-300 dark:border-orange-700"
              >
                Reset
              </button>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="py-3 px-6 rounded-lg bg-[#469088] text-white text-sm font-bold hover:bg-[#558f9e] transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? isEditMode
                    ? "Updating..."
                    : "Publishing..."
                  : isEditMode
                    ? "Update Listing"
                    : "Publish Listing"}
              </button>
            </div>

            {/* messages */}
            {error && <div className="text-sm text-red-500 mt-2">{error}</div>}
            {successMsg && (
              <div className="text-sm text-green-600 mt-2">{successMsg}</div>
            )}
          </form>
        </main>
      )}
    </div>
  );
}
