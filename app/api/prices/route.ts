import { NextResponse } from "next/server";
import { getPriceData } from "@/lib/alphavantage";
import { DEFAULT_SETTINGS } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbolA = searchParams.get("a") || DEFAULT_SETTINGS.tickerA.symbol;
  const symbolB = searchParams.get("b") || DEFAULT_SETTINGS.tickerB.symbol;

  try {
    const data = await getPriceData(symbolA, symbolB);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("Prices API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch prices" },
      { status: 500 }
    );
  }
}
