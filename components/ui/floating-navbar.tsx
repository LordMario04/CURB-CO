
"use client";

import {
  useState,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";
import { IconShoppingBag } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export const FloatingNav = ({
  navItems,
  className,
}: {
  navItems: {
    name: string;
    link: string;
    icon?: ReactNode;
  }[];
  className?: string;
}) => {
  const totalItems = useCartStore((state) => state.getTotalItems());

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [scrolled, setScrolled] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("/images/foto-perfil.jpg");

  const router = useRouter();

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(Boolean(localStorage.getItem("token")));

      const savedAvatar = localStorage.getItem("avatarUrl");

      setAvatarUrl(savedAvatar || "/images/foto-perfil.jpg");
    };

    checkAuth();

    window.addEventListener("storage", checkAuth);
    window.addEventListener("auth-change", checkAuth);
    window.addEventListener("focus", checkAuth);

    return () => {
      window.removeEventListener("storage", checkAuth);
      window.removeEventListener("auth-change", checkAuth);
      window.removeEventListener("focus", checkAuth);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setIsAuthenticated(false);
    setAvatarUrl("/images/foto-perfil.jpg");

    window.dispatchEvent(new Event("auth-change"));

    router.push("/login");
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);

    onScroll();

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-[5000] h-16 transition-all duration-300",
        scrolled
          ? "bg-black/60 backdrop-blur-md border-b border-white/10"
          : "bg-black/30 backdrop-blur-md border-b border-white/10",
        className,
      )}
    >
      <div className="max-w-6xl mx-auto h-full px-6 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          aria-label="Volver al inicio"
          className="text-white text-2xl tracking-[4px] uppercase"
          style={{ fontFamily: "var(--font-bebas)" }}
        >
          CURB<span className="text-[#FF3B30]"> CO.</span>
        </Link>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems
            .filter((item) => item.link !== "/orders")
            .map((navItem) => (
              <Link
                key={navItem.link}
                href={navItem.link}
                className="relative px-4 py-2 text-xs tracking-[2px] uppercase text-neutral-300 transition-colors hover:text-white after:absolute after:bottom-1 after:left-4 after:right-4 after:h-px after:origin-left after:scale-x-0 after:bg-[#FF3B30] after:transition-transform after:duration-300 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100"
              >
                {navItem.name}
              </Link>
            ))}
        </nav>

        {/* Carrito + Login */}
        <div className="flex items-center gap-4">
          <Link
            href="/cart"
            aria-label="Carrito"
            className="relative flex items-center justify-center w-8 h-8"
          >
            <IconShoppingBag
              size={20}
              className="text-white/70 hover:text-white transition-colors"
            />

            {mounted && totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF3B30] text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              {/* Mi perfil */}
              <Link
                href="/account"
                aria-label="Mi perfil"
                title="Mi perfil"
                className="relative h-9 w-9 overflow-hidden rounded-full border border-[#FF3B30]/40 transition-all hover:border-[#FF3B30] hover:scale-105"
              >
                <Image
                  src={avatarUrl}
                  alt="Mi perfil"
                  fill
                  unoptimized
                  sizes="36px"
                  className="object-cover"
                />
              </Link>

              {/* Cerrar sesión */}
              <button
                type="button"
                onClick={handleLogout}
                className="bg-[#FF3B30] text-white px-5 py-2 text-xs tracking-[2px] uppercase hover:bg-[#cc2f26] transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="bg-[#FF3B30] text-white px-5 py-2 text-xs tracking-[2px] uppercase hover:bg-[#cc2f26] transition-colors"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
