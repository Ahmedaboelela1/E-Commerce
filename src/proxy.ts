import createMiddleware from 'next-intl/middleware';
import {NextRequest, NextResponse} from 'next/server';
import {routing} from './platform/i18n/routing';
import {discoveryLink, markdownHomepage, requestsMarkdown} from './site/discovery';
import {catalogPageExists} from './platform/vendure/catalog-page-existence';

const middleware = createMiddleware(routing);

export async function proxy(request: NextRequest) {
    if (/^\/de(?=\/|$)/.test(request.nextUrl.pathname)) {
        const target = request.nextUrl.clone();
        target.pathname = target.pathname.replace(/^\/de(?=\/|$)/, '/ar');
        return NextResponse.redirect(target, 308);
    }
    const catalogPage = /^\/(en|ar)\/(product|collection)\/([^/]+)\/?$/.exec(request.nextUrl.pathname);
    if (catalogPage && (request.method === 'GET' || request.method === 'HEAD')) {
        const [, locale, kind, slug] = catalogPage;
        // Check before Next.js starts streaming and commits the response status.
        const exists = await catalogPageExists(kind, slug, locale)
            .catch(() => undefined);
        if (exists === false) {
            const target = request.nextUrl.clone();
            target.pathname = `/${locale}/404`;
            target.search = '';
            return NextResponse.rewrite(target, {status: 404, headers: {'Cache-Control': 'no-store'}});
        }
    }
    const locale = routing.locales.find((candidate) => request.nextUrl.pathname === `/${candidate}`);
    if (locale && (request.method === 'GET' || request.method === 'HEAD')) {
        if (requestsMarkdown(request.headers.get('accept') ?? '')) return markdownHomepage(request, locale);
        const response = middleware(request);
        response.headers.append('Vary', 'Accept');
        response.headers.set('Cache-Control', 'private, no-store');
        response.headers.append('Link', discoveryLink(locale));
        return response;
    }
    return middleware(request);
}

export const config = {matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']};
