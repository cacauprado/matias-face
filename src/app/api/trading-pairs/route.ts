import { getAvailablePairs } from "@/services/trading-pairs-service";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const pairs = await getAvailablePairs();
    return NextResponse.json(pairs);
  } catch (error) {
    console.error("Failed to fetch available pairs:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
