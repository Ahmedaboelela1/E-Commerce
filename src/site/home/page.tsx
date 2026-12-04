import {RecentlyViewedProducts} from '@/features/products/recently-viewed';
import {getActiveChannel} from '@/platform/vendure/channel';
import type {Metadata} from "next";
import {connection} from 'next/server';
import {Suspense} from "react";
import {getRouteLocale} from "@/platform/i18n/server";
import {HeroSection} from "@/site/home/hero-section";
import {FeaturedProducts} from '@/features/products/featured-products';
import {SITE_NAME, buildCanonicalUrl} from "@/config/metadata";
import {BadgeCheck, Tag, Zap} from "lucide-react";
import {getTranslations} from 'next-intl/server';
import {toOgLocale} from '@/platform/i18n/locale-utils';
import {routing} from '@/platform/i18n/routing';
import {homepageSchema} from '@/site/discovery';

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getRouteLocale();
    const t = await getTranslations({locale, namespace: 'Home'});
    const ogLocale = toOgLocale(locale);

    return {
        title: {
            absolute: `${SITE_NAME} - ${t('pageTitle')}`,
        },
        description: t('description'),
        alternates: {
            canonical: buildCanonicalUrl(`/${locale}`),
            languages: Object.fromEntries(routing.locales.map((language) => [language, buildCanonicalUrl(`/${language}`)])),
            types: {'text/markdown': buildCanonicalUrl(`/${locale}/index.md`)},
        },
        openGraph: {
            title: `${SITE_NAME} - ${t('pageTitle')}`,
            description: t('ogDescription'),
            type: "website",
            locale: ogLocale,
            url: buildCanonicalUrl(`/${locale}`),
        },
    };
}

const featureKeys = [
    {icon: BadgeCheck, key: 'highQuality'},
    {icon: Tag, key: 'bestPrices'},
    {icon: Zap, key: 'fastDelivery'},
] as const;

async function RecentlyViewedSection() {
    await connection();
    const channel = await getActiveChannel();
    return <RecentlyViewedProducts channelId={channel.id} currencyCode={channel.defaultCurrencyCode}/>;
}

export default async function Home() {
    const locale = await getRouteLocale();
    const t = await getTranslations({locale, namespace: 'Home'});

    return (
        <div className="min-h-screen">
            <script type="application/ld+json" dangerouslySetInnerHTML={{
                __html: JSON.stringify(homepageSchema(locale, t('description'))).replace(/</g, '\\u003c'),
            }}/>
            <HeroSection/>
            <Suspense>
                <FeaturedProducts/>
            </Suspense>
            <Suspense>
                <RecentlyViewedSection/>
            </Suspense>

            {/* Starter claims of fast delivery and best prices are not verified.
                Do not show them until actual Egypt merchant terms exist. */}
            {process.env.NEXT_PUBLIC_SHOW_STORE_POLICIES === 'true' && (
                <>
                <section className="py-16 md:py-24 bg-muted/30">
                    <div className="container mx-auto px-4">
                        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-center mb-12">
                            {t('whyShopWithUs')}
                        </h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {featureKeys.map((feature) => (
                                <div
                                    key={feature.key}
                                    className="group relative text-center space-y-4 rounded-xl border border-transparent bg-card p-8 transition-all duration-300 hover:border-border hover:shadow-lg hover:-translate-y-1"
                                >
                                    <div className="w-14 h-14 mx-auto bg-primary/10 rounded-full flex items-center justify-center transition-colors duration-300 group-hover:bg-primary/20">
                                        <feature.icon className="size-6 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold">{t(`features.${feature.key}.title`)}</h3>
                                    <p className="text-muted-foreground leading-relaxed">{t(`features.${feature.key}.description`)}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
                </>
            )}
        </div>
    );
}
