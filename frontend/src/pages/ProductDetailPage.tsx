import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ShoppingCart,
  Phone,
  Heart,
  ChevronLeft,
  ChevronRight,
  User,
  Eye,
  Mail,
  Copy,
  Check,
  DollarSign,
  Package,
  MapPin,
  Calendar,
  AlertTriangle,
  Gavel,
  Tag,
  X,
  HandHeart,
  Loader2,
} from "lucide-react";
import type { ProductDto } from "../types/ProductDto";
import Header from "../components/Header";
import LoginModal from "../components/LoginModal";
import ReportListingModal from "../components/ReportListingModal";
import * as productsService from "../api/productsService";
import * as favoritesService from "../api/favoritesService";
import * as reportService from "../api/reportService";
import api from "../api/axios";
import { useAuth } from "../hooks/useAuth";
import BidHistory from "../components/BidHistory";
import BidModal from "../components/BidModal";
import CountdownDisplay from "../components/CountdownDisplay";
import { toast } from "react-toastify";

type TabKey = "description" | "details" | "location";

function formatPrice(value: number | string | null | undefined) {
  if (value === null || value === undefined) return "—";
  const n = typeof value === "string" ? Number(value) : value;
  if (isNaN(n)) return String(value);
  return n.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
}

export default function ProductDetailPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState<ProductDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("description");
  const [thumbIndex, setThumbIndex] = useState(0);
  const [showContact, setShowContact] = useState(false);
  const [showOffer, setShowOffer] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteId, setFavoriteId] = useState<number | null>(null);
  const [categoryProducts, setCategoryProducts] = useState<ProductDto[]>([]);
  const [sliderIndex, setSliderIndex] = useState(0);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [sellerContactInfo, setSellerContactInfo] = useState<{
    email?: string;
    phone?: string;
  } | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState(
    "You need to log in to perform this action"
  );
  const [bidRefreshKey, setBidRefreshKey] = useState(0);
  const [currentAuctionPrice, setCurrentAuctionPrice] = useState<number | null>(null);
  const [showFullscreenImage, setShowFullscreenImage] = useState(false);
  const fullscreenModalRef = useRef<HTMLDivElement>(null);

  // Auto-focus the fullscreen modal when it opens to enable keyboard navigation
  useEffect(() => {
    if (showFullscreenImage && fullscreenModalRef.current) {
      fullscreenModalRef.current.focus();
    }
  }, [showFullscreenImage]);

  useEffect(() => {
    async function loadProduct() {
      if (!productId) return;
      setLoading(true);
      try {
        const p = await productsService.getProductById(Number(productId));
        setProduct(p as ProductDto);
      } catch (e) {
        console.error("Failed to load product", e);
        navigate("/", { replace: true });
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  // Increment view count when a logged-in user opens the page
  useEffect(() => {
    let mounted = true;
    const incrementView = async () => {
      if (!user?.userId) return; // only for logged-in users
      const id = Number(productId ?? product?.id);
      if (!id || Number.isNaN(id)) return;
      try {
        const updatedCount = await productsService.incrementProductView(id);
        if (!mounted) return;
        // Optimistically update product.viewCount in local state
        setProduct((prev) => {
          if (!prev) return prev as any;
          return { ...prev, viewCount: updatedCount } as ProductDto;
        });
      } catch (e) {
        // silently ignore; view increment is non-critical
        console.warn("View increment failed:", e);
      }
    };
    incrementView();
    return () => {
      mounted = false;
    };
  }, [user?.userId, productId]);

  // Load category products for slider
  useEffect(() => {
    async function loadCategoryProducts() {
      if (!product?.category?.id) {
        setCategoryProducts([]);
        return;
      }
      try {
        const res = await productsService.searchProducts(
          {
            pageNo: 0,
            pageSize: 10,
            "categoryId.eq": product.category.id,
            "status.eq": "ACTIVE",
            sort: "createdAt,desc",
          },
          { timeoutMs: 10000 }
        );
        const filtered = (res?.content ?? []).filter(
          (p) => p.id !== product.id
        );
        setCategoryProducts(filtered.slice(0, 10));
        console.log("Loaded category products:", filtered.length);
      } catch (e) {
        console.error("Failed to load category products", e);
        setCategoryProducts([]);
      }
    }
    loadCategoryProducts();
  }, [product?.category?.id, product?.id]);

  // Removed unused useEffect - offer amount is now handled by BidModal component

  // Load favorites and check if this product is favorited
  useEffect(() => {
    let mounted = true;
    const loadFavorites = async () => {
      if (!user?.userId || !product?.id) {
        if (mounted) {
          setIsFavorited(false);
          setFavoriteId(null);
        }
        return;
      }
      try {
        const res = await favoritesService.getMyFavorites({
          pageNo: 0,
          pageSize: 1000,
        });
        if (!mounted) return;
        const found = (res?.content ?? []).find(
          (f: any) =>
            Number(f?.product_id ?? f?.productId) === Number(product.id)
        );
        if (found) {
          setIsFavorited(true);
          setFavoriteId(
            Number(found?.favoriteId ?? found?.favoriteId ?? found?.id)
          );
        } else {
          setIsFavorited(false);
          setFavoriteId(null);
        }
      } catch (e) {
        console.error("Failed to load favorites", e);
      }
    };
    loadFavorites();
    return () => {
      mounted = false;
    };
  }, [user?.userId, product?.id]);

  // Fetch seller contact info
  useEffect(() => {
    let mounted = true;
    const fetchSellerContact = async () => {
      if (!product?.userId) {
        if (mounted) setSellerContactInfo(null);
        return;
      }
      try {
        // Get public user info from /users/{id} endpoint
        const res = await api.get(`/users/${product.userId}`);
        if (!mounted) return;

        const extractedEmail = res.data?.email ?? res.data?.data?.email;
        const extractedPhone =
          res.data?.phoneNumber ??
          res.data?.phone ??
          res.data?.data?.phoneNumber ??
          res.data?.data?.phone;

        setSellerContactInfo({
          email: extractedEmail,
          phone: extractedPhone,
        });
      } catch (e) {
        console.error("Failed to fetch seller contact info:", e);
        if (mounted) setSellerContactInfo(null);
      }
    };
    fetchSellerContact();
    return () => {
      mounted = false;
    };
  }, [product?.userId]);

  // Fetch current auction/donation price
  useEffect(() => {
    let mounted = true;
    const fetchAuctionPrice = async () => {
      if (!product?.id) return;

      try {
        if (product.isFree) {
          // Donation auction
          const auctionRes = await api.get(`/donation-auctions/product/${product.id}`);
          const auction = auctionRes.data?.data;
          if (mounted && auction?.currentPoints !== undefined) {
            setCurrentAuctionPrice(auction.currentPoints);
          }
        } else if (product.isNegotiable) {
          // Regular auction  
          const searchRes = await api.post("/auctions/search", {
            "productId.eq": product.id,
            pageNo: 0,
            pageSize: 1,
          });
          const auction = searchRes.data?.content?.[0];
          if (mounted && auction?.currentPrice !== undefined) {
            setCurrentAuctionPrice(Number(auction.currentPrice));
          }
        }
      } catch (error) {
        console.error("Failed to fetch auction price:", error);
      }
    };

    fetchAuctionPrice();
    return () => {
      mounted = false;
    };
  }, [product?.id, product?.isFree, product?.isNegotiable, bidRefreshKey]);

  const images = useMemo(() => {
    if (!product) return [] as string[];
    const imgs: string[] = [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      product.images.forEach((i: any) => i?.url && imgs.push(i.url));
    }
    if (product.mainImageUrl && !imgs.includes(product.mainImageUrl))
      imgs.unshift(product.mainImageUrl);
    return imgs.length ? imgs : ["/placeholder-image.png"];
  }, [product]);

  const seller = useMemo(() => {
    if (!product) return null;

    const email =
      sellerContactInfo?.email ??
      (product as any).sellerEmail ??
      (product as any).email;
    const phone =
      sellerContactInfo?.phone ??
      (product as any).sellerPhone ??
      (product as any).phone ??
      (product as any).phoneNumber;

    return {
      firstName: (product as any).sellerFirstName,
      lastName: (product as any).sellerLastName,
      avatarUrl:
        (product as any).sellerProfilePhotoUrl ??
        (product as any).sellerAvatarUrl ??
        (product as any).profilePhotoUrl ??
        undefined,
      email,
      phone,
      id: (product as any).userId ?? undefined,
    };
  }, [product, sellerContactInfo]);


  async function toggleFavorite() {
    // Check if user is authenticated
    if (!user?.userId) {
      setLoginModalMessage("You need to log in to add to favorites");
      setShowLoginModal(true);
      return;
    }
    if (!product?.id) return;
    try {
      if (favoriteId) {
        // Remove from favorites
        await favoritesService.removeFavorite(favoriteId);
        setIsFavorited(false);
        setFavoriteId(null);
      } else {
        // Add to favorites
        await favoritesService.createFavorite(Number(product.id));
        // Reload favorites to get the new favoriteId
        try {
          const res = await favoritesService.getMyFavorites({
            pageNo: 0,
            pageSize: 1000,
          });
          const found = (res?.content ?? []).find(
            (f: any) =>
              Number(f?.product_id ?? f?.productId) === Number(product.id)
          );
          if (found) {
            setFavoriteId(
              Number(found?.favoriteId ?? found?.favoriteId ?? found?.id)
            );
          }
        } catch (e) {
          console.error("Failed to reload favorites", e);
        }
        setIsFavorited(true);
      }

      // Wait a bit for backend to update favoriteCount
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Refresh product data from server to get updated favoriteCount
      try {
        const updatedProduct = await productsService.getProductById(
          Number(product.id)
        );
        console.log(
          "Updated product favoriteCount:",
          updatedProduct.favoriteCount
        );
        setProduct(updatedProduct as ProductDto);
      } catch (e) {
        console.error("Failed to refresh product data", e);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function handleMakeOfferSubmit(bidAmount: number) {
    if (!user?.userId || !product) {
      throw new Error("User not authenticated or product not found");
    }

    const isDonation = product.isFree;

    try {
      if (isDonation) {
        // DONATION AUCTION FLOW
        // 1. Get or create donation auction
        const auctionRes = await api.get(`/donation-auctions/product/${product.id}`);
        const auction = auctionRes.data?.data;

        if (!auction || !auction.id) {
          throw new Error("Donation auction not found for this product");
        }

        // 2. Place donation bid
        const bidPayload = {
          donationAuctionId: auction.id,
          userId: user.userId,
          bidPoints: Math.floor(bidAmount), // Points must be integer
        };

        await api.post("/donation-auction-bids/create", bidPayload);
        toast.success("Donation bid placed successfully! 🎉");
      } else {
        // REGULAR AUCTION FLOW
        // 1. Get or find auction by product
        let auctionId: number | null = null;

        try {
          const searchRes = await api.post("/auctions/search", {
            "productId.eq": product.id,
            pageNo: 0,
            pageSize: 1,
          });

          const existingAuction = searchRes.data?.content?.[0];
          if (existingAuction) {
            auctionId = existingAuction.auctionId || existingAuction.id;
          }
        } catch (searchErr) {
          console.log("No existing auction found, will need admin to create one");
        }

        if (!auctionId) {
          throw new Error("No active auction found for this product. The seller must create an auction first.");
        }

        // 2. Place auction bid
        const bidPayload = {
          auctionId,
          userId: user.userId,
          bidAmount: bidAmount,
        };

        await api.post("/auction-bids/create", bidPayload);
        toast.success("Bid placed successfully! 🎉");
      }

      // Refresh product data to show updated price and bid history
      try {
        const updatedProduct = await productsService.getProductById(Number(product.id));
        setProduct(updatedProduct as ProductDto);
        setBidRefreshKey(prev => prev + 1); // Force BidHistory to refresh
        console.log("Product data refreshed after bid");
      } catch (refreshErr) {
        console.error("Failed to refresh product data:", refreshErr);
        // Force BidHistory refresh even if product refresh fails
        setBidRefreshKey(prev => prev + 1);
        // If refresh fails, reload page as fallback
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }

    } catch (err: any) {
      console.error("Bid submission error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Failed to place bid";
      toast.error(errorMessage);
      throw err;
    }
  }

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const handleReportSubmit = async (reason: string, description: string) => {
    if (!user?.userId || !product?.id) return;

    await reportService.reportListing({
      reporterUserId: user.userId,
      reportedProductId: product.id,
      reportedUserId: product.userId,
      reason,
      description: description || undefined,
    });
  };

  // Show loading state while product is being fetched
  if (loading || !product) {
    return (
      <>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 size={48} className="animate-spin text-[#558f9e]" />
        </div>
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          <button
            onClick={() => navigate("/")}
            className="hover:text-gray-700 dark:hover:text-gray-300 hover:underline transition"
          >
            Marketplace
          </button>
          <span className="mx-2">/</span>
          <span>{product.category?.name ?? product.categoryName ?? ""}</span>
          <span className="mx-2">/</span>
          <span className="text-gray-800 dark:text-gray-200 font-medium">
            {product.title}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 gap-4">
              <div
                className="relative w-full h-[420px] rounded-lg overflow-hidden cursor-pointer"
                onClick={() => setShowFullscreenImage(true)}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${images[thumbIndex]}')` }}
                />
              </div>

              <div className="grid grid-cols-4 gap-4">
                {images.map((src, idx) => (
                  <div
                    key={idx}
                    onClick={() => setThumbIndex(idx)}
                    className={`w-full h-24 rounded bg-cover bg-center cursor-pointer ${idx === thumbIndex
                      ? "border-2 border-primary"
                      : "border-2 border-transparent hover:border-primary"
                      }`}
                    style={{ backgroundImage: `url('${src}')` }}
                  />
                ))}
              </div>

              <div className="mt-8 border-b border-light-beige dark:border-gray-700">
                <nav aria-label="Tabs" className="-mb-px flex space-x-8">
                  <button
                    onClick={() => setActiveTab("description")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === "description"
                      ? "text-primary border-primary"
                      : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300 dark:text-gray-400"
                      }`}
                  >
                    Description
                  </button>
                  <button
                    onClick={() => setActiveTab("details")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === "details"
                      ? "text-primary border-primary"
                      : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300 dark:text-gray-400"
                      }`}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setActiveTab("location")}
                    className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === "location"
                      ? "text-primary border-primary"
                      : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300 dark:text-gray-400"
                      }`}
                  >
                    Location
                  </button>
                </nav>
              </div>

              <div className="py-6">
                {activeTab === "description" && (
                  <div className="prose prose-sm sm:prose max-w-none">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#558f9e] to-[#469088] flex items-center justify-center">
                          <Package size={16} className="text-white" />
                        </div>
                        Product Description
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-base whitespace-pre-wrap">
                        {product.description || "No description available."}
                      </p>
                    </div>
                  </div>
                )}
                {activeTab === "details" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-5 border border-green-100 dark:border-green-800/30 hover:shadow-lg transition-shadow duration-200">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-md">
                          <DollarSign size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Price
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {product.isFree
                              ? "Donation"
                              : formatPrice(product.price)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-5 border border-blue-100 dark:border-blue-800/30 hover:shadow-lg transition-shadow duration-200">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                          <Package size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Condition
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {product.conditionStatus ??
                              product.productCondition ??
                              "-"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-5 border border-purple-100 dark:border-purple-800/30 hover:shadow-lg transition-shadow duration-200">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-md">
                          <Eye size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Views
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {product.viewCount ?? 0}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-xl p-5 border border-red-100 dark:border-red-800/30 hover:shadow-lg transition-shadow duration-200">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center shadow-md">
                          <Heart size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Favoritestes
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {product.favoriteCount ?? 0}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl p-5 border border-amber-100 dark:border-amber-800/30 hover:shadow-lg transition-shadow duration-200 sm:col-span-2">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
                          <Calendar size={24} className="text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Posted Date
                          </p>
                          <p className="text-xl font-bold text-gray-900 dark:text-white">
                            {product.createdAt
                              ? new Date(product.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === "location" && (
                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-xl p-6 border border-teal-100 dark:border-teal-800/30">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg">
                        <MapPin size={32} className="text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          Meeting Location
                        </h3>
                        <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                          {product.meetingLocation ??
                            product.meeting_location ??
                            "Location not specified"}
                        </p>
                        {(product.meetingLocation ||
                          product.meeting_location) && (
                            <div className="mt-4 pt-4 border-t border-teal-200 dark:border-teal-700">
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                💡 Agree on the meeting location with the seller
                                beforehand
                              </p>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-1 space-y-6">
            <div className="p-6 rounded-lg bg-white dark:bg-background-dark shadow-sm border border-light-beige dark:border-gray-700/50">
              <div className="flex justify-between items-start">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-light-green/30 text-accent dark:bg-light-green/20 dark:text-light-green">
                  {product.isFree
                    ? "Donation"
                    : (product as any)?.isNegotiable
                      ? "Auction"
                      : "For Sale"}
                </span>
              </div>
              <h1 className="text-3xl font-bold mt-4 text-gray-900 dark:text-white">
                {product.title}
              </h1>
              <CountdownDisplay product={product} className="mt-2" />
              <div className="mt-4">
                <div className="bg-white dark:bg-gray-800/50 rounded-xl p-5 border border-gray-200 dark:border-gray-700/50">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center">
                      {product.isFree ? (
                        <HandHeart size={40} className="text-[#558f9e] dark:text-[#2c9980]" />
                      ) : (product as any)?.isNegotiable ? (
                        <Gavel size={24} className="text-[#558f9e] dark:text-[#2c9980]" />
                      ) : (
                        <Tag size={24} className="text-[#558f9e] dark:text-[#2c9980]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                        {product.isFree
                          ? "Current Donation Points"
                          : (product as any)?.isNegotiable
                            ? "Current Price"
                            : "Price"}
                      </p>
                      <p className="text-3xl font-bold text-gray-900 dark:text-white">
                        {product.isFree
                          ? (currentAuctionPrice !== null ? `${currentAuctionPrice} Points` : "No bids yet")
                          : (product as any)?.isNegotiable
                            ? (currentAuctionPrice !== null ? formatPrice(currentAuctionPrice) : formatPrice(product.price))
                            : formatPrice(product.price)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-lg bg-white dark:bg-background-dark shadow-sm border border-light-beige dark:border-gray-700/50">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-4">
                Seller
              </p>
              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16">
                  {seller?.avatarUrl ? (
                    <div
                      className="w-16 h-16 rounded-full bg-cover bg-center ring-2 ring-gray-100 dark:ring-gray-700"
                      style={{
                        backgroundImage: `url('${seller.avatarUrl}')`,
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#558f9e] to-[#469088] flex items-center justify-center ring-2 ring-gray-100 dark:ring-gray-700">
                      <User size={28} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                    {(seller?.firstName ?? "") +
                      (seller?.lastName ? " " + seller.lastName : "")}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {(product as any).department ??
                      (product.user as any)?.department ??
                      ""}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  const productOwnerId = product.user?.id ?? (product as any).userId;
                  if (user?.userId && productOwnerId === user.userId) {
                    navigate('/profile');
                  } else {
                    navigate(`/user/${productOwnerId}`);
                  }
                }}
                className="mt-6 w-full text-center py-3 px-4 rounded-lg bg-gradient-to-r from-[#558f9e] to-[#469088] text-white text-sm font-bold hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                View Profile
              </button>
            </div>

            {(product.isNegotiable || product.isFree) && (
              <BidHistory
                productId={product.id}
                listingType={product.isFree ? 'DONATION' : 'AUCTION'}
                refreshKey={bidRefreshKey}
              />
            )}

            <div className="space-y-3">
              {/* Show Make an Offer/Bid button only for Auction and Donation */}
              {(product.isNegotiable || product.isFree) && (
                <button
                  onClick={() => {
                    if (!user?.userId) {
                      setLoginModalMessage(product.isFree ? "You need to log in to make a bid" : "You need to log in to make an offer");
                      setShowLoginModal(true);
                    } else {
                      setShowOffer(true);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-primary text-white hover:opacity-90 text-sm font-bold transition"
                >
                  <ShoppingCart size={18} />
                  {product.isFree ? "Make a Bid" : "Make an Offer"}
                </button>
              )}

              <button
                onClick={() => {
                  if (!user?.userId) {
                    setLoginModalMessage(
                      "You need to log in to view contact information"
                    );
                    setShowLoginModal(true);
                  } else {
                    setShowContact(true);
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#d4e0c8] text-gray-900 text-sm font-bold hover:bg-[#c4d0b8] hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
              >
                <Phone size={18} />
                Show Contact Information
              </button>

              <button
                onClick={toggleFavorite}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-light-green dark:border-gray-600 text-sm font-bold hover:bg-light-beige dark:hover:bg-gray-700 transition"
              >
                <Heart
                  size={18}
                  className={isFavorited ? "text-red-600" : ""}
                  {...(isFavorited
                    ? { fill: "currentColor", stroke: "currentColor" }
                    : {})}
                />
                {isFavorited ? "Remove from Favorites" : "Add to Favorites"}
              </button>

              <div className="flex justify-center">
                <button
                  onClick={() => {
                    if (!user?.userId) {
                      setLoginModalMessage(
                        "You need to log in to report this listing"
                      );
                      setShowLoginModal(true);
                    } else {
                      setShowReportModal(true);
                    }
                  }}
                  title="Report this listing"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/15 hover:bg-red-100 dark:hover:bg-red-900/25 border border-red-200 dark:border-red-800/30 transition-all duration-200 hover:shadow-sm"
                >
                  <AlertTriangle size={14} />
                  Report
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Contact modal */}
        {showContact && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowContact(false)}
          >
            <div
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md transform transition-all"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#558f9e] to-[#469088] p-6 rounded-t-2xl">
                <div className="flex items-center gap-4">
                  {seller?.avatarUrl ? (
                    <div
                      className="w-16 h-16 rounded-full bg-cover bg-center ring-4 ring-white/30"
                      style={{ backgroundImage: `url('${seller.avatarUrl}')` }}
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center ring-4 ring-white/30">
                      <User size={32} className="text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white">
                      {(seller?.firstName ?? "") +
                        (seller?.lastName ? " " + seller.lastName : "") ||
                        "Seller"}
                    </h3>
                    <p className="text-sm text-white/80">Contact Information</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                {/* Email */}
                {seller?.email && (
                  <div className="group bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                        <Mail size={20} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                          Email Address
                        </p>
                        <a
                          href={`mailto:${seller.email}`}
                          className="text-base font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors block break-all"
                        >
                          {seller.email}
                        </a>
                      </div>
                      <button
                        onClick={() => copyToClipboard(seller.email, "email")}
                        className="flex-shrink-0 p-2 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-all duration-200 hover:scale-110"
                        title="Kopyala"
                      >
                        {copiedField === "email" ? (
                          <Check size={20} className="text-green-500" />
                        ) : (
                          <Copy
                            size={20}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Phone */}
                {seller?.phone && (
                  <div className="group bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg">
                        <Phone size={20} className="text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                          Phone Number
                        </p>
                        <a
                          href={`tel:${seller.phone}`}
                          className="text-base font-semibold text-gray-900 dark:text-white hover:text-green-600 dark:hover:text-green-400 transition-colors block"
                        >
                          {seller.phone}
                        </a>
                      </div>
                      <button
                        onClick={() => copyToClipboard(seller.phone, "phone")}
                        className="flex-shrink-0 p-2 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-all duration-200 hover:scale-110"
                        title="Kopyala"
                      >
                        {copiedField === "phone" ? (
                          <Check size={20} className="text-green-500" />
                        ) : (
                          <Copy
                            size={20}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* No contact info */}
                {!seller?.email && !seller?.phone && (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3">
                      <Phone size={24} className="text-gray-400" />
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">
                      No contact information available
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Seller profile information not updated
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 pb-6">
                <button
                  onClick={() => setShowContact(false)}
                  className="w-full py-3 px-4 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bid Modal - Modern Component */}
        {product && (
          <BidModal
            isOpen={showOffer}
            onClose={() => setShowOffer(false)}
            onSubmit={handleMakeOfferSubmit}
            productTitle={product.title ?? "Product"}
            currentPrice={
              currentAuctionPrice !== null
                ? currentAuctionPrice
                : (product.isFree ? 0 : Number(product.price || 0))
            }
            minimumBid={
              currentAuctionPrice !== null
                ? (product.isFree
                  ? currentAuctionPrice + 1 // Donation: at least 1 point more
                  : Math.ceil(currentAuctionPrice * 1.05)) // Regular auction: 5% more
                : (product.isFree
                  ? 1  // Donation minimum is 1 point if no current price
                  : Math.ceil(Number(product.price || 0) * 1.05)) // Use starting price
            }
            isDonation={product.isFree ?? false}
            userPoints={user ? (user.donationPoints ?? 0) - (user.reservedPoints ?? 0) : undefined}
          />
        )}
      </main>

      {/* Category Products Slider */}
      {product?.category && (
        <section className="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                  Similar Products
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {product?.category?.name} - Other Products from This Category
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSliderIndex(Math.max(0, sliderIndex - 1))}
                  disabled={sliderIndex === 0}
                  className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
                  aria-label="Previous"
                >
                  <ChevronLeft
                    size={20}
                    className="text-gray-800 dark:text-white"
                  />
                </button>
                <button
                  onClick={() =>
                    setSliderIndex(
                      Math.min(
                        Math.max(0, categoryProducts.length - 4),
                        sliderIndex + 1
                      )
                    )
                  }
                  disabled={sliderIndex >= categoryProducts.length - 4}
                  className="p-3 rounded-full bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105"
                  aria-label="Sonraki"
                >
                  <ChevronRight
                    size={20}
                    className="text-gray-800 dark:text-white"
                  />
                </button>
              </div>
            </div>

            <div className="relative overflow-hidden">
              {categoryProducts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 dark:text-gray-400">
                    No other products in this category.
                  </p>
                </div>
              ) : (
                <div
                  className="flex gap-6 transition-transform duration-700 ease-out"
                  style={{
                    transform: `translateX(-${sliderIndex * (100 / 4)}%)`,
                  }}
                >
                  {categoryProducts.map((p) => (
                    <article
                      key={p.id}
                      className="flex-none w-[calc(25%-18px)] min-w-[280px] cursor-pointer group"
                      onClick={() => {
                        navigate(`/product/${p.id}`, { state: { product: p } });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
                        <div className="relative w-full h-64 bg-gray-100 dark:bg-gray-700 overflow-hidden">
                          {p.images && p.images.length > 0 ? (
                            <img
                              src={(p.images[0] as any)?.url ?? ""}
                              alt={p.title ?? "Product"}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <span className="text-sm">No image</span>
                            </div>
                          )}

                          {/* Gradient overlay */}
                          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />

                          {/* Price badge */}
                          <div className="absolute top-3 right-3 px-4 py-2 rounded-full bg-white/95 dark:bg-black/80 backdrop-blur-sm text-sm font-bold text-[#558f9e] shadow-lg">
                            {p.isFree
                              ? "Donation"
                              : formatPrice(p.price as any)}
                          </div>

                          {/* Quick view on hover */}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                            <div className="bg-white/95 dark:bg-black/80 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-gray-800 dark:text-white flex items-center gap-2 shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                              <Eye size={16} />
                              View
                            </div>
                          </div>
                        </div>

                        <div className="p-5">
                          <h3 className="font-bold text-gray-900 dark:text-gray-100 line-clamp-2 text-base mb-2 min-h-[3rem]">
                            {p.title}
                          </h3>

                          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-4 min-h-[2.5rem]">
                            {p.description ?? ""}
                          </p>

                          <div className="flex items-center gap-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                            {p.user && (p.user as any)?.avatarUrl ? (
                              <div
                                className="w-8 h-8 rounded-full bg-cover bg-center flex-shrink-0 ring-2 ring-gray-100 dark:ring-gray-700"
                                style={{
                                  backgroundImage: `url('${(p.user as any).avatarUrl
                                    }')`,
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                                <User size={14} className="text-gray-500" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">
                                {[
                                  (p.user as any)?.firstName ??
                                  (p as any)?.sellerFirstName ??
                                  "",
                                  (p.user as any)?.lastName ??
                                  (p as any)?.sellerLastName ??
                                  "",
                                ]
                                  .filter(Boolean)
                                  .join(" ") ||
                                  (p.user as any)?.name ||
                                  "User"}
                              </p>
                              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                {p.createdAt
                                  ? new Date(p.createdAt).toLocaleDateString(
                                    "en-US"
                                  )
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Progress dots */}
            {categoryProducts.length > 4 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {Array.from({
                  length: Math.max(1, categoryProducts.length - 3),
                }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSliderIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${idx === sliderIndex
                      ? "w-8 bg-[#558f9e]"
                      : "w-2 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400"
                      }`}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Login Modal for protected actions */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message={loginModalMessage}
      />

      {/* Report Listing Modal */}
      <ReportListingModal
        isOpen={showReportModal}
        productId={product?.id ?? 0}
        productTitle={product?.title ?? "Product"}
        sellerUserId={product?.userId}
        onClose={() => setShowReportModal(false)}
        onSubmit={handleReportSubmit}
      />

      {/* Fullscreen Image Modal */}
      {showFullscreenImage && (
        <div
          ref={fullscreenModalRef}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 outline-none"
          onClick={() => setShowFullscreenImage(false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setThumbIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setThumbIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
            } else if (e.key === "Escape") {
              setShowFullscreenImage(false);
            }
          }}
          tabIndex={0}
        >
          {/* Close Button */}
          <button
            onClick={() => setShowFullscreenImage(false)}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all duration-200 hover:scale-110 z-10"
            aria-label="Close fullscreen"
          >
            <X size={24} />
          </button>

          {/* Previous Image Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setThumbIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all duration-200 hover:scale-110 z-10"
              aria-label="Previous image"
            >
              <ChevronLeft size={28} />
            </button>
          )}

          {/* Next Image Button */}
          {images.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setThumbIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all duration-200 hover:scale-110 z-10"
              aria-label="Next image"
            >
              <ChevronRight size={28} />
            </button>
          )}

          {/* Image */}
          <img
            src={images[thumbIndex]}
            alt={product.title || "Product image"}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Image Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/10 text-white text-sm font-medium">
              {thumbIndex + 1} / {images.length}
            </div>
          )}
        </div>
      )}
    </>
  );
}
