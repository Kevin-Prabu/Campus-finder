import {
  BookOpen,
  CreditCard,
  CupSoda,
  Laptop,
  Package,
} from "lucide-react";

interface CategoryIconProps {
  category: string;
  size?: "sm" | "lg";
}

const CATEGORY_STYLES: Record<
  string,
  { bg: string; iconColor: string; label: string }
> = {
  Electronics: {
    bg: "bg-indigo-50 border-indigo-100 dark:bg-indigo-950/35 dark:border-slate-800",
    iconColor: "text-indigo-500 dark:text-indigo-400",
    label: "Electronics",
  },
  "ID Cards & Wallets": {
    bg: "bg-amber-50 border-amber-100 dark:bg-amber-950/30 dark:border-slate-800",
    iconColor: "text-amber-600 dark:text-amber-400",
    label: "ID Cards & Wallets",
  },
  "Bottles & Accessories": {
    bg: "bg-sky-50 border-sky-100 dark:bg-sky-950/35 dark:border-slate-800",
    iconColor: "text-sky-500 dark:text-sky-400",
    label: "Bottles & Accessories",
  },
  "Books & Notes": {
    bg: "bg-emerald-50 border-emerald-100 dark:bg-emerald-950/30 dark:border-slate-800",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    label: "Books & Notes",
  },
  Other: {
    bg: "bg-slate-100 border-slate-200 dark:bg-slate-800/70 dark:border-slate-800",
    iconColor: "text-slate-500 dark:text-slate-400",
    label: "Other",
  },
};

export function CategoryIcon({ category, size = "lg" }: CategoryIconProps) {
  const style = CATEGORY_STYLES[category] ?? CATEGORY_STYLES.Other;
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-10 w-10 stroke-[1.5]";

  const renderIcon = () => {
    switch (category) {
      case "Electronics":
        return <Laptop className={`${iconClass} ${style.iconColor}`} />;
      case "ID Cards & Wallets":
        return <CreditCard className={`${iconClass} ${style.iconColor}`} />;
      case "Bottles & Accessories":
        return <CupSoda className={`${iconClass} ${style.iconColor}`} />;
      case "Books & Notes":
        return <BookOpen className={`${iconClass} ${style.iconColor}`} />;
      default:
        return <Package className={`${iconClass} ${style.iconColor}`} />;
    }
  };

  if (size === "sm") {
    return renderIcon();
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 border-b border-slate-100 ${style.bg}`}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-900/90 dark:ring-slate-700/80">
        {renderIcon()}
      </div>
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        {style.label}
      </span>
    </div>
  );
}
