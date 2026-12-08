"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Compass,
  PackageSearch,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { CampusItem, ITEM_CATEGORIES } from "@/lib/constants";
import { ItemCard } from "./ItemCard";
import { LightboxModal } from "./LightboxModal";
import { PostItemModal } from "./PostItemModal";
import { ThemeToggle } from "./ThemeProvider";

interface DirectoryCounts {
  active: number;
  lost: number;
  found: number;
  resolved: number;
}

interface CampusDirectoryProps {
  initialItems: CampusItem[];
  initialCounts: DirectoryCounts;
}

type TypeTab = "ALL" | "LOST" | "FOUND";

export function CampusDirectory({
  initialItems,
  initialCounts,
}: CampusDirectoryProps) {
  const [items, setItems] = useState<CampusItem[]>(initialItems);
  const [counts, setCounts] = useState<DirectoryCounts>(initialCounts);
  const [activeTab, setActiveTab] = useState<TypeTab>("ALL");
  const [category, setCategory] = useState<string>("ALL");
  const [showResolved, setShowResolved] = useState<boolean>(true);
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    title: string;
  } | null>(null);

  const isFirstRender = useRef(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeTab !== "ALL") params.set("type", activeTab);
      if (category !== "ALL") params.set("category", category);
      if (!showResolved) params.set("status", "ACTIVE");
      if (debouncedSearch) params.set("search", debouncedSearch);

      const query = params.toString();
      const res = await fetch(`/api/items${query ? `?${query}` : ""}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error("Failed to load campus items");
      }

      const data = await res.json();
      setItems(data.items ?? []);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch {
      toast.error("Could not refresh items. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, category, showResolved, debouncedSearch]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    fetchItems();
  }, [fetchItems]);

  const handleResolveItem = async (id: string) => {
    try {
      const res = await fetch(`/api/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RESOLVED" }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not update item status");
      }

      const updated: CampusItem = data.item;
      toast.success(
        updated.type === "LOST"
          ? "Marked as returned!"
          : "Marked as claimed!"
      );
      await fetchItems();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update item status"
      );
    }
  };

  const handleItemCreated = async () => {
    await fetchItems();
  };

  const handleResetFilters = () => {
    setActiveTab("ALL");
    setCategory("ALL");
    setShowResolved(true);
    setSearchInput("");
    setDebouncedSearch("");
  };

  const hasActiveFilters =
    activeTab !== "ALL" ||
    category !== "ALL" ||
    !showResolved ||
    debouncedSearch.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 transition-colors duration-200 dark:bg-slate-950">
      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-2xs dark:bg-slate-100 dark:text-slate-900">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                CampusFinder
              </h1>
              <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
                Campus Lost &amp; Found Directory
              </p>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="order-3 w-full sm:order-2 sm:max-w-sm sm:flex-1">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search items, locations, or notes..."
                aria-label="Search lost and found items"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-slate-400 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-slate-500 dark:focus:bg-slate-800"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Theme Toggle & Primary + Post Item Button */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-2xs transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <Plus className="h-4 w-4" />
              Post Item
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Filter & Tab Bar */}
        <section
          aria-label="Filters"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-900"
        >
          {/* Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Filter by item type"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "ALL"}
              onClick={() => setActiveTab("ALL")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "ALL"
                  ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              All Items
              <span className="rounded-full bg-slate-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                {counts.active + (showResolved ? counts.resolved : 0)}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "LOST"}
              onClick={() => setActiveTab("LOST")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "LOST"
                  ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Lost Items
              <span className="rounded-full border border-red-200 bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300">
                {counts.lost}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "FOUND"}
              onClick={() => setActiveTab("FOUND")}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === "FOUND"
                  ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-slate-100"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Found Items
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                {counts.found}
              </span>
            </button>
          </div>

          {/* Right Controls: Category Dropdown + Show Returned/Claimed Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:focus:border-slate-500"
              >
                <option value="ALL">All Categories</option>
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800">
              <input
                type="checkbox"
                checked={showResolved}
                onChange={(e) => setShowResolved(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-slate-900 dark:border-slate-600 dark:accent-slate-100"
              />
              Show Returned/Claimed Items
            </label>
          </div>
        </section>

        {/* Items Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-44 animate-pulse bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-12 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <PackageSearch className="h-6 w-6" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No matching items found
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? "Try clearing your search query or adjusting the category and status filters."
                : "There are no lost or found posts yet. Be the first to post an item!"}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Post Item
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onResolve={handleResolveItem}
                onOpenLightbox={(url, title) =>
                  setLightboxData({ url, title })
                }
              />
            ))}
          </div>
        )}
      </main>

      <PostItemModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onCreated={handleItemCreated}
      />

      <LightboxModal
        imageUrl={lightboxData?.url ?? null}
        title={lightboxData?.title ?? ""}
        onClose={() => setLightboxData(null)}
      />
    </div>
  );
}
