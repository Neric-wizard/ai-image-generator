import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    const encodedPrompt = encodeURIComponent(prompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true`;
    
    // Fetch the image to verify it works
    const response = await fetch(imageUrl);
    const contentType = response.headers.get("content-type");
    
    console.log("Content-Type:", contentType);
    
    if (!contentType?.startsWith("image/")) {
      // If not an image, return error
      return NextResponse.json({ 
        error: "Failed to generate image. Try a different prompt." 
      }, { status: 500 });
    }
    
    // Convert to base64 to ensure proper image format
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const dataUrl = `data:${contentType};base64,${base64}`;
    
    return NextResponse.json({ image: dataUrl });
  } catch (error: any) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate image" },
      { status: 500 }
    );
  }
}