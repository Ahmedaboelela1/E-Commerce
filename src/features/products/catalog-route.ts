import {NextRequest, NextResponse} from 'next/server';
import {getActiveCurrencyCode} from '@/features/currency/currency-server';
import {stockFirstSearch} from '@/features/search/stock-first';

export async function GET(request: NextRequest) {
    const locale =
        request.nextUrl.searchParams.get('locale') === 'ar' ? 'ar' : 'en';
    try {
        const currencyCode = await getActiveCurrencyCode();
        const result = await stockFirstSearch(
            {take: 12, skip: 0, groupByProduct: true},
            {languageCode: locale, currencyCode},
        );
        return NextResponse.json(
            {items: result.data.search.items},
            {headers: {'Cache-Control': 'private, no-store'}},
        );
    } catch {
        return NextResponse.json({error: true}, {status: 503});
    }
}
