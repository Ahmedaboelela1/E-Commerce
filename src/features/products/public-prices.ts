import {connection} from 'next/server';
import {buildCanonicalUrl, SITE_NAME} from '@/config/metadata';
import {routing} from '@/platform/i18n/routing';
import {query} from '@/platform/vendure/api';
import {readFragment} from '@/platform/vendure/graphql';
import {GetPublicCatalogPrices, ProductCardFragment} from './graphql';

const PAGE_SIZE = 24;
const text = {
    en: {
        title: 'Product prices', description: 'Browse the current public prices for SkillVerse Global Shop products.',
        product: 'Product', price: 'Price', previous: 'Previous', next: 'Next', switchLanguage: 'العربية',
        empty: 'No products are listed.', unavailable: 'Prices are temporarily unavailable.',
    },
    ar: {
        title: 'أسعار المنتجات', description: 'تصفّح الأسعار الحالية لمنتجات متجر SkillVerse Global.',
        product: 'المنتج', price: 'السعر', previous: 'السابق', next: 'التالي', switchLanguage: 'English',
        empty: 'لا توجد منتجات معروضة.', unavailable: 'الأسعار غير متاحة مؤقتًا.',
    },
};

function escapeHtml(value: string) {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export async function publicPrices(request: Request, context: {params: Promise<{locale: string}>}) {
    await connection();
    const {locale: pathLocale} = await context.params;
    const locale = routing.locales.find((candidate) => candidate === pathLocale);
    if (!locale) return new Response(null, {status: 404});

    const {searchParams} = new URL(request.url);
    const page = Number(searchParams.get('page') ?? 1);
    const skip = (page - 1) * PAGE_SIZE;
    if (!Number.isSafeInteger(page) || page < 1 || skip > 2_147_483_647) return new Response(null, {status: 404});

    const labels = text[locale];
    const pathname = `/${locale}/prices`;
    const pageUrl = (index: number) => index === 1 ? pathname : `${pathname}?page=${index}`;
    const otherLanguage = locale === 'en' ? 'ar' : 'en';
    const products: object[] = [];
    const rows: string[] = [];
    let total = 0;
    let status = 200;
    try {
        const {data} = await query(GetPublicCatalogPrices, {input: {take: PAGE_SIZE, skip, groupByProduct: true}}, {
            languageCode: locale,
            fetch: {signal: AbortSignal.timeout(6000)},
        });
        total = data.search.totalItems;
        if (page > 1 && skip >= total) return new Response(null, {status: 404});

        for (const fragment of data.search.items) {
            const product = readFragment(ProductCardFragment, fragment);
            const price = product.priceWithTax;
            const minimum = price.__typename === 'PriceRange' ? price.min : price.value;
            const maximum = price.__typename === 'PriceRange' ? price.max : minimum;
            if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum < 0 || maximum < minimum) continue;

            const path = `/${locale}/product/${encodeURIComponent(product.slug)}`;
            const url = buildCanonicalUrl(path);
            const format = new Intl.NumberFormat(locale, {style: 'currency', currency: product.currencyCode});
            const displayPrice = minimum === maximum ? format.format(minimum / 100) : `${format.format(minimum / 100)}–${format.format(maximum / 100)}`;
            rows.push(`<tr><td><a href="${escapeHtml(path)}">${escapeHtml(product.productName)}</a></td><td>${escapeHtml(displayPrice)}</td></tr>`);
            products.push({
                '@type': 'Product', name: product.productName, url,
                offers: minimum === maximum
                    ? {'@type': 'Offer', price: minimum / 100, priceCurrency: product.currencyCode, url}
                    : {'@type': 'AggregateOffer', lowPrice: minimum / 100, highPrice: maximum / 100, priceCurrency: product.currencyCode, url},
            });
        }
    } catch {
        status = 503;
    }

    const catalog = rows.length && status === 200
        ? `<table><thead><tr><th scope="col">${labels.product}</th><th scope="col">${labels.price}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`
        : `<p>${status === 503 ? labels.unavailable : labels.empty}</p>`;
    const navigation = [
        page > 1 ? `<a href="${pageUrl(page - 1)}" rel="prev">${labels.previous}</a>` : '',
        skip + PAGE_SIZE < total ? `<a href="${pageUrl(page + 1)}" rel="next">${labels.next}</a>` : '',
    ].join('');
    const jsonLd = products.length && status === 200
        ? `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': products}).replaceAll('<', '\\u003c')}</script>`
        : '';
    const html = `<!doctype html>
<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${labels.title} | ${escapeHtml(SITE_NAME)}</title>
<meta name="description" content="${labels.description}">
<link rel="canonical" href="${escapeHtml(buildCanonicalUrl(pageUrl(page)))}">
<link rel="alternate" hreflang="${otherLanguage}" href="${escapeHtml(buildCanonicalUrl(`/${otherLanguage}/prices`))}">
<link rel="stylesheet" href="/prices.css">
${jsonLd}</head>
<body><header><a href="/${locale}">${escapeHtml(SITE_NAME)}</a><a href="/${otherLanguage}/prices" lang="${otherLanguage}">${labels.switchLanguage}</a></header>
<main><h1>${labels.title}</h1><p>${labels.description}</p>${catalog}${navigation ? `<nav>${navigation}</nav>` : ''}</main></body></html>`;
    return new Response(request.method === 'HEAD' ? null : html, {
        status,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Content-Language': locale,
            'Cache-Control': 'no-store',
            ...(status === 503 ? {'Retry-After': '60'} : {}),
        },
    });
}
