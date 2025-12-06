import React, { createContext, useContext, useState } from "react";
import type { Product } from "../types/product";

interface SearchContextType {
  query: string;
  category: string;
  results: Product[];
  setQuery: (q: string) => void;
  setCategory: (c: string) => void;
  setResults: (r: Product[]) => void;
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
  const [category, setCategory] = useState("");
  const [results, setResults] = useState<Product[]>([]);

  return (
    <SearchContext.Provider
      value={{ query, category, results, setQuery, setCategory, setResults }}
    >
      {children}
    </SearchContext.Provider>
  );
};
