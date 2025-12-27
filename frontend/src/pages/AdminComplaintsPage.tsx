import { useState, useEffect, useCallback } from "react";
import { Search, X } from "lucide-react";
import AdminSidebar from "../components/AdminSidebar";
import ProductDetailModal from "../components/ProductDetailModal";
import {
  searchReports,
  deleteReport,
  type ReportView,
  type SearchResponse,
} from "../api/reportsService";
import { useAuth } from "../hooks/useAuth";

export default function AdminComplaintsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<ReportView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "resolved">(
    "all"
  );
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isReportDetailOpen, setIsReportDetailOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportView | null>(null);
  const [resolveNotes, setResolveNotes] = useState("");
  const [isResolving, setIsResolving] = useState(false);
  const pageSize = 10;

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filters: Record<string, unknown> = {
        pageNo: page,
        pageSize: pageSize,
        sort: "createdAt,desc",
      };

      // Add status filter
      if (statusFilter === "open") {
        filters["isActive.bool"] = true;
      } else if (statusFilter === "resolved") {
        filters["isActive.bool"] = false;
      }

      // Add search filter if query exists - search in description or reason
      if (searchQuery.trim()) {
        // Search in description or reason
        filters["reportDescription.ilike"] = searchQuery.trim();
      }

      const response: SearchResponse<ReportView> = await searchReports(filters);
      setReports(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      console.error("Failed to fetch reports:", err);
      setError("Failed to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
  };

  const handleViewProduct = (productId: number | undefined) => {
    if (productId) {
      setSelectedProductId(productId);
      setIsProductModalOpen(true);
    }
  };

  const handleViewReportDetail = (report: ReportView) => {
    setSelectedReport(report);
    setResolveNotes("");
    setIsReportDetailOpen(true);
  };

  const handleResolveReport = async () => {
    if (!selectedReport || !user) return;

    setIsResolving(true);
    try {
      const userId = user.userId || 0;
      await deleteReport(
        selectedReport.reportId,
        userId,
        resolveNotes || "Resolved by admin"
      );
      setIsReportDetailOpen(false);
      setSelectedReport(null);
      fetchReports();
    } catch (err) {
      console.error("Failed to resolve report:", err);
      alert("Failed to resolve report. Please try again.");
    } finally {
      setIsResolving(false);
    }
  };

  const getStatusStyles = (isActive: boolean) => {
    if (isActive) {
      return "bg-yellow-100 text-yellow-800";
    } else {
      return "bg-green-100 text-green-800";
    }
  };

  const getStatusLabel = (isActive: boolean) => {
    return isActive ? "Open" : "Resolved";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#f9f9f9] overflow-x-hidden font-['Public_Sans']">
      <div className="flex flex-1">
        <AdminSidebar activePage="complaints" />

        <main className="flex-1 p-8 bg-[#f9f9f9]">
          <div className="mx-auto max-w-7xl">
            {/* Header */}
            <div className="flex flex-wrap justify-between gap-3 mb-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-[#1f2937] text-3xl font-bold tracking-tight">
                  Manage Product Complaints
                </h1>
                <p className="text-[#6b7280] text-base font-normal leading-normal">
                  Review and resolve user-submitted complaints about products.
                  {totalElements > 0 && (
                    <span className="ml-1">
                      ({totalElements} total complaints)
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="space-y-4">
              <form
                onSubmit={handleSearch}
                className="flex flex-col sm:flex-row gap-4"
              >
                {/* Search Input */}
                <div className="flex-1">
                  <div className="flex w-full h-12 items-center rounded-lg border border-[#e0e1c6] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#558f9e]">
                    <div className="flex items-center justify-center pl-4 pr-2">
                      <Search size={20} className="text-[#6b7280]" />
                    </div>
                    <input
                      className="flex-1 h-full bg-transparent text-[#1f2937] focus:outline-none placeholder:text-[#6b7280] pr-4 text-base font-normal leading-normal"
                      placeholder="Search by description or reason..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setPage(0);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleSearch(e);
                        }
                      }}
                    />
                  </div>
                </div>

                {/* Filter Buttons */}
                <div className="flex gap-3 items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("all");
                      setPage(0);
                    }}
                    className={`flex h-12 shrink-0 items-center justify-center rounded-lg px-4 py-2 transition-colors ${
                      statusFilter === "all"
                        ? "bg-[#558f9e] text-white"
                        : "bg-white border border-[#e0e1c6] text-[#1f2937] hover:bg-gray-50"
                    }`}
                  >
                    <p className="text-sm font-medium leading-normal">All</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("open");
                      setPage(0);
                    }}
                    className={`flex h-12 shrink-0 items-center justify-center rounded-lg px-4 py-2 transition-colors ${
                      statusFilter === "open"
                        ? "bg-[#558f9e] text-white"
                        : "bg-white border border-[#e0e1c6] text-[#1f2937] hover:bg-gray-50"
                    }`}
                  >
                    <p className="text-sm font-medium leading-normal">Open</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("resolved");
                      setPage(0);
                    }}
                    className={`flex h-12 shrink-0 items-center justify-center rounded-lg px-4 py-2 transition-colors ${
                      statusFilter === "resolved"
                        ? "bg-[#558f9e] text-white"
                        : "bg-white border border-[#e0e1c6] text-[#1f2937] hover:bg-gray-50"
                    }`}
                  >
                    <p className="text-sm font-medium leading-normal">
                      Resolved
                    </p>
                  </button>
                </div>
              </form>

              {/* Table */}
              <div className="overflow-hidden rounded-lg border border-[#e0e1c6] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Reason
                        </th>
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Description
                        </th>
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Reporter
                        </th>
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Date Filed
                        </th>
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-[#1f2937] text-sm font-medium leading-normal">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0e1c6]">
                      {loading ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center">
                            <div className="flex justify-center items-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#558f9e]"></div>
                            </div>
                          </td>
                        </tr>
                      ) : error ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-8 text-center text-red-500"
                          >
                            {error}
                            <button
                              onClick={fetchReports}
                              className="ml-2 text-[#558f9e] hover:underline"
                            >
                              Retry
                            </button>
                          </td>
                        </tr>
                      ) : reports.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-8 text-center text-[#6b7280]"
                          >
                            No complaints found.
                          </td>
                        </tr>
                      ) : (
                        reports.map((report) => (
                          <tr
                            key={report.reportId}
                            className="hover:bg-gray-50"
                          >
                            <td className="px-4 py-3">
                              <p className="text-[#1f2937] text-sm font-medium leading-normal">
                                {report.reportReason}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-[#6b7280] text-sm font-normal leading-normal truncate max-w-xs">
                                {report.reportDescription || "No description"}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-[#469088] text-sm font-medium leading-normal">
                                {report.reporterFirstName}{" "}
                                {report.reporterLastName}
                              </p>
                              <p className="text-[#6b7280] text-xs font-normal">
                                {report.reporterEmail}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-[#6b7280] text-sm font-normal leading-normal">
                              {formatDate(report.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyles(
                                  report.isActive
                                )}`}
                              >
                                {getStatusLabel(report.isActive)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-x-2">
                                <button
                                  onClick={() => handleViewReportDetail(report)}
                                  className="px-3 py-1 rounded-md text-sm font-medium leading-normal bg-[#469088] text-white hover:bg-[#469088]/90 transition-colors"
                                >
                                  Review
                                </button>
                                {report.reportedProductId && (
                                  <button
                                    onClick={() =>
                                      handleViewProduct(
                                        report.reportedProductId
                                      )
                                    }
                                    className="px-3 py-1 rounded-md text-sm font-medium leading-normal bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                                  >
                                    View Product
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <p className="text-[#6b7280] text-sm">
                    Showing {page * pageSize + 1} to{" "}
                    {Math.min((page + 1) * pageSize, totalElements)} of{" "}
                    {totalElements} complaints
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage(Math.max(0, page - 1))}
                      disabled={page === 0}
                      className="px-3 py-1 rounded-md border border-[#e0e1c6] text-sm font-medium text-[#1f2937] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-1 text-sm text-[#6b7280]">
                      Page {page + 1} of {totalPages}
                    </span>
                    <button
                      onClick={() =>
                        setPage(Math.min(totalPages - 1, page + 1))
                      }
                      disabled={page === totalPages - 1}
                      className="px-3 py-1 rounded-md border border-[#e0e1c6] text-sm font-medium text-[#1f2937] hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Product Detail Modal */}
        {isProductModalOpen && selectedProductId && (
          <ProductDetailModal
            productId={selectedProductId}
            isOpen={isProductModalOpen}
            onClose={() => {
              setIsProductModalOpen(false);
              setSelectedProductId(null);
            }}
          />
        )}

        {/* Report Detail Modal */}
        {isReportDetailOpen && selectedReport && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 bg-white border-b border-[#e0e1c6] px-6 py-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#1f2937]">
                  Report Details
                </h2>
                <button
                  onClick={() => setIsReportDetailOpen(false)}
                  className="text-[#6b7280] hover:text-[#1f2937]"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Content */}
              <div className="px-6 py-4 space-y-4">
                {/* Reason & Status */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#1f2937] mb-1">
                      Reason
                    </label>
                    <p className="text-sm text-[#6b7280]">
                      {selectedReport.reportReason}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1f2937] mb-1">
                      Status
                    </label>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusStyles(
                        selectedReport.isActive
                      )}`}
                    >
                      {getStatusLabel(selectedReport.isActive)}
                    </span>
                  </div>
                </div>

                {/* Reporter Info */}
                <div className="border-t border-[#e0e1c6] pt-4">
                  <h3 className="text-sm font-semibold text-[#1f2937] mb-3">
                    Reporter Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#6b7280] mb-1">
                        Name
                      </label>
                      <p className="text-sm text-[#1f2937]">
                        {selectedReport.reporterFirstName}{" "}
                        {selectedReport.reporterLastName}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6b7280] mb-1">
                        Email
                      </label>
                      <p className="text-sm text-[#1f2937]">
                        {selectedReport.reporterEmail}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6b7280] mb-1">
                        Department
                      </label>
                      <p className="text-sm text-[#1f2937]">
                        {selectedReport.reporterDepartment || "N/A"}
                      </p>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6b7280] mb-1">
                        Class Level
                      </label>
                      <p className="text-sm text-[#1f2937]">
                        {selectedReport.reporterClassLevel || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="border-t border-[#e0e1c6] pt-4">
                  <label className="block text-sm font-medium text-[#1f2937] mb-2">
                    Description
                  </label>
                  <p className="text-sm text-[#6b7280] whitespace-pre-wrap">
                    {selectedReport.reportDescription ||
                      "No description provided"}
                  </p>
                </div>

                {/* Reported Product/User Info */}
                {selectedReport.reportedProductId && (
                  <div className="border-t border-[#e0e1c6] pt-4">
                    <h3 className="text-sm font-semibold text-[#1f2937] mb-3">
                      Reported Product
                    </h3>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs font-medium text-[#6b7280] mb-1">
                          Title
                        </label>
                        <p className="text-sm text-[#1f2937]">
                          {selectedReport.reportedProductTitle}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#6b7280] mb-1">
                          Seller
                        </label>
                        <p className="text-sm text-[#1f2937]">
                          {selectedReport.reportedProductSellerFirstName}{" "}
                          {selectedReport.reportedProductSellerLastName}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#6b7280] mb-1">
                          Price
                        </label>
                        <p className="text-sm text-[#1f2937]">
                          {selectedReport.reportedProductIsFree
                            ? "Free"
                            : `₺${selectedReport.reportedProductPrice}`}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Reviewed Info */}
                {!selectedReport.isActive && selectedReport.reviewedAt && (
                  <div className="border-t border-[#e0e1c6] pt-4">
                    <h3 className="text-sm font-semibold text-[#1f2937] mb-3">
                      Review Details
                    </h3>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs font-medium text-[#6b7280] mb-1">
                          Reviewed By
                        </label>
                        <p className="text-sm text-[#1f2937]">
                          {selectedReport.reviewedByFirstName}{" "}
                          {selectedReport.reviewedByLastName}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#6b7280] mb-1">
                          Reviewed At
                        </label>
                        <p className="text-sm text-[#1f2937]">
                          {formatDate(selectedReport.reviewedAt)}
                        </p>
                      </div>
                      {selectedReport.adminNotes && (
                        <div>
                          <label className="block text-xs font-medium text-[#6b7280] mb-1">
                            Admin Notes
                          </label>
                          <p className="text-sm text-[#6b7280] whitespace-pre-wrap">
                            {selectedReport.adminNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Admin Notes Input */}
                {selectedReport.isActive && (
                  <div className="border-t border-[#e0e1c6] pt-4">
                    <label className="block text-sm font-medium text-[#1f2937] mb-2">
                      Admin Notes
                    </label>
                    <textarea
                      value={resolveNotes}
                      onChange={(e) => setResolveNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-[#e0e1c6] rounded-lg text-[#1f2937] focus:outline-none focus:ring-2 focus:ring-[#558f9e] text-sm"
                      placeholder="Add notes about your review decision..."
                      rows={4}
                    />
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-[#e0e1c6] px-6 py-4 flex justify-end gap-3">
                <button
                  onClick={() => setIsReportDetailOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#e0e1c6] text-[#1f2937] hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                {selectedReport.isActive && (
                  <button
                    onClick={handleResolveReport}
                    disabled={isResolving}
                    className="px-4 py-2 rounded-lg bg-[#469088] text-white hover:bg-[#469088]/90 transition-colors disabled:opacity-50"
                  >
                    {isResolving ? "Resolving..." : "Mark as Resolved"}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <link
        href="https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,100..900;1,100..900&display=swap"
        rel="stylesheet"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
        rel="stylesheet"
      />
    </div>
  );
}
