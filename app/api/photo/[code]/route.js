// Player photos come from the Premier League CDN, but not every squad member
// has a photo (new signings 403/404). We proxy the real photo and answer 404
// when the CDN has none, so the UI can drop the frame instead of showing a
// placeholder blob.
const SILHOUETTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 140" width="110" height="140">
<rect width="110" height="140" fill="#eef2f7"/>
<circle cx="55" cy="52" r="24" fill="#c3cedd"/>
<path d="M18 140c0-24 16-42 37-42s37 18 37 42z" fill="#c3cedd"/>
</svg>`;

export const revalidate = 86400;

export async function GET(request, { params }) {
  const { code } = await params;
  const clean = String(code || '').replace(/[^0-9]/g, '');
  const size = new URL(request.url).searchParams.get('size') === '250' ? '250x250' : '110x140';
  const headers = {
    'cache-control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
  };
  if (clean) {
    try {
      const res = await fetch(
        `https://resources.premierleague.com/premierleague/photos/players/${size}/p${clean}.png`,
        { next: { revalidate: 86400 } },
      );
      if (res.ok) {
        const buf = await res.arrayBuffer();
        return new Response(buf, {
          headers: { ...headers, 'content-type': res.headers.get('content-type') || 'image/png' },
        });
      }
    } catch {
      // fall through to the silhouette
    }
  }
  return new Response(null, { status: 404, headers: { 'cache-control': 'public, max-age=3600' } });
}
