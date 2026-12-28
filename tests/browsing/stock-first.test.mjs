import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {loadTypeScriptModule} from '../helpers/load-typescript-module.mjs';

test('stock priority spans pages and keeps catalog filters and counts', async () => {
    const all = Array.from({length: 29}, (_, i) => i);
    const {stockFirstSearch} = loadTypeScriptModule(path.resolve('src/features/search/stock-first.ts'), {
        './graphql': {SearchProductsQuery: {}},
        '@/platform/vendure/api': {query: async (_, {input}) => {
            assert.equal(input.collectionSlug, 'robots');
            assert.equal(input.sort.price, 'DESC');
            const rows = all.filter(i => input.inStock === undefined || input.inStock === (i % 2 === 0));
            return {data: {search: {items: rows.slice(input.skip, input.skip + input.take), totalItems: rows.length, facetValues: [rows.length]}}};
        }},
    });
    const input = {collectionSlug: 'robots', sort: {price: 'DESC'}, take: 12, groupByProduct: true};
    const items = [];
    for (const skip of [0, 12, 24, 36]) {
        const {data: {search}} = await stockFirstSearch({...input, skip}, {});
        assert.equal(search.totalItems, 29);
        assert.deepEqual(search.facetValues, [29]);
        items.push(...search.items);
    }
    assert.deepEqual(items, [...all.filter(i => i % 2 === 0), ...all.filter(i => i % 2)]);
    const {data} = await stockFirstSearch({...input, skip: 12, inStock: true}, {});
    assert.deepEqual(data.search.items, [24, 26, 28]);
});
