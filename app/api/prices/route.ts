import { NextResponse } from "next/server";
import { getPriceData } from "@/lib/alphavantage";

export const dynamic = "force-dynamic";
export const revalidate = 3600;

export async function GET() {
  try {
    const data = await getPriceData();
    return NextResponse.json({ data });
  } catch (error) {
    console.error("Prices API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch prices" },
      { status: 500 }
    );
  }
}
