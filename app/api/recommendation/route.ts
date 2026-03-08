import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { MetricsData, RecommendationResult } from "@/lib/types";

export const dynamic = "force-dynamic";

const client = new Anthropic();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const metrics: MetricsData = body.metrics;
    const newsContext: string = body.newsContext || "";

    const prompt = `You are a financial advisor specialising in tactical asset allocation between gold and global equity ETFs.

Current market data:
- Gold (GLD ETF) price: $${metrics.goldCurrentPrice.toFixed(2)}
- VHYG (Vanguard FTSE All-World ETF) price: $${metrics.vhygCurrentPrice.toFixed(2)}
- Gold/VHYG ratio: ${metrics.ratio.toFixed(4)}
- Gold 30-day return: ${metrics.gold30dReturn.toFixed(2)}%
- VHYG 30-day return: ${metrics.vhyg30dReturn.toFixed(2)}%
- Gold 90-day return: ${metrics.gold90dReturn.toFixed(2)}%
- VHYG 90-day return: ${metrics.vhyg90dReturn.toFixed(2)}%
- Gold annualised volatility: ${metrics.goldVolatility.toFixed(2)}%
- VHYG annualised volatility: ${metrics.vhygVolatility.toFixed(2)}%
- 90-day correlation: ${metrics.correlationCoeff.toFixed(4)}

Recent news context:
${newsContext || "No recent news available."}

Based on this data, provide a swap recommendation in the following JSON format ONLY (no other text):
{
  "action": "SWAP_TO_GOLD" | "SWAP_TO_VHYG" | "HOLD" | "REBALANCE",
  "confidence": "HIGH" | "MEDIUM" | "LOW",
  "reasoning": "2-3 sentence explanation of the recommendation",
  "keyFactors": ["factor 1", "factor 2", "factor 3"],
  "riskWarning": "One sentence risk warning appropriate to this recommendation"
}

Consider: momentum, relative performance, volatility regime, correlation trends, and news sentiment.`;

    const message = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response format from Claude");
    }

    // Extract JSON from response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Could not parse recommendation JSON");
    }

    const recommendation: RecommendationResult = {
      ...JSON.parse(jsonMatch[0]),
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json({ data: recommendation });
  } catch (error) {
    console.error("Recommendation API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get recommendation" },
      { status: 500 }
    );
  }
}
