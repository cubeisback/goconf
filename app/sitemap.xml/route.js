import { NextResponse } from 'next/server';

export const getApiUrl = (url) => {
  if (url.startsWith("http")) return url;
  return `https://goconf.ru${url}`;
};

function getBaseUrl() {
  return process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://goconf.ru';
}

function generateSitemapIndexXml(sitemaps) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${sitemaps.map(sitemap => `
  <sitemap>
    <loc>${sitemap.url}</loc>
    <lastmod>${sitemap.lastModified.toISOString()}</lastmod>
  </sitemap>`).join('')}
</sitemapindex>`;
}

export async function GET() {
  const currentBaseUrl = getBaseUrl();

  console.log('Generating main sitemap index');

  try {

    const apiUrl = getApiUrl('/backend/wp-json/sitemap/v2/index/');
    const res = await fetch(apiUrl, {
      cache: 'no-store',
    });

    if (!res.ok) {
      throw new Error(`API error: ${res.status}`);
    }

    const data = await res.json();

    if (!data.success || !data.data?.sitemaps) {
      throw new Error('Invalid API response structure');
    }

    const sitemaps = data.data.sitemaps.map(sitemap => {
  let url;

  if (sitemap.loc) {

    const backendPath = sitemap.loc.replace('https://goconf.ru/backend/wp-json/sitemap/v2/', '');

    if (backendPath.startsWith('main')) {

      url = `${currentBaseUrl}/sitemap-main.xml`;
    } else if (backendPath.startsWith('events')) {

      const page = backendPath.includes('page=') ? backendPath.split('page=')[1] : '1';

      url = `${currentBaseUrl}/sitemap-events-${page}.xml`;
    } else if (backendPath.startsWith('pages')) {

      url = `${currentBaseUrl}/sitemap-pages.xml`;
    } else if (backendPath.startsWith('filters')) {

      const match = backendPath.match(/direction=([^&]*)/);
      const direction = match ? match[1] : 'none';

      url = `${currentBaseUrl}/sitemap-filters-${direction}.xml`;
    } else {

      url = sitemap.loc;
    }
  } else {

    url = `${currentBaseUrl}/sitemap-unknown.xml`;
  }

  if (!url.includes('?') && !url.endsWith('.xml') && url.startsWith(currentBaseUrl)) {
    url = `${url}.xml`;
  }

  return {
    url: url,
    lastModified: new Date(sitemap.lastmod || Date.now()),
  };
});

    console.log(`Generated ${sitemaps.length} sitemap entries`);

    const sitemapIndexXml = generateSitemapIndexXml(sitemaps);

    return new NextResponse(sitemapIndexXml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'no-store, max-age=0',
      },
    });

  } catch (error) {
    console.error('Error generating sitemap index:', error);

    const fallbackSitemap = generateSitemapIndexXml([{
      url: `${currentBaseUrl}/sitemap-main.xml`,
      lastModified: new Date(),
    }]);

    return new NextResponse(fallbackSitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'no-cache',
      },
    });
  }
}