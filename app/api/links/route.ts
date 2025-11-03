import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// --------------------
//  Validation Schema
// --------------------
const linkSchema = z.object({
  targetUrl: z
    .string()
    .url({ message: "Target URL must be a valid http/https URL." })
    .refine((url) => /^https?:\/\//.test(url), {
      message: "Only http/https URLs are allowed.",
    }),
  alias: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_-]{3,30}$/, {
      message:
        "Alias can contain letters, numbers, underscores, or hyphens (3–30 chars).",
    })
    .optional(),
});

// --------------------
//  Reserved Aliases
// --------------------
const RESERVED_ALIASES = ["api", "admin", "u", "login", "static"];

// --------------------
//  Simple Rate Limiter
// --------------------
// key = IP, value = array of timestamps (ms)
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 30;
const rateMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateMap.get(ip) || [];

  // keep only requests in the past hour
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) return true;

  // record new attempt
  recent.push(now);
  rateMap.set(ip, recent);
  return false;
}

// --------------------
//  Slug Generator
// --------------------
function generateSlug(length = 7) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let slug = "";
  for (let i = 0; i < length; i++) {
    slug += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return slug;
}

// --------------------
//  POST Handler
// --------------------
export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for") ||
      req.headers.get("x-real-ip") ||
      "unknown";

    // 🧠 Rate limiting check
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Rate limit exceeded (30 links/hour/IP)." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // Validate input
    const parsed = linkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { targetUrl, alias } = parsed.data;

    // Reserved alias check
    if (alias && RESERVED_ALIASES.includes(alias.toLowerCase())) {
      return NextResponse.json(
        { error: `Alias '${alias}' is reserved.` },
        { status: 400 }
      );
    }

    // Duplicate alias check
    if (alias) {
      const exists = await prisma.link.findUnique({ where: { alias } });
      if (exists) {
        return NextResponse.json(
          { error: "Alias already exists. Please choose another." },
          { status: 400 }
        );
      }
    }

    // Generate unique slug
    let slug = alias || generateSlug();
    let conflict = await prisma.link.findUnique({ where: { slug } });
    while (conflict) {
      slug = generateSlug();
      conflict = await prisma.link.findUnique({ where: { slug } });
    }

    // Create the link
    const link = await prisma.link.create({
      data: {
        alias: alias || null,
        slug,
        targetUrl,
        clicksTotal: 0,
      },
    });

    const baseUrl = process.env.BASE_URL || "http://localhost:3000";
    return NextResponse.json({
      id: link.id,
      shortUrl: `${baseUrl}/u/${slug}`,
      slug: link.slug,
      alias: link.alias,
      targetUrl: link.targetUrl,
    });
  } catch (err: any) {
    console.error("Error creating link:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
