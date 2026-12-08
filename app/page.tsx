import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { CampusItem, ItemStatus, ItemType } from "@/lib/constants";
import { CampusDirectory } from "@/components/CampusDirectory";

async function InitialDirectory() {
  await connection();

  const records = await prisma.item.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const items: CampusItem[] = records.map((item) => ({
    id: item.id,
    type: item.type as ItemType,
    title: item.title,
    category: item.category,
    location: item.location,
    description: item.description,
    contactInfo: item.contactInfo,
    photoUrl: item.photoUrl,
    status: item.status as ItemStatus,
    createdAt: item.createdAt.toISOString(),
  }));

  const activeItems = items.filter((i) => i.status === "ACTIVE");
  const counts = {
    active: activeItems.length,
    lost: activeItems.filter((i) => i.type === "LOST").length,
    found: activeItems.filter((i) => i.type === "FOUND").length,
    resolved: items.length - activeItems.length,
  };

  return <CampusDirectory initialItems={items} initialCounts={counts} />;
}

function DirectoryFallback() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="border-b border-slate-200 bg-white px-6 py-3.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6 h-14 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DirectoryFallback />}>
      <InitialDirectory />
    </Suspense>
  );
}
