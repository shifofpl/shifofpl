// Club badges also live on the Premier League CDN, which refuses hotlinking
// from a browser, so we proxy them the same way we proxy player photos.
export const revalidate = 86400;

export async function GET(request, { params }) {
  const { code } = await params;
  const clean = String(code || '').replace(/[^0-9]/g, '');
  const headers = {
    'cache-control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
  };
  if (clean) {
    try {
      const res = await fetch(
        `https://resources.premierleague.com/premierleague/badges/50/t${clean}.png`,
        { next: { revalidate: 86400 } },
      );
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new Response(buf, {
          headers: { ...headers, 'content-type': res.headers.get('content-type') || 'image/png' },
        });
      }
    } catch {
      // fall through
    }
  }
  return new Response(null, { status: 404, headers: { 'cache-control': 'public, max-age=3600' } });
}
