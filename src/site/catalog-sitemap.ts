import {slugs} from '@/config/policies';
import {connection} from 'next/server';
import {buildCanonicalUrl} from '@/config/metadata';
import {routing, type Locale} from '@/platform/i18n/routing';
import {query} from '@/platform/vendure/api';
import {graphql} from '@/platform/vendure/graphql';

const catalogSlugs = graphql(`
    query SitemapCatalogSlugs($products: ProductListOptions!, $collections: CollectionListOptions!) {
        products(options: $products) { items { slug } totalItems }
        collections(options: $collections) { items { slug } totalItems }
    }
`);

async function catalogPaths(locale: Locale) {
    const paths: string[] = [];
    const pageSize = 50;
    let total = 0;
    const signal = AbortSignal.timeout(5000);
    for (let skip = 0; skip === 0 || skip < total; skip += pageSize) {
        const options = {skip, take: pageSize, sort: {id: 'ASC' as const}};
        const {data} = await query(catalogSlugs, {products: options, collections: options}, {
            languageCode: locale, fetch: {signal},
        });
        total = Math.max(data.products.totalItems, data.collections.totalItems);
        for (const {slug} of data.products.items) paths.push(`/${locale}/product/${encodeURIComponent(slug)}`);
        for (const {slug} of data.collections.items) {
            if (slug !== '__root_collection__') paths.push(`/${locale}/collection/${encodeURIComponent(slug)}`);
        }
    }
    return paths;
}

export async function catalogSitemap(request: Request) {
    await connection();
    const indexes = routing.locales.flatMap((locale) => [`/${locale}`, `/${locale}/prices`, ...slugs.map(slug => `/${locale}/${slug}`)]);
    const results = await Promise.allSettled(routing.locales.map(catalogPaths));
    const complete = results.every((result) => result.status === 'fulfilled');
    const paths = results.flatMap((result) => result.status === 'fulfilled' ? result.value : []);
    const entries = [...new Set([...indexes, ...paths])].map((route) => {
        const url = buildCanonicalUrl(route).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
        return `  <url><loc>${url}</loc></url>`;
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
    return new Response(request.method === 'HEAD' ? null : xml, {
        headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': complete ? 'public, max-age=300' : 'no-store',
        },
    });
}
