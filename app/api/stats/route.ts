import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // Get all clicks from the last 7 days
  const since = new Date();
  since.setDate(since.getDate() - 6);

  const clicks = await prisma.click.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });

  // Aggregate by date
  const counts: Record<string, number> = {};
  for (const c of clicks) {
    const date = c.createdAt.toISOString().slice(0, 10);
    counts[date] = (counts[date] || 0) + 1;
  }

  // Fill in missing days (0 clicks)
  const today = new Date();
  const data = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    const dateKey = d.toISOString().slice(0, 10);
    return { date: dateKey, count: counts[dateKey] || 0 };
  });

  return NextResponse.json(data);
}
