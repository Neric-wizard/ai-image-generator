import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { prompt } = await req.json();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const mockImage = "https://picsum.photos/id/104/512/512";
  
  return NextResponse.json({ image: mockImage });
}