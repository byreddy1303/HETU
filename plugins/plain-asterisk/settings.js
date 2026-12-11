function plainAsteriskSiteKey(url) {
  if (!url) return null;
  const { protocol, hostname } = new URL(url);
  return protocol === 'https:' || protocol === 'http:' ? `site:${hostname}` : null;
}
