// src/components/Header.tsx
import { useContext, useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { storage } from "../utils/storage";

import type { User } from "../types/user";
import SearchDropdown from "./SearchDropdown";

interface HeaderProps {
  searchDisabled?: boolean;
}

export default function Header({ searchDisabled = false }: HeaderProps) {
  const navigate = useNavigate();
  const {
    user: ctxUser,
    token,
    logout,
  } = useContext(AuthContext) as {
    user: User | null;
    token: string | null;
    logout: () => void;
  };

  const user = useMemo(() => {
    if (ctxUser) return ctxUser;
    if (token) return storage.getUser?.() ?? null;
    return null;
  }, [ctxUser, token]);

  const handleProfileClick = () => {
    setOpen(false);
    navigate("/profile");
  };
  const handleLoginClick = () => navigate("/login");

  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    minWidth?: number;
  } | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScrollOrResize = () => {
      if (!open) return;
      updatePosition();
    };

    document.addEventListener("click", onDocClick);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open]);

  const updatePosition = () => {
    const btn = buttonRef.current;
    if (!btn) return setPos(null);
    const rect = btn.getBoundingClientRect();
    const gap = 8;
    const top = rect.bottom + gap;
    const left = Math.max(8, rect.left);
    setPos({ top, left, minWidth: Math.max(rect.width, 160) });
  };

  useEffect(() => {
    if (open) updatePosition();
  }, [open]);

  const initials = (u?: User | null) => {
    const name = u?.fullName ?? u?.email ?? "";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0 || !parts[0]) return "U";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <header className="flex items-center justify-between whitespace-nowrap border-b border-[#e0e1c6] dark:border-gray-700 px-10 py-3 bg-white dark:bg-gray-900">
      {/* LOGO */}
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-3 text-gray-900 dark:text-white">
          <div className="size-6 text-[#558f9e]">
            <svg
              fill="none"
              viewBox="0 0 48 48"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M24 45.8096C19.6865 45.8096 15.4698 44.5305 11.8832 42.134C8.29667 39.7376 5.50128 36.3314 3.85056 32.3462C2.19985 28.361 1.76794 23.9758 2.60947 19.7452C3.451 15.5145 5.52816 11.6284 8.57829 8.5783C11.6284 5.52817 15.5145 3.45101 19.7452 2.60948C23.9758 1.76795 28.361 2.19986 32.3462 3.85057C36.3314 5.50129 39.7376 8.29668 42.134 11.8833C44.5305 15.4698 45.8096 19.6865 45.8096 24L24 24L24 45.8096Z"
                fill="currentColor"
              ></path>
            </svg>
          </div>
          <h2
            className="text-xl font-bold cursor-pointer"
            onClick={() => navigate("/")}
          >
            CampusLink
          </h2>
        </div>
      </div>

      {/* SEARCH + CATEGORY */}
      {!searchDisabled && (
        <div className="flex-1 max-w-2xl px-8">
          <SearchDropdown />
        </div>
      )}

      {/* PROFILE / LOGIN */}
      <div className="flex items-center gap-4">
        {user ? (
          <div className="relative flex items-center gap-3">
            <button
              ref={buttonRef}
              onClick={() => setOpen((prev) => !prev)}
              onMouseEnter={() => setOpen(true)}
              aria-haspopup="menu"
              aria-expanded={open}
              className="flex items-center gap-3 rounded-md px-2 py-1 hover:bg-[#e0e1c6]/50 dark:hover:bg-gray-800"
              title={user.fullName ?? user.email ?? "Profile"}
            >
              {user.profilePhotoUrl ? (
                <div
                  className="h-10 w-10 rounded-full bg-cover bg-center relative"
                  style={{ backgroundImage: `url("${user.profilePhotoUrl}")` }}
                >
                  <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#469088] border-2 border-[#f9f9f9] dark:border-[#101922]" />
                </div>
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-semibold text-gray-700 dark:text-gray-200 relative">
                  {initials(user)}
                  <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#469088] border-2 border-[#f9f9f9] dark:border-[#101922]" />
                </div>
              )}
              <span className="hidden sm:inline text-sm text-gray-900 dark:text-white">
                {user.fullName ?? user.email}
              </span>
            </button>

            {/* Dropdown menu rendered in portal to avoid clipping */}
            {open &&
              pos &&
              createPortal(
                <div
                  ref={menuRef}
                  style={{
                    top: pos.top,
                    left: pos.left,
                    minWidth: pos.minWidth,
                    position: "fixed",
                  }}
                  className="z-50 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl overflow-hidden transform transition-all duration-150"
                >
                  <div className="py-1">
                    <button
                      onClick={() => {
                        handleProfileClick();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Profilim
                    </button>
                    <button
                      onClick={() => {
                        logout();
                        setOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Log out
                    </button>
                  </div>
                </div>,
                document.body
              )}
          </div>
        ) : (
          <button
            onClick={handleLoginClick}
            className="px-4 py-1 rounded-md bg-[#558f9e] text-white text-sm hover:opacity-95"
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
}
