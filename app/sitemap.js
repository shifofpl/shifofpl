export default function sitemap() {
  const base = 'https://shifofpl.is-a.dev';
  const now = new Date();
  return [
    { url: base, lastModified: now, changeFrequency: 'hourly', priority: 1 },
    { url: `${base}/players`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${base}/fixtures`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
  ];
}
