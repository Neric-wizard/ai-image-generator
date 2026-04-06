import { NextResponse } from "next/server";
import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(req: Request) {
  const { prompt } = await req.json();

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  try {
    // Run 4 parallel generations for variations
    const outputs = await Promise.all([
      replicate.run("stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf", {
        input: { 
          prompt: prompt,
          negative_prompt: "ugly, blurry, low quality, deformed",
          width: 512, 
          height: 512,
          num_outputs: 1,
          scheduler: "DPMSolverMultistep",
          num_inference_steps: 25,
        }
      }),
      replicate.run("stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf", {
        input: { 
          prompt: prompt,
          negative_prompt: "ugly, blurry, low quality, deformed",
          width: 512, 
          height: 512,
          num_outputs: 1,
          scheduler: "DPMSolverMultistep",
          num_inference_steps: 25,
        }
      }),
      replicate.run("stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf", {
        input: { 
          prompt: prompt,
          negative_prompt: "ugly, blurry, low quality, deformed",
          width: 512, 
          height: 512,
          num_outputs: 1,
          scheduler: "DPMSolverMultistep",
          num_inference_steps: 25,
        }
      }),
      replicate.run("stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf", {
        input: { 
          prompt: prompt,
          negative_prompt: "ugly, blurry, low quality, deformed",
          width: 512, 
          height: 512,
          num_outputs: 1,
          scheduler: "DPMSolverMultistep",
          num_inference_steps: 25,
        }
      }),
    ]);

    const images = outputs.map(output => Array.isArray(output) ? output[0] : output);
    
    return NextResponse.json({ images });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to generate variations" },
      { status: 500 }
    );
  }
}