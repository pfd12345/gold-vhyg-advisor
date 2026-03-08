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

    const symA = metrics.symbolA;
    const symB = metrics.symbolB;

    const prompt = `You are a financial advisor specialising in tactical asset allocation between two assets.

Current market data for ${symA} vs ${symB}:
- ${symA} price: $${metrics.currentPriceA.toFixed(2)}
- ${symB} price: $${metrics.currentPriceB.toFixed(2)}
- ${symA}/${symB} ratio: ${metrics.ratio.toFixed(4)}
- ${symA} 30-day return: ${metrics.return30dA.toFixed(2)}%
- ${symB} 30-day return: ${metrics.return30dB.toFixed(2)}%
- ${symA} 90-day return: ${metrics.return90dA.toFixed(2)}%
- ${symB} 90-day return: ${metrics.return90dB.toFixed(2)}%
- ${symA} annualised volatility: ${metrics.volatilityA.toFixed(2)}%
- ${symB} annualised volatility: ${metrics.volatilityB.toFixed(2)}%
- 90-day correlation: ${metrics.correlationCoeff.toFixed(4)}

Recent news context:
${newsContext || "No recent news available."}

Based on this data, provide a swap recommendation in the following JSON format ONLY (no other text):
{
  "action": "SWAP_TO_A" | "SWAP_TO_B" | "HOLD" | "REBALANCE",
  "confidence": "HIGH" | "MEDIUM" | "LOW",
  "reasoning": "2-3 sentence explanation of the recommendation",
  "keyFactors": ["factor 1", "factor 2", "factor 3"],
  "riskWarning": "One sentence risk warning appropriate to this recommendation"
}

Where SWAP_TO_A means swap into ${symA} and SWAP_TO_B means swap into ${symB}.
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
