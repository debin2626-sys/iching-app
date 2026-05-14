import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getHexagramFullData } from "@/lib/hexagram-data";
import { parseHexagramLocale, type HexagramLocale } from "@/lib/locale-field";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ number: string }> }
) {
  const { number } = await params;
  const num = parseInt(number, 10);

  if (isNaN(num) || num < 1 || num > 64) {
    return NextResponse.json({ error: "Invalid hexagram number" }, { status: 400 });
  }

  // Parse ?locale= query param — default 'zh' for backward compatibility
  const localeRaw = request.nextUrl.searchParams.get("locale") || "zh";
  const locale: HexagramLocale = parseHexagramLocale(localeRaw, "zh");

  try {
    // Try DB first (DB always has zh data — checking judgmentZh as sentinel)
    const hexagram = await prisma.hexagram.findUnique({
      where: { number: num },
    });

    if (hexagram && hexagram.judgmentZh) {
      // DB data doesn't have *ZhTW fields yet, so for zh-TW we fall through to seed
      if (locale !== "zh-TW") {
        return NextResponse.json(hexagram);
      }
    }
  } catch {
    // DB unavailable — fall through to seed data
  }

  // Fallback: load from seed JSON files (supports all locales)
  const seedData = getHexagramFullData(num, locale);
  if (seedData) {
    return NextResponse.json(seedData);
  }

  return NextResponse.json({ error: "Hexagram not found" }, { status: 404 });
}
