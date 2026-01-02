import { useContext, useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { storage } from "../utils/storage";
import {
  User as UserIcon,
  LogOut as LogOutIcon,
  Link as LucideLink,
  Shield as ShieldIcon,
} from "lucide-react";

import type { User } from "../types/user";
import SearchDropdown from "./SearchDropdown";

interface HeaderProps {
  searchDisabled?: boolean;
  onMenuClick?: () => void;
  showMenuButton?: boolean;
}

export default function Header({ searchDisabled = false, onMenuClick, showMenuButton = false }: HeaderProps) {
  const navigate = useNavigate();
  const {
    user: ctxUser,
    logout,
  } = useContext(AuthContext) as {
    user: User | null;
    logout: () => void;
  };

  const user = useMemo(() => {
    // Prioritize context user (always most up-to-date)
    if (ctxUser) return ctxUser;
    // Fallback to storage only if no context
    return storage.getUser?.() ?? null;
  }, [ctxUser]);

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
    left?: number;
    right?: number;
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
    // Align to right edge on mobile, left edge on desktop
    const right = window.innerWidth - rect.right;
    const left = window.innerWidth < 768 ? undefined : Math.max(8, rect.left);
    setPos({ top, left, right: window.innerWidth < 768 ? Math.max(8, right) : undefined, minWidth: Math.max(rect.width, 160) });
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
    <header className="flex items-center justify-between whitespace-nowrap border-b border-[#e0e1c6] dark:border-gray-700 px-4 md:px-10 py-3 bg-white dark:bg-gray-900">
      {/* LOGO */}
      <div className="flex items-center gap-3 md:gap-8">
        {/* Hamburger Menu - Only on mobile */}
        {showMenuButton && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        )}

        <div
          className="flex items-center gap-3 text-gray-900 dark:text-white cursor-pointer"
          onClick={() => navigate("/")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate("/");
            }
          }}
        >
          <div className="size-6 text-teal-700">
            <LucideLink size={24} strokeWidth={1.5} />
          </div>
          <h2 className={`text-lg md:text-xl font-bold ${searchDisabled ? '' : 'hidden md:block'}`}>
            CampusLink
          </h2>
        </div>
      </div>

      {/* SEARCH + CATEGORY */}
      {!searchDisabled && (
        <div className="flex-1 max-w-2xl px-2 md:px-8">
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
              aria-haspopup="menu"
              aria-expanded={open}
              className="flex items-center gap-3 rounded-full px-2 py-1.5 hover:bg-gradient-to-r hover:from-[#558f9e]/10 hover:to-[#469088]/10 dark:hover:from-[#558f9e]/20 dark:hover:to-[#469088]/20 transition-all duration-200 border border-transparent hover:border-[#558f9e]/30"
              title={user.fullName ?? user.email ?? "Profile"}
            >
              {user.profilePhotoUrl ? (
                <div
                  className="h-10 w-10 rounded-full bg-cover bg-center relative ring-2 ring-[#558f9e]/30 hover:ring-[#558f9e]/60 transition-all duration-200"
                  style={{ backgroundImage: `url("${user.profilePhotoUrl}")` }}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#558f9e] to-[#469088] flex items-center justify-center text-sm font-bold text-white ring-2 ring-[#558f9e]/30 hover:ring-[#558f9e]/60 transition-all duration-200">
                  {initials(user)}
                </div>
              )}
              <span className="hidden sm:inline text-sm text-gray-900 dark:text-white font-medium max-w-[120px] truncate">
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
                    right: pos.right,
                    minWidth: pos.minWidth,
                    position: "fixed",
                  }}
                  className="z-50 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-2xl overflow-hidden backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200"
                >
                  <div className="py-2">
                    {/* Admin Panel - only show for admins */}
                    {user.role === 'ADMIN' && (
                      <>
                        <button
                          onClick={() => {
                            setOpen(false);
                            navigate('/admin');
                          }}
                          className="w-full text-left px-4 py-3 text-sm text-gray-800 dark:text-gray-100 hover:bg-gradient-to-r hover:from-[#558f9e]/10 hover:to-[#469088]/10 dark:hover:from-[#558f9e]/20 dark:hover:to-[#469088]/20 flex items-center gap-3 transition-all duration-150 font-medium"
                        >
                          <div className="p-1.5 bg-[#558f9e]/10 dark:bg-[#558f9e]/20 rounded-lg">
                            <ShieldIcon size={16} className="text-[#558f9e]" />
                          </div>
                          Admin Panel
                        </button>
                        <div className="border-t border-gray-100 dark:border-gray-700"></div>
                      </>
                    )}
                    <button
                      onClick={() => {
                        handleProfileClick();
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-gray-800 dark:text-gray-100 hover:bg-gradient-to-r hover:from-[#558f9e]/10 hover:to-[#469088]/10 dark:hover:from-[#558f9e]/20 dark:hover:to-[#469088]/20 flex items-center gap-3 transition-all duration-150 font-medium"
                    >
                      <div className="p-1.5 bg-[#558f9e]/10 dark:bg-[#558f9e]/20 rounded-lg">
                        <UserIcon size={16} className="text-[#558f9e]" />
                      </div>
                      Profile
                    </button>
                    <div className="border-t border-gray-100 dark:border-gray-700"></div>
                    <button
                      onClick={() => {
                        logout();
                        setOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 flex items-center gap-3 transition-all duration-150 font-medium"
                    >
                      <div className="p-1.5 bg-red-100 dark:bg-red-900/30 rounded-lg">
                        <LogOutIcon size={16} />
                      </div>
                      Log Out
                    </button>
                  </div>
                </div>,
                document.body
              )}
          </div>
        ) : (
          <button
            onClick={handleLoginClick}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-[#558f9e] to-[#469088] hover:from-[#469088] hover:to-[#3a7f7a] text-white text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105 active:scale-95"
          >
            Login
          </button>
        )}
      </div>
    </header>
  );
}
