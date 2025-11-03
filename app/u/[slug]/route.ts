import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ✅ Fully compatible with Next.js 15/16: params is now a Promise
export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  // Unwrap the params Promise
  const { slug } = await context.params;

  // 1️⃣ Find the link by slug
  const link = await prisma.link.findUnique({ where: { slug } });

  if (!link) {
    // Redirect to home if slug not found
    return NextResponse.redirect(
      new URL("/", process.env.BASE_URL || "http://localhost:3000"),
      302
    );
  }

  // 2️⃣ Capture request details
  const ip =
    (req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown")
      .split(",")[0]
      .trim();

  const userAgent = req.headers.get("user-agent") || "unknown";
  const referrer = req.headers.get("referer") || null;

  // 3️⃣ Record click + update link stats in one transaction
  await prisma.$transaction([
    prisma.click.create({
      data: {
        linkId: link.id,
        ip,
        userAgent,
        referrer,
      },
    }),
    prisma.link.update({
      where: { id: link.id },
      data: {
        clicksTotal: { increment: 1 },
        lastHitAt: new Date(),
      },
    }),
  ]);

  // 4️⃣ Redirect (301)
  return NextResponse.redirect(link.targetUrl, 301);
}

