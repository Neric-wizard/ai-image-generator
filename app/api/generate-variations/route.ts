import { NextResponse } from "next/server";

export async function POST() {
  // Working image URLs
  const mockImages = [
    "https://picsum.photos/id/104/512/512",
    "https://picsum.photos/id/106/512/512",
    "https://picsum.photos/id/107/512/512",
    "https://picsum.photos/id/116/512/512",
  ];
  
  return NextResponse.json({ images: mockImages });
}