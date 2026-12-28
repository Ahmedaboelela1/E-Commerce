import {query} from '@/platform/vendure/api';
import {SearchProductsQuery} from './graphql';
import type {SearchInputParams} from './search-helpers';

type PageInput = Omit<SearchInputParams, 'sort'> & Partial<Pick<SearchInputParams, 'sort'>>;

export async function stockFirstSearch(
    input: PageInput,
    options: {languageCode: string; currencyCode: string; fetch?: RequestInit},
) {
    const search = (page: PageInput) => query(SearchProductsQuery, {input: page}, options);
    if (input.inStock !== undefined) return search(input);

    // Keep facet counts for the entire catalog, even on a page of stocked items.
    const [metadata, available] = await Promise.all([
        search({...input, take: 1, skip: 0}),
        search({...input, inStock: true}),
    ]);
    const stocked = available.data.search;
    const items = [...stocked.items];
    const remaining = input.take - items.length;
    if (remaining > 0 && input.skip + items.length < metadata.data.search.totalItems) {
        const unavailable = await search({
            ...input,
            inStock: false,
            skip: Math.max(0, input.skip - stocked.totalItems),
            take: remaining,
        });
        items.push(...unavailable.data.search.items);
    }
    return {data: {search: {...metadata.data.search, items}}};
}
