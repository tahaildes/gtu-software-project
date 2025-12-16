import React, { createContext, useContext, useState } from "react";
import type { Product } from "../types/product";
import type { CategoryResponseDTO } from "../types/api";

interface SearchContextType {
  query: string;
  category: CategoryResponseDTO | null;
  results: Product[];
  isSearching: boolean;
  setQuery: (q: string) => void;
  setCategory: (c: CategoryResponseDTO | null) => void;
  setResults: (r: Product[]) => void;
  setIsSearching: (s: boolean) => void;
  clearSearch: () => void;
}

export const SearchContext = createContext<SearchContextType | undefined>(
  undefined
);

export const useSearch = () => {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearch must be inside SearchProvider");
  return ctx;
};

export const SearchProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryResponseDTO | null>(null);
  const [results, setResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const clearSearch = () => {
    setQuery("");
    setCategory(null);
    setResults([]);
    setIsSearching(false);
  };

  return (
    <SearchContext.Provider
      value={{
        query,
        category,
        results,
        isSearching,
        setQuery,
        setCategory,
        setResults,
        setIsSearching,
        clearSearch,
      }}
    >
      {children}
    </SearchContext.Provider>
  );
};
