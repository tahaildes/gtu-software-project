import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSearch } from "../context/SearchContext";
import { fetchCategories } from "../api/categories";
import { ChevronDown, Search, X } from "lucide-react";
import type { CategoryResponseDTO } from "../types/api";

export default function SearchDropdown() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryResponseDTO[]>([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { query, category, setQuery, setCategory, setIsSearching } =
    useSearch();

  useEffect(() => {
    fetchCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;

    // SearchContext'e arama parametrelerini kaydet
    setIsSearching(true);

    // Home sayfasına git
    navigate("/");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2">
        {/* Search input */}
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Search..."
            className="w-full rounded-full border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-12 pr-4 py-2.5 text-sm focus:outline-none focus:border-transparent focus:ring-2 focus:ring-[#558f9e]/50 transition-all duration-200 shadow-sm hover:shadow-md"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 pointer-events-none">
            <Search size={18} className="text-[#558f9e]" />
          </div>
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            className="flex items-center gap-2 px-4 h-[42px] bg-gradient-to-r from-[#558f9e] to-[#469088] dark:from-[#558f9e]/80 dark:to-[#469088]/80 hover:from-[#469088] hover:to-[#3a7f7a] text-white rounded-full text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
            onClick={() => setOpen(!open)}
          >
            <span className="hidden sm:inline text-sm">
              {category?.name || "Categories"}
            </span>
            <ChevronDown
              size={16}
              className={`transition-transform duration-200 ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          {open && (
            <div className="absolute top-full mt-2 right-0 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-200">
              <div
                onClick={() => {
                  setCategory(null);
                  setOpen(false);
                }}
                className={`px-4 py-3 cursor-pointer hover:bg-[#558f9e]/10 dark:hover:bg-[#558f9e]/20 transition-colors duration-150 font-medium text-gray-900 dark:text-white ${
                  !category ? "bg-[#558f9e]/5 dark:bg-[#558f9e]/10" : ""
                }`}
              >
                All Categories
              </div>
              {categories.map((c) => (
                <div
                  key={c.id}
                  onClick={() => {
                    setCategory(c);
                    setOpen(false);
                  }}
                  className={`px-4 py-3 cursor-pointer hover:bg-[#558f9e]/10 dark:hover:bg-[#558f9e]/20 transition-colors duration-150 text-gray-900 dark:text-white border-t border-gray-100 dark:border-gray-700 ${
                    category?.id === c.id
                      ? "bg-[#558f9e]/5 dark:bg-[#558f9e]/10 font-medium"
                      : ""
                  }`}
                >
                  {c.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search button */}
        <button
          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#558f9e] to-[#469088] hover:from-[#469088] hover:to-[#3a7f7a] text-white font-medium text-sm transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 whitespace-nowrap"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>
    </div>
  );
}
