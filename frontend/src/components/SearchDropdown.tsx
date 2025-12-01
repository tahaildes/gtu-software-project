import React, { useEffect, useState, useRef } from "react";
import { useSearch } from "../context/SearchContext";
import { fetchCategories } from "../api/categories";
import { searchProducts } from "../api/search";
import { ChevronDown, Search } from "lucide-react";
import type { CategoryResponseDTO } from "../types/api";

export default function SearchDropdown() {
  const [categories, setCategories] = useState<CategoryResponseDTO[]>([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { query, category, setQuery, setCategory, setResults } = useSearch();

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
    const products = await searchProducts(query, category);
    setResults(products);
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center">
        {/* Search input */}
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Search for anything..."
            className="w-full rounded-l-lg border border-gray-300 bg-white dark:bg-gray-800 text-gray-900 dark:text-white pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#558f9e]"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search size={18} />
          </div>
        </div>

        {/* Category dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            className="flex items-center gap-2 px-4 h-[42px] bg-gray-200 dark:bg-gray-700 border-l border-gray-300 dark:border-gray-600 rounded-r-lg text-sm hover:bg-gray-300 dark:hover:bg-gray-600"
            onClick={() => setOpen(!open)}
          >
            {category || "All Categories"}
            <ChevronDown size={16} />
          </button>

          {open && (
            <div className="absolute top-full mt-1 left-0 w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded shadow z-50 max-h-60 overflow-y-auto">
              {categories.map((c, idx) => (
                <div
                  key={
                    typeof c === "string" ? c : c.id ?? c.name ?? `cat-${idx}`
                  } // fallback: index
                  onClick={() => {
                    setCategory(typeof c === "string" ? c : c.name ?? "");
                    setOpen(false);
                  }}
                  className="px-4 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {typeof c === "string" ? c : c.name ?? "Unnamed Category"}{" "}
                  {/* fallback isim */}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search button */}
        <button
          className="ml-2 px-4 py-2 rounded-md bg-[#558f9e] text-white text-sm hover:opacity-95"
          onClick={handleSearch}
        >
          Search
        </button>
      </div>
    </div>
  );
}
