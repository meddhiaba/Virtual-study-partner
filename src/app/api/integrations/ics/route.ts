import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { generateIcsCalendar } from "@/lib/integrations/ics";

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: events } = await supabase
      .from("calendar_events")
      .select("id, title, description, starts_at, ends_at")
      .order("starts_at", { ascending: true })
      .limit(200);

    const ics = generateIcsCalendar(
      "VSP 2.0",
      (events ?? []).map((e) => ({
        id: e.id,
        title: e.title,
        description: e.description ?? "",
        startsAt: e.starts_at,
        endsAt: e.ends_at,
      }))
    );

    return new NextResponse(ics, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'attachment; filename="vsp-calendar.ics"',
      },
    });
  }

  const ics = generateIcsCalendar("VSP 2.0", []);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vsp-calendar.ics"',
    },
  });
}
