"use client";

import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Expand,
  MapPin,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { CampusItem, formatRelativeTime } from "@/lib/constants";
import { CategoryIcon } from "./CategoryIcon";

interface ItemCardProps {
  item: CampusItem;
  onResolve: (id: string) => Promise<void>;
  onOpenLightbox: (url: string, title: string) => void;
}

export function ItemCard({ item, onResolve, onOpenLightbox }: ItemCardProps) {
  const [copied, setCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const isLost = item.type === "LOST";
  const isResolved = item.status === "RESOLVED";
  const resolvedLabel = isLost ? "RETURNED" : "CLAIMED";

  const handleCopyContact = async () => {
    try {
      await navigator.clipboard.writeText(item.contactInfo);
      setCopied(true);
      toast.success("Contact copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Unable to copy contact info");
    }
  };

  const handleMarkResolved = async () => {
    if (isUpdating || isResolved) return;
    setIsUpdating(true);
    try {
      await onResolve(item.id);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all ${
        isResolved
          ? "border-slate-200/80 bg-slate-100/70 opacity-75 grayscale-[35%]"
          : "border-slate-200 bg-white shadow-xs hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      {/* Photo or category placeholder */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-50">
        {item.photoUrl ? (
          <button
            type="button"
            onClick={() => onOpenLightbox(item.photoUrl!, item.title)}
            className="relative h-full w-full cursor-zoom-in overflow-hidden focus:outline-none"
            aria-label={`View full photo of ${item.title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.photoUrl}
              alt={item.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900/70 px-2 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">
              <Expand className="h-3 w-3" />
              View
            </span>
          </button>
        ) : (
          <CategoryIcon category={item.category} size="lg" />
        )}

        {/* Top-left Type Badge */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase shadow-2xs ${
              isLost
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {item.type}
          </span>
        </div>

        {/* Top-right Relative Time */}
        <span className="pointer-events-none absolute top-3 right-3 rounded-full border border-slate-200/80 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 backdrop-blur-xs">
          {formatRelativeTime(item.createdAt)}
        </span>

        {/* Resolved Stamp */}
        {isResolved && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/15">
            <span className="-rotate-6 rounded-lg border-2 border-slate-700 bg-white/95 px-3.5 py-1 text-xs font-extrabold tracking-widest text-slate-800 shadow-sm">
              {resolvedLabel}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
            <CategoryIcon category={item.category} size="sm" />
            {item.category}
          </span>
          {isResolved && (
            <span className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              {resolvedLabel}
            </span>
          )}
        </div>

        <h3 className="text-base font-semibold leading-snug text-slate-900">
          {item.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{item.location}</span>
        </p>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {item.description}
        </p>

        {/* Contact Box */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate text-xs font-medium text-slate-700">
              {item.contactInfo}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyContact}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3 text-slate-500" />
                Copy Contact
              </>
            )}
          </button>
        </div>

        {/* Action Button */}
        <div className="mt-3">
          {isResolved ? (
            <div className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-slate-500" />
              Marked as {isLost ? "Returned" : "Claimed"}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleMarkResolved}
              disabled={isUpdating}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isUpdating ? "Updating..." : "Mark as Returned / Claimed"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
