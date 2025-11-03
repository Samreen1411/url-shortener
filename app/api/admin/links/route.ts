import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const filters: any = {};

  if (query) {
    filters.OR = [
      { alias: { contains: query } },
      { targetUrl: { contains: query } },
    ];
  }

  if (from || to) {
    filters.createdAt = {};
    if (from) filters.createdAt.gte = new Date(from);
    if (to) filters.createdAt.lte = new Date(to);
  }

  const links = await prisma.link.findMany({
    where: filters,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(links);
}

