"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Menu,
  Moon,
  ScanBarcode,
  Search,
  ShoppingCart,
  Sun,
  User as UserIcon,
  X,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getWishlist } from "@/lib/wishlist";
import { getProductByGtin } from "@/services/product.service";

// ─────────────────────────────────────────────────────────────
// Category tree
// ─────────────────────────────────────────────────────────────

const CATEGORY_TREE = [
  {
    name: "Electronics",
    children: [
      {
        name: "Mobiles & Tablets",
        children: [
          {
            name: "Smartphones",
            children: [
              { name: "Apple" },
              { name: "Samsung" },
              { name: "Xiaomi" },
            ],
          },
          { name: "Tablets" },
          { name: "Mobile Accessories" },
        ],
      },
      {
        name: "Laptops",
        children: [
          { name: "Gaming Laptops" },
          {
            name: "Business Laptops",
            children: [{ name: "Dell" }, { name: "HP" }, { name: "Lenovo" }],
          },
        ],
      },
      {
        name: "Audio",
        children: [{ name: "Headphones" }, { name: "Speakers" }],
      },
    ],
  },
  {
    name: "Fashion & Apparel",
    children: [
      {
        name: "Men",
        children: [
          { name: "Shirts" },
          {
            name: "Footwear",
            children: [{ name: "Sneakers" }, { name: "Formal Shoes" }],
          },
        ],
      },
      { name: "Women", children: [{ name: "Dresses" }, { name: "Bags" }] },
      { name: "Kids" },
    ],
  },
  {
    name: "Home & Kitchen",
    children: [
      { name: "Furniture" },
      {
        name: "Appliances",
        children: [{ name: "Kitchen Appliances" }, { name: "Cleaning" }],
      },
      { name: "Home Decor" },
    ],
  },
  {
    name: "Sports & Outdoors",
    children: [{ name: "Fitness" }, { name: "Camping" }],
  },
  {
    name: "Beauty & Wellness",
    children: [{ name: "Skincare" }, { name: "Haircare" }],
  },
  { name: "Books & Media" },
];

const NAV_ITEMS = [
  { name: "All Categories", href: "/categories", children: CATEGORY_TREE },
  ...CATEGORY_TREE,
];

const hrefFor = (node) =>
  node.href || `/products?category=${encodeURIComponent(node.name)}`;

// ─────────────────────────────────────────────────────────────
// Country, language and currency settings
// ─────────────────────────────────────────────────────────────

const COUNTRIES = [
  {
    code: "NP",
    name: "Nepal",
    languages: ["Nepali", "English"],
    currency: "NPR",
  },
  {
    code: "IN",
    name: "India",
    languages: ["Hindi", "English"],
    currency: "INR",
  },
  {
    code: "BD",
    name: "Bangladesh",
    languages: ["Bengali", "English"],
    currency: "BDT",
  },
  {
    code: "LK",
    name: "Sri Lanka",
    languages: ["Sinhala", "Tamil", "English"],
    currency: "LKR",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    languages: ["Arabic", "English"],
    currency: "AED",
  },
  {
    code: "US",
    name: "United States",
    languages: ["English", "Spanish"],
    currency: "USD",
  },
  {
    code: "GB",
    name: "United Kingdom",
    languages: ["English"],
    currency: "GBP",
  },
  {
    code: "CA",
    name: "Canada",
    languages: ["English", "French"],
    currency: "CAD",
  },
  {
    code: "AU",
    name: "Australia",
    languages: ["English"],
    currency: "AUD",
  },
];

const DEFAULT_COUNTRY = "NP";
const STORAGE_KEY = "sukilo_locale";
const THEME_STORAGE_KEY = "sukilo_theme";
const ANNOUNCEMENT_STORAGE_KEY = "sukilo_announcement_closed";

const THEME_OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
];

function currenciesFor(country) {
  return [...new Set([country.currency, "USD", "INR", "NPR"])];
}

function defaultsFor(code) {
  const country = COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];

  return {
    country: country.code,
    language: country.languages[0],
    currency: country.currency,
  };
}

const TEAL = "bg-[#41c9b4] hover:bg-[#33b8a4]";
const NAV_H = "h-12";

const dropdownCard =
  "overflow-hidden rounded-lg border border-gray-200 bg-white py-1.5 text-gray-900 shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100";

const dropdownItem =
  "block w-full px-4 py-2.5 text-left text-sm text-gray-800 transition-colors hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700";

const iconButton =
  "relative flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition hover:bg-purple-50 hover:text-purple-700 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-purple-400";

// ─────────────────────────────────────────────────────────────
// Desktop category dropdown
// ─────────────────────────────────────────────────────────────

function DesktopNode({ node, depth = 0, flip = false }) {
  const [open, setOpen] = useState(false);

  const hasKids = !!node.children?.length;
  const top = depth === 0;

  return (
    <li
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <Link
        href={hrefFor(node)}
        onClick={() => setOpen(false)}
        className={
          top
            ? `flex items-center gap-1 whitespace-nowrap rounded-md px-3 py-3 text-[17px] font-semibold transition-colors ${
                open
                  ? "bg-gray-100 text-[#33b8a4] dark:bg-gray-700 dark:text-[#41c9b4]"
                  : "text-gray-800 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700"
              }`
            : `flex items-center justify-between gap-3 rounded-md px-4 py-3 text-[15px] font-semibold transition-colors ${
                open
                  ? "bg-gray-100 text-[#33b8a4] dark:bg-gray-700 dark:text-[#41c9b4]"
                  : "text-gray-800 dark:text-gray-100"
              } hover:bg-gray-100 dark:hover:bg-gray-700`
        }
      >
        <span>{node.name}</span>

        {hasKids &&
          (top ? (
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" />
          ))}
      </Link>

      {hasKids && open && (
        <div
          className={`absolute z-30 ${
            top
              ? `top-full pt-3 ${flip ? "right-0" : "left-0"}`
              : `top-0 ${flip ? "right-full pr-2" : "left-full pl-2"}`
          }`}
        >
          <ul className="w-64 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            {node.children.map((child) => (
              <DesktopNode
                key={child.name}
                node={child}
                depth={depth + 1}
                flip={flip}
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

// ─────────────────────────────────────────────────────────────
// Mobile category accordion
// ─────────────────────────────────────────────────────────────

function MobileNode({ node, depth = 0, onNavigate }) {
  const [open, setOpen] = useState(false);

  const hasKids = !!node.children?.length;

  return (
    <li>
      <div
        className="flex items-center justify-between"
        style={{ paddingLeft: depth * 16 }}
      >
        <Link
          href={hrefFor(node)}
          onClick={onNavigate}
          className={`flex-1 py-3 text-[15px] ${
            depth === 0 ? "font-bold" : "font-medium"
          } text-gray-800 dark:text-gray-100`}
        >
          {node.name}
        </Link>

        {hasKids && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={`Toggle ${node.name}`}
            className="p-3 text-gray-600 dark:text-gray-300"
          >
            <ChevronDown
              className={`h-5 w-5 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      {hasKids && open && (
        <ul>
          {node.children.map((child) => (
            <MobileNode
              key={child.name}
              node={child}
              depth={depth + 1}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Header
// ─────────────────────────────────────────────────────────────

export default function Header() {
  const router = useRouter();

  const { count, ready } = useCart();
  const { user, isAdmin, isVendor, signOut } = useAuth();

  const imageInputRef = useRef(null);

  // Wishlist
  const [wishlistCount, setWishlistCount] = useState(0);

  // Barcode search
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [barcodeValue, setBarcodeValue] = useState("");
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeError, setBarcodeError] = useState("");
  const [barcodeProduct, setBarcodeProduct] = useState(null);

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Locale
  const [locale, setLocale] = useState(() => defaultsFor(DEFAULT_COUNTRY));

  // Announcement
  const [announcementVisible, setAnnouncementVisible] = useState(false);

  // Theme
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [theme, setTheme] = useState("light");

  // Navigation
  const [openMenu, setOpenMenu] = useState(null);
  const [navHidden, setNavHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ─────────────────────────────────────────────────────────
  // Barcode search
  // ─────────────────────────────────────────────────────────

  async function handleBarcodeSearch(e) {
    e.preventDefault();

    const barcode = barcodeValue.trim();

    if (!barcode) {
      setBarcodeError("Please enter a barcode number.");
      return;
    }

    try {
      setBarcodeLoading(true);
      setBarcodeError("");
      setBarcodeProduct(null);

      const product = await getProductByGtin(barcode);

      if (!product) {
        setBarcodeError("No product found for this barcode.");
        return;
      }

      setBarcodeProduct(product);
    } catch (error) {
      setBarcodeError(
        error.status === 404
          ? "No product found for this barcode."
          : error.message || "Unable to search barcode.",
      );
    } finally {
      setBarcodeLoading(false);
    }
  }

  // ─────────────────────────────────────────────────────────
  // Wishlist counter
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    const updateWishlistCount = () => {
      setWishlistCount(getWishlist().length);
    };

    updateWishlistCount();

    window.addEventListener("sukilo:wishlist-updated", updateWishlistCount);
    window.addEventListener("storage", updateWishlistCount);

    return () => {
      window.removeEventListener(
        "sukilo:wishlist-updated",
        updateWishlistCount,
      );

      window.removeEventListener("storage", updateWishlistCount);
    };
  }, []);

  // ─────────────────────────────────────────────────────────
  // Restore announcement visibility
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    try {
      setAnnouncementVisible(
        sessionStorage.getItem(ANNOUNCEMENT_STORAGE_KEY) !== "true",
      );
    } catch {
      setAnnouncementVisible(true);
    }
  }, []);

  function closeAnnouncement() {
    setAnnouncementVisible(false);

    try {
      sessionStorage.setItem(ANNOUNCEMENT_STORAGE_KEY, "true");
    } catch {}
  }

  // ─────────────────────────────────────────────────────────
  // Restore saved theme
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    let saved = "light";

    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch {}

    setTheme(saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  function changeTheme(nextTheme) {
    setTheme(nextTheme);
    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}

    setThemeMenuOpen(false);
  }

  // ─────────────────────────────────────────────────────────
  // Restore saved locale
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");

      if (saved?.country) {
        setLocale(saved);
      }
    } catch {}
  }, []);

  function updateLocale(next) {
    setLocale(next);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}

    window.dispatchEvent(new CustomEvent("sukilo:locale", { detail: next }));
  }

  const currentCountry =
    COUNTRIES.find((c) => c.code === locale.country) || COUNTRIES[0];

  const localeFields = [
    {
      label: "Country",
      value: locale.country,
      onChange: (v) => updateLocale(defaultsFor(v)),
      options: COUNTRIES.map((c) => ({ value: c.code, label: c.name })),
    },
    {
      label: "Language",
      value: locale.language,
      onChange: (v) => updateLocale({ ...locale, language: v }),
      options: currentCountry.languages.map((l) => ({
        value: l,
        label: l,
      })),
    },
    {
      label: "Currency",
      value: locale.currency,
      onChange: (v) => updateLocale({ ...locale, currency: v }),
      options: currenciesFor(currentCountry).map((c) => ({
        value: c,
        label: c,
      })),
    },
  ];

  // ─────────────────────────────────────────────────────────
  // Search
  // ─────────────────────────────────────────────────────────

  function handleSearch(e) {
    e.preventDefault();

    if (!searchQuery.trim()) return;

    router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
  }

  // ─────────────────────────────────────────────────────────
  // Authentication
  // ─────────────────────────────────────────────────────────

  async function handleSignOut() {
    setOpenMenu(null);

    await signOut();

    router.push("/");
  }

  const toggle = (name) => {
    setOpenMenu((m) => (m === name ? null : name));
  };

  // ─────────────────────────────────────────────────────────
  // Category bar visibility on scroll
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;

    function onScroll() {
      if (ticking) return;

      ticking = true;

      requestAnimationFrame(() => {
        const y = Math.max(window.scrollY, 0);
        const delta = y - last;

        if (y <= 8) {
          setNavHidden(false);
          last = y;
        } else if (delta > 6) {
          setNavHidden(true);
          setOpenMenu(null);
          last = y;
        } else if (delta < -6) {
          setNavHidden(false);
          last = y;
        }

        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // ─────────────────────────────────────────────────────────
  // Lock page scroll while mobile drawer is open
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // ─────────────────────────────────────────────────────────
  // Close dropdowns on outside click and Escape
  // ─────────────────────────────────────────────────────────

  useEffect(() => {
    function handleClick(e) {
      const inside = e.target.closest("[data-dropdown]")?.dataset.dropdown;

      setOpenMenu((m) => (m && m === inside ? m : null));
      setThemeMenuOpen((open) => (inside === "theme" ? open : false));
    }

    function handleKey(e) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setThemeMenuOpen(false);
        setDrawerOpen(false);
        setBarcodeOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  // ─────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────

  return (
    <>
      {/* Announcement Bar */}
      {announcementVisible && (
        <div className="relative flex h-8 items-center justify-between bg-[#41c9b4] px-4 text-white sm:px-6">
          <div className="flex items-center gap-3 text-sm font-medium">
            <Link href="/" className="flex items-center gap-2">
              <span>Welcome to Sukilo</span>
            </Link>

            <span className="hidden text-white/50 sm:block">|</span>

            <Link
              href={isVendor ? "/vendor" : "/vendor/apply"}
              className="font-semibold transition hover:text-purple-200"
            >
              {isVendor ? "Vendor Dashboard" : "Sell on Sukilo"}
            </Link>
          </div>

          <button
            type="button"
            onClick={closeAnnouncement}
            aria-label="Close announcement"
            className="flex h-6 w-6 items-center justify-center rounded transition hover:bg-white/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-50 font-sans text-gray-900 dark:text-gray-100">
        {/* Row 1: Logo, Search, Actions */}
        <div className="relative z-20 border-b border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
          <div className="container-page flex flex-wrap items-center gap-x-4 gap-y-3 py-3 md:flex-nowrap md:gap-x-8 md:py-2">
            {/* Logo */}
            <Link
              href="/"
              className="order-1 shrink-0 group perspective-[1000px]"
            >
              <Image
                src="/Sukilo-Logo-NoBg.png"
                alt="Sukilo"
                width={616}
                height={260}
                priority
                className="
                  h-7 w-auto sm:h-8 md:h-10
                  rounded
                  bg-red-500
                  shadow-[0_4px_0_#991b1b,0_8px_15px_rgba(0,0,0,0.35)]
                  transition-all duration-300 ease-out
                  group-hover:-translate-y-1
                  group-hover:rotate-x-6
                  group-hover:shadow-[0_8px_0_#991b1b,0_14px_22px_rgba(0,0,0,0.35)]
                  active:translate-y-1
                  active:shadow-[0_1px_0_#991b1b,0_3px_5px_rgba(0,0,0,0.3)]
                "
              />
            </Link>

            {/* Search */}
            <form
              onSubmit={handleSearch}
              role="search"
              className="order-3 flex h-11 w-full min-w-0 items-center rounded-md border border-gray-200 bg-white px-3 transition-all focus-within:border-[#41c9b4] focus-within:ring-1 focus-within:ring-[#41c9b4]/20 dark:border-gray-700 dark:bg-gray-800 md:order-2 md:h-12 md:flex-1"
            >
              <button
                type="submit"
                aria-label="Search"
                className="mr-3 shrink-0 text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
              >
                <Search className="h-5 w-5" strokeWidth={1.8} />
              </button>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands & more"
                className="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-gray-900 placeholder:text-gray-500 outline-none ring-0 focus:outline-none focus:ring-0 dark:text-gray-100 dark:placeholder:text-gray-400 md:text-base"
              />

              {/* Image Search Input */}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (file) {
                    console.log("Selected image for visual search:", file);
                    // Visual search API integration will go here.
                  }

                  e.target.value = "";
                }}
              />

              {/* Image Search Button */}
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                aria-label="Search by image"
                title="Search by image"
                className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-[#41c9b4] dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-[#41c9b4]"
              >
                <Camera className="h-5 w-5" strokeWidth={1.8} />
              </button>

              {/* Barcode Search Button */}
              <button
                type="button"
                onClick={() => {
                  setBarcodeOpen(true);
                  setBarcodeError("");
                  setBarcodeProduct(null);
                }}
                aria-label="Search by barcode"
                title="Search by barcode"
                className="ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-[#41c9b4] dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-[#41c9b4]"
              >
                <ScanBarcode className="h-5 w-5" strokeWidth={2} />
              </button>
            </form>

            {/* Barcode Search Modal */}
            {barcodeOpen && (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
                onClick={() => setBarcodeOpen(false)}
              >
                <div
                  className="w-full max-w-md rounded-xl bg-white p-5 shadow-2xl dark:bg-gray-900"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Search by Barcode
                      </h2>

                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Enter the product's barcode number.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBarcodeOpen(false)}
                      aria-label="Close barcode search"
                      className="rounded-md p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleBarcodeSearch}>
                    <label
                      htmlFor="barcode-input"
                      className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >
                      Barcode Number
                    </label>

                    <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 focus-within:border-[#41c9b4] dark:border-gray-700">
                      <ScanBarcode className="h-5 w-5 shrink-0 text-gray-400" />

                      <input
                        id="barcode-input"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        autoFocus
                        value={barcodeValue}
                        onChange={(e) => {
                          setBarcodeValue(e.target.value);
                          setBarcodeError("");
                          setBarcodeProduct(null);
                        }}
                        placeholder="Enter barcode (EAN / UPC / GTIN)"
                        className="h-11 min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none dark:text-white"
                      />
                    </div>

                    {barcodeError && (
                      <p className="mt-2 text-sm text-red-500">
                        {barcodeError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={barcodeLoading}
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#41c9b4] px-4 text-sm font-semibold text-white transition hover:bg-[#35b5a2] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {barcodeLoading ? "Searching..." : "Find Product"}
                    </button>
                  </form>

                  {/* Matching Product */}
                  {barcodeProduct && (
                    <div className="mt-5 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-green-600">
                        <ScanBarcode className="h-4 w-4" />
                        Product Found
                      </div>

                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {barcodeProduct.name ||
                          barcodeProduct.title ||
                          barcodeProduct.product_name ||
                          "Matching Product"}
                      </h3>

                      {barcodeProduct.brand && (
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          Brand: {barcodeProduct.brand}
                        </p>
                      )}

                      {barcodeProduct.price != null && (
                        <p className="mt-2 font-semibold text-[#41c9b4]">
                          Rs. {barcodeProduct.price}
                        </p>
                      )}

                      {barcodeProduct.gtin && (
                        <p className="mt-1 text-xs text-gray-500">
                          Barcode: {barcodeProduct.gtin}
                        </p>
                      )}

                      <details className="mt-3">
                        <summary className="cursor-pointer text-xs text-gray-500">
                          View full product response
                        </summary>

                        <pre className="mt-2 max-h-48 overflow-auto rounded bg-gray-50 p-2 text-xs dark:bg-gray-800">
                          {JSON.stringify(barcodeProduct, null, 2)}
                        </pre>
                      </details>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Right Side */}
            <div className="order-2 ml-auto flex items-center gap-2 sm:gap-3 md:order-3 md:ml-0 md:gap-4">
              {/* Wishlist */}
              <Link
                href="/wishlist"
                aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
                title="Wishlist"
                className={iconButton}
              >
                <Heart
                  className="h-5 w-5 transition-colors"
                  strokeWidth={1.8}
                />

                {wishlistCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ff7f2a] px-1 text-[11px] font-bold leading-none text-white">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <Link
                href="/cart"
                data-cart-icon
                aria-label={`Shopping cart${
                  ready && count ? `, ${count} items` : ""
                }`}
                className={iconButton}
              >
                <ShoppingCart className="h-5 w-5" strokeWidth={1.8} />

                {ready && count > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#ff7f2a] px-1 text-[11px] font-bold leading-none text-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </Link>

              {/* Theme Dropdown */}
              <div className="relative" data-dropdown="theme">
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((open) => !open)}
                  aria-label="Change theme"
                  aria-expanded={themeMenuOpen}
                  className={iconButton}
                >
                  {theme === "light" ? (
                    <Sun className="h-5 w-5" strokeWidth={1.8} />
                  ) : (
                    <Moon className="h-5 w-5" strokeWidth={1.8} />
                  )}
                </button>

                {themeMenuOpen && (
                  <div className="absolute right-0 top-full z-50 pt-2">
                    <div className="w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 text-gray-900 shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100">
                      {THEME_OPTIONS.map(({ value, label, Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => changeTheme(value)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-gray-50 dark:text-gray-100 dark:hover:bg-gray-700"
                        >
                          <span className="flex items-center gap-3">
                            <Icon
                              className="h-5 w-5 text-gray-500 dark:text-gray-300"
                              strokeWidth={1.8}
                            />
                            {label}
                          </span>

                          {theme === value && (
                            <Check className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Country / Language / Currency */}
              <div
                className="relative hidden sm:block"
                data-dropdown="location"
                onMouseEnter={() => setOpenMenu("location")}
                onMouseLeave={() =>
                  setOpenMenu((m) => (m === "location" ? null : m))
                }
              >
                <button
                  type="button"
                  onClick={() => setOpenMenu("location")}
                  aria-expanded={openMenu === "location"}
                  aria-label="Change country, language and currency"
                  className="flex items-center gap-1 text-sm text-gray-800 transition-colors hover:text-purple-700 dark:text-gray-100 dark:hover:text-purple-400"
                >
                  <MapPin className="h-5 w-5 shrink-0" strokeWidth={1.6} />

                  <span className="hidden xl:inline">
                    {currentCountry.name}
                  </span>

                  <span className="text-sm font-semibold lg:hidden">
                    {currentCountry.code}
                  </span>

                  <ChevronDown className="h-4 w-4" />
                </button>

                {openMenu === "location" && (
                  <div className="absolute right-0 top-full z-50 pt-2">
                    <div className={`${dropdownCard} w-72 space-y-3 p-4`}>
                      {localeFields.map((f) => (
                        <label key={f.label} className="block">
                          <span className="mb-1 block text-xs font-semibold text-gray-600 dark:text-gray-300">
                            {f.label}
                          </span>

                          <select
                            value={f.value}
                            onChange={(e) => f.onChange(e.target.value)}
                            className="h-10 w-full rounded-md border border-gray-200 bg-gray-100 px-3 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-purple-500 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-100"
                          >
                            {f.options.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      ))}

                      <button
                        type="button"
                        onClick={() => setOpenMenu(null)}
                        className="h-10 w-full rounded-md bg-purple-600 text-sm font-medium text-white transition hover:bg-purple-700"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Authentication */}
              {user ? (
                <div className="relative" data-dropdown="account">
                  <button
                    type="button"
                    onClick={() => toggle("account")}
                    aria-expanded={openMenu === "account"}
                    className="flex h-10 items-center gap-2 rounded-md bg-purple-600 px-3 text-sm font-medium text-white transition-colors hover:bg-purple-700 md:px-4 md:text-base"
                  >
                    <UserIcon className="h-5 w-5 shrink-0" strokeWidth={1.6} />

                    <span className="hidden max-w-[120px] truncate sm:inline">
                      {user.email_masked || "Account"}
                    </span>

                    <ChevronDown className="h-4 w-4" />
                  </button>

                  {openMenu === "account" && (
                    <div className="absolute right-0 top-full z-50 pt-2">
                      <div className={`${dropdownCard} w-52`}>
                        <Link
                          href="/account"
                          onClick={() => setOpenMenu(null)}
                          className={dropdownItem}
                        >
                          My Account
                        </Link>

                        {isVendor ? (
                          <Link
                            href="/vendor"
                            onClick={() => setOpenMenu(null)}
                            className={`${dropdownItem} font-medium text-emerald-600 dark:text-emerald-400`}
                          >
                            Vendor Panel
                          </Link>
                        ) : (
                          <Link
                            href="/vendor/apply"
                            onClick={() => setOpenMenu(null)}
                            className={dropdownItem}
                          >
                            Sell on Sukilo
                          </Link>
                        )}

                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setOpenMenu(null)}
                            className={`${dropdownItem} font-medium text-purple-600 dark:text-purple-400`}
                          >
                            Admin Panel
                          </Link>
                        )}

                        <hr className="my-1 border-gray-200 dark:border-gray-700" />

                        <button
                          type="button"
                          onClick={handleSignOut}
                          className={`${dropdownItem} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950`}
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth/login"
                    className="hidden h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-gray-800 transition hover:text-purple-700 dark:text-gray-100 dark:hover:text-purple-400 sm:flex md:px-4 md:text-base"
                  >
                    Sign in
                  </Link>

                  <Link
                    href="/auth/register"
                    className={`flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-white transition-colors ${TEAL}`}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Category Navigation */}
        <nav
          aria-label="Categories"
          aria-hidden={navHidden}
          className={`absolute inset-x-0 top-full z-10 ${NAV_H} border-b border-gray-200 bg-white shadow-sm transition-[transform,visibility] duration-300 dark:border-gray-700 dark:bg-gray-900 ${
            navHidden ? "invisible -translate-y-full" : "visible translate-y-0"
          }`}
        >
          <div className="container-page flex h-full items-center">
            {/* Desktop */}
            <ul className="hidden w-full items-center justify-between lg:flex">
              {NAV_ITEMS.map((node, i) => (
                <DesktopNode
                  key={node.name}
                  node={node}
                  flip={i >= NAV_ITEMS.length - 2}
                />
              ))}
            </ul>

            {/* Mobile / Tablet */}
            <div className="flex min-w-0 flex-1 items-center gap-4 lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex shrink-0 items-center gap-2 text-[15px] font-bold text-gray-800 dark:text-gray-100"
              >
                <Menu className="h-5 w-5" />
                Categories
              </button>

              <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-5 overflow-x-auto">
                {CATEGORY_TREE.map((node) => (
                  <Link
                    key={node.name}
                    href={hrefFor(node)}
                    className="whitespace-nowrap text-[15px] font-bold text-gray-800 dark:text-gray-100"
                  >
                    {node.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Spacer for category bar */}
      <div aria-hidden="true" className={NAV_H} />

      {/* Mobile Category Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-white font-sans dark:bg-gray-900 lg:hidden">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
            <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
              Categories
            </span>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close categories"
              className="p-1 text-gray-800 dark:text-gray-100"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <ul className="flex-1 overflow-y-auto px-4 py-2">
            <MobileNode
              node={{ name: "All Products", href: "/products" }}
              onNavigate={() => setDrawerOpen(false)}
            />

            {CATEGORY_TREE.map((node) => (
              <MobileNode
                key={node.name}
                node={node}
                onNavigate={() => setDrawerOpen(false)}
              />
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
