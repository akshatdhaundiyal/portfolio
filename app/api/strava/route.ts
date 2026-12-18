import { NextResponse } from "next/server";
import { getWorkspaceSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const clientId = process.env.STRAVA_CLIENT_ID;
  const clientSecret = process.env.STRAVA_CLIENT_SECRET;
  const refreshToken = process.env.STRAVA_REFRESH_TOKEN;

  // Retrieve current pinned activity from workspace settings as primary truth
  const settings = await getWorkspaceSettings();
  const fallbackActivity = settings.pinnedStrava || {
    title: "Morning 5K Tempo Reset",
    sportType: "Run",
    distance: "5.24 km",
    pace: "5:12 /km",
    duration: "27m 18s",
    date: "Recent Outdoor Session",
    stravaUrl: "https://strava.com",
  };

  if (!clientId || !clientSecret || !refreshToken) {
    return NextResponse.json({
      activity: fallbackActivity,
      source: "pinned-settings",
    });
  }

  try {
    const tokenRes = await fetch("https://www.strava.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return NextResponse.json({ activity: fallbackActivity, source: "pinned-settings" });
    }

    const { access_token } = await tokenRes.json();

    const activityRes = await fetch("https://www.strava.com/api/v3/athlete/activities?per_page=1", {
      headers: { Authorization: `Bearer ${access_token}` },
      cache: "no-store",
    });

    if (!activityRes.ok) {
      return NextResponse.json({ activity: fallbackActivity, source: "pinned-settings" });
    }

    const activities = await activityRes.json();
    if (!activities || activities.length === 0) {
      return NextResponse.json({ activity: fallbackActivity, source: "pinned-settings" });
    }

    const latest = activities[0];
    const distanceKm = (latest.distance / 1000).toFixed(2) + " km";
    const minutes = Math.floor(latest.moving_time / 60);
    const seconds = latest.moving_time % 60;
    const duration = `${minutes}m ${seconds < 10 ? "0" : ""}${seconds}s`;

    // Calculate pace (min/km)
    const paceDecimal = (latest.moving_time / 60) / (latest.distance / 1000);
    const paceMin = Math.floor(paceDecimal);
    const paceSec = Math.round((paceDecimal - paceMin) * 60);
    const pace = `${paceMin}:${paceSec < 10 ? "0" : ""}${paceSec} /km`;

    return NextResponse.json({
      activity: {
        title: latest.name,
        sportType: latest.type || "Run",
        distance: distanceKm,
        pace,
        duration,
        date: new Date(latest.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        stravaUrl: `https://www.strava.com/activities/${latest.id}`,
      },
      source: "live-strava",
    });
  } catch {
    return NextResponse.json({ activity: fallbackActivity, source: "pinned-settings" });
  }
}
