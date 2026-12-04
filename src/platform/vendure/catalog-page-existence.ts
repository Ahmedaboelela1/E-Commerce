import {query} from './api';
import {graphql} from './graphql';

const ProductExists = graphql(`
    query ProductExists($slug: String!) {
        product(slug: $slug) { id }
    }
`);

const CollectionExists = graphql(`
    query CollectionExists($slug: String!) {
        collection(slug: $slug) { id }
    }
`);

export async function catalogPageExists(kind: string, encodedSlug: string, locale: string) {
    const slug = decodeURIComponent(encodedSlug);
    const options = {languageCode: locale, fetch: {signal: AbortSignal.timeout(3000)}};
    if (kind === 'product') {
        const {data} = await query(ProductExists, {slug}, options);
        return Boolean(data.product);
    }
    const {data} = await query(CollectionExists, {slug}, options);
    return Boolean(data.collection);
}
