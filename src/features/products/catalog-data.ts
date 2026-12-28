import {cacheLife, cacheTag} from 'next/cache';
import {getRouteLocale} from '@/platform/i18n/server';
import {stockFirstSearch} from '@/features/search/stock-first';

export async function getFeaturedCatalogProducts(currencyCode: string) {
    'use cache';
    cacheLife('minutes');
    const locale = await getRouteLocale();
    cacheTag(`featured-${locale}-${currencyCode}`);
    cacheTag('products');
    const result = await stockFirstSearch(
        {take: 12, skip: 0, groupByProduct: true},
        {languageCode: locale, currencyCode},
    );
    return result.data.search.items;
}
