import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ITEM_STATUSES } from "@/lib/constants";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    let nextStatus = existing.status === "ACTIVE" ? "RESOLVED" : "ACTIVE";

    try {
      const body = await request.json();
      if (
        typeof body?.status === "string" &&
        ITEM_STATUSES.includes(body.status.toUpperCase() as (typeof ITEM_STATUSES)[number])
      ) {
        nextStatus = body.status.toUpperCase();
      }
    } catch {
      // Allow empty PATCH body to default to toggling status
    }

    const updated = await prisma.item.update({
      where: { id },
      data: { status: nextStatus },
    });

    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error("PATCH /api/items/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update item status" },
      { status: 500 }
    );
  }
}
