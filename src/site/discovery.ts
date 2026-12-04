import {buildCanonicalUrl, SITE_NAME} from '@/config/metadata';
import {routing, type Locale} from '@/platform/i18n/routing';

const companyUrl = 'https://skillverse-global.com';
const organizationId = `${companyUrl}/#organization`;
const websiteId = buildCanonicalUrl('/#website');

export function homepageSchema(locale: string, description: string) {
    const homeUrl = buildCanonicalUrl(`/${locale}`);
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization', '@id': organizationId, name: 'SkillVerse Global',
                url: `${companyUrl}/`, logo: buildCanonicalUrl('/skillverse-brand.svg'),
                email: 'info@skillverse-global.com',
                sameAs: ['https://www.facebook.com/SkillVerse.globall/'],
            },
            {
                '@type': 'WebSite', '@id': websiteId, url: buildCanonicalUrl('/en'),
                name: SITE_NAME, inLanguage: routing.locales, publisher: {'@id': organizationId},
            },
            {
                '@type': 'WebPage', '@id': `${homeUrl}#webpage`, url: homeUrl,
                name: SITE_NAME, description, inLanguage: locale, isPartOf: {'@id': websiteId},
            },
        ],
    };
}

export function discoveryLink(locale: Locale) {
    return `</${locale}/index.md>; rel="alternate"; type="text/markdown", </llms.txt>; rel="describedby"`;
}

export function requestsMarkdown(accept: string) {
    return accept.split(',').some((entry) => {
        const [mediaType, ...parameters] = entry.toLowerCase().split(';').map((part) => part.trim());
        const quality = parameters.find((parameter) => /^q\s*=/.test(parameter));
        return mediaType === 'text/markdown' && (quality === undefined || Number(quality.split('=')[1]) > 0);
    });
}

function markdown(locale: Locale) {
    const catalog = buildCanonicalUrl(`/${locale}/search`);
    const prices = buildCanonicalUrl(`/${locale}/prices`);
    const quote = buildCanonicalUrl(`/${locale}/school-quote`);
    if (locale === 'ar') return `# متجر SkillVerse Global

متجر الروبوتات ومعدات STEM التعليمية في مصر. تصفّح المنتجات للاطلاع على السعر والتوفر ومعلومات كل منتج.

## المنتجات والتواصل

- [تصفّح المنتجات](${catalog})
- [أسعار المنتجات](${prices})
- [طلب عرض سعر للمدارس والأكاديميات](${quote})
- [عن SkillVerse Global](${companyUrl}/about)
- [التواصل](${companyUrl}/contact)
`;
    return `# SkillVerse Global Shop

Robotics, coding and educational STEM equipment in Egypt. See the catalog for current prices, availability and product information.

## Products and contact

- [Browse products](${catalog})
- [Product prices](${prices})
- [Request a school or academy quote](${quote})
- [About SkillVerse Global](${companyUrl}/about)
- [Contact](${companyUrl}/contact)
`;
}

export function markdownHomepage(request: Request, locale: Locale) {
    return new Response(request.method === 'HEAD' ? null : markdown(locale), {
        headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Content-Language': locale,
            Vary: 'Accept',
            'Cache-Control': 'private, no-store',
            Link: discoveryLink(locale),
        },
    });
}

export async function localizedMarkdownRoute(request: Request, context: {params: Promise<{locale: string}>}) {
    const {locale} = await context.params;
    const supportedLocale = routing.locales.find((candidate) => candidate === locale);
    return supportedLocale ? markdownHomepage(request, supportedLocale) : new Response(null, {status: 404});
}
