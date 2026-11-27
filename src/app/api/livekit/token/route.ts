import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getServerEnv, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const tokenRequestSchema = z.object({
  roomName: z
    .string()
    .min(3)
    .max(100)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid room name"),
});

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = tokenRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid room" },
      { status: 400 }
    );
  }

  const env = getServerEnv();
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET || !env.NEXT_PUBLIC_LIVEKIT_URL) {
    return NextResponse.json(
      {
        error:
          "LiveKit is not configured. Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and NEXT_PUBLIC_LIVEKIT_URL in .env.local.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    roomName: parsed.data.roomName,
    livekitUrl: env.NEXT_PUBLIC_LIVEKIT_URL,
    configured: true,
  });
}
