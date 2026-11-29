import { NextResponse } from "next/server";
import { z } from "zod";
import { exportPresentationToPptxBuffer } from "@/services/learning-studio/studio-engines";

const pptxExportSchema = z.object({
  title: z.string().min(1).max(160),
  slides: z
    .array(
      z.object({
        title: z.string().min(1).max(160),
        bullets: z.array(z.string()).min(1).max(10),
        speakerNotes: z.string().default(""),
        citation: z
          .object({
            sourceId: z.string(),
            sourceTitle: z.string(),
            pageNumber: z.number().optional(),
            excerpt: z.string(),
          })
          .optional(),
      })
    )
    .min(1)
    .max(30),
  citations: z
    .array(
      z.object({
        sourceId: z.string(),
        sourceTitle: z.string(),
        pageNumber: z.number().optional(),
        excerpt: z.string(),
      })
    )
    .default([]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = pptxExportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid presentation payload", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const buffer = await exportPresentationToPptxBuffer(parsed.data);
    const safeName = parsed.data.title
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .slice(0, 48);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="${safeName || "presentation"}.pptx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate PPTX presentation" },
      { status: 500 }
    );
  }
}
