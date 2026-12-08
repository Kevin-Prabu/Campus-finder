import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ITEM_CATEGORIES, ITEM_STATUSES, ITEM_TYPES } from "@/lib/constants";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const type = searchParams.get("type")?.toUpperCase();
    const category = searchParams.get("category");
    const status = searchParams.get("status")?.toUpperCase();
    const search = searchParams.get("search")?.trim().toLowerCase() ?? "";

    const where: {
      type?: string;
      category?: string;
      status?: string;
    } = {};

    if (type && ITEM_TYPES.includes(type as (typeof ITEM_TYPES)[number])) {
      where.type = type;
    }

    if (category && category !== "ALL") {
      where.category = category;
    }

    if (status && ITEM_STATUSES.includes(status as (typeof ITEM_STATUSES)[number])) {
      where.status = status;
    }

    const rawItems = await prisma.item.findMany({
      where,
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    });

    const items = search
      ? rawItems.filter((item) => {
          const haystack = [
            item.title,
            item.location,
            item.description,
            item.category,
            item.contactInfo,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(search);
        })
      : rawItems;

    const allActive = await prisma.item.findMany({
      where: { status: "ACTIVE" },
      select: { type: true },
    });

    const resolvedCount = await prisma.item.count({
      where: { status: "RESOLVED" },
    });

    const counts = {
      active: allActive.length,
      lost: allActive.filter((i) => i.type === "LOST").length,
      found: allActive.filter((i) => i.type === "FOUND").length,
      resolved: resolvedCount,
    };

    return NextResponse.json({ items, counts });
  } catch (error) {
    console.error("GET /api/items error:", error);
    return NextResponse.json(
      { error: "Failed to fetch items" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const type = typeof body.type === "string" ? body.type.trim().toUpperCase() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const contactInfo =
      typeof body.contactInfo === "string" ? body.contactInfo.trim() : "";
    const photoUrl =
      typeof body.photoUrl === "string" && body.photoUrl.trim().length > 0
        ? body.photoUrl.trim()
        : null;

    if (!ITEM_TYPES.includes(type as (typeof ITEM_TYPES)[number])) {
      return NextResponse.json(
        { error: "Type must be LOST or FOUND." },
        { status: 400 }
      );
    }

    if (title.length < 2 || title.length > 100) {
      return NextResponse.json(
        { error: "Item title must be between 2 and 100 characters." },
        { status: 400 }
      );
    }

    if (!ITEM_CATEGORIES.includes(category as (typeof ITEM_CATEGORIES)[number])) {
      return NextResponse.json(
        { error: "Please select a valid category." },
        { status: 400 }
      );
    }

    if (location.length < 2 || location.length > 120) {
      return NextResponse.json(
        { error: "Location must be between 2 and 120 characters." },
        { status: 400 }
      );
    }

    if (description.length < 5 || description.length > 600) {
      return NextResponse.json(
        { error: "Description must be between 5 and 600 characters." },
        { status: 400 }
      );
    }

    if (contactInfo.length < 3 || contactInfo.length > 120) {
      return NextResponse.json(
        { error: "Contact info must be between 3 and 120 characters." },
        { status: 400 }
      );
    }

    if (photoUrl && !photoUrl.startsWith("/uploads/")) {
      return NextResponse.json(
        { error: "Invalid photo URL." },
        { status: 400 }
      );
    }

    const item = await prisma.item.create({
      data: {
        type,
        title,
        category,
        location,
        description,
        contactInfo,
        photoUrl,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error("POST /api/items error:", error);
    return NextResponse.json(
      { error: "Failed to create item" },
      { status: 500 }
    );
  }
}
