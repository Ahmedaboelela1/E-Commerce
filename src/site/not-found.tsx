import { getRouteLocale } from '@/platform/i18n/server';
import { Button } from '@/components/ui/button';
import { SearchX, Home, ShoppingBag } from 'lucide-react';
import { Link } from '@/platform/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import type {Locale} from 'next-intl';
import {getTopCollections} from '@/features/collections/data';
import {connection} from 'next/server';
import {Suspense} from 'react';

async function PopularCollections({locale}: {locale: Locale}) {
    await connection();
    const collections = await getTopCollections(locale).catch(() => []);
    if (!collections.length) return null;

    const t = await getTranslations({locale, namespace: 'NotFound'});
    return (
        <div className="pt-4 border-t">
            <p className="text-sm font-medium text-muted-foreground mb-3">{t('popularCollections')}</p>
            <div className="flex flex-wrap gap-2 justify-center">
                {collections.slice(0, 6).map((collection) => (
                    <Button
                        key={collection.id}
                        render={<Link href={`/collection/${collection.slug}`} />}
                        nativeButton={false}
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                    >
                        {collection.name}
                    </Button>
                ))}
            </div>
        </div>
    );
}

export default async function NotFound() {
    const locale = await getRouteLocale();
    const t = await getTranslations({locale, namespace: 'NotFound'});

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
            <div className="text-center space-y-8 max-w-lg">
                <div className="flex justify-center">
                    <div className="rounded-full bg-muted p-6">
                        <SearchX className="h-16 w-16 text-muted-foreground" />
                    </div>
                </div>

                <div className="space-y-3">
                    <h1 className="text-7xl font-bold text-primary">404</h1>
                    <h2 className="text-2xl font-semibold">{t('title')}</h2>
                    <p className="text-muted-foreground max-w-sm mx-auto">
                        {t('message')}
                    </p>
                </div>

                <div className="flex gap-3 justify-center">
                    <Button nativeButton={false} render={<Link href="/" />} size="lg">
                        <Home className="me-2 h-4 w-4" />
                        {t('goHome')}
                    </Button>
                    <Button nativeButton={false} render={<Link href="/search" />} variant="outline" size="lg">
                        <ShoppingBag className="me-2 h-4 w-4" />
                        {t('browseProducts')}
                    </Button>
                </div>

                <Suspense>
                    <PopularCollections locale={locale}/>
                </Suspense>
            </div>
        </div>
    );
}
