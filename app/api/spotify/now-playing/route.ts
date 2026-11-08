import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  // Offline / Unconfigured fallback: gracefully return offline flag
  if (!clientId || !clientSecret || !refreshToken) {
    return NextResponse.json({
      isPlaying: false,
      fallback: true,
      message: "Spotify API credentials not configured. Serving curated rotation.",
    });
  }

  try {
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return NextResponse.json({ isPlaying: false, fallback: true });
    }

    const { access_token } = await tokenRes.json();

    const playerRes = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      headers: {
        Authorization: `Bearer ${access_token}`,
      },
      cache: "no-store",
    });

    if (playerRes.status === 204 || playerRes.status > 400) {
      return NextResponse.json({ isPlaying: false, fallback: true });
    }

    const song = await playerRes.json();

    if (!song.item) {
      return NextResponse.json({ isPlaying: false, fallback: true });
    }

    const isPlaying = song.is_playing;
    const title = song.item.name;
    const artist = song.item.artists.map((a: { name: string }) => a.name).join(", ");
    const album = song.item.album.name;
    const albumImageUrl = song.item.album.images[0]?.url;
    const songUrl = song.item.external_urls.spotify;

    return NextResponse.json({
      isPlaying,
      title,
      artist,
      album,
      albumImageUrl,
      songUrl,
      fallback: false,
    });
  } catch {
    return NextResponse.json({ isPlaying: false, fallback: true });
  }
}
