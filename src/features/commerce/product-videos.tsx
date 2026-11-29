import {useTranslations} from 'next-intl';
import {ArrowUpRight} from 'lucide-react';

export function ProductVideos({videoIds}: {videoIds: string[]}) {
    const t = useTranslations('Growth');
    const ids = videoIds.filter(id => /^[A-Za-z0-9_-]{11}$/.test(id));
    if (ids.length === 0) return null;

    return (
        <section aria-labelledby="product-videos-title" className="my-10 border-t pt-8">
            <h2 id="product-videos-title" className="mb-4 text-2xl font-semibold">
                {t('productVideos')}
            </h2>
            <div className="grid max-w-5xl gap-6 md:grid-cols-2">
                {ids.map((id, index) => (
                    <div className="space-y-2" key={id}>
                        <iframe
                            className="aspect-video w-full rounded-2xl border bg-muted"
                            src={`https://www.youtube-nocookie.com/embed/${id}`}
                            title={t('productVideoPlayer', {number: index + 1})}
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="encrypted-media; picture-in-picture"
                            allowFullScreen
                        />
                        <a
                            href={`https://www.youtube.com/watch?v=${id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                            {t('watchOnYouTube')}
                            <ArrowUpRight className="size-4" aria-hidden="true"/>
                        </a>
                    </div>
                ))}
            </div>
        </section>
    );
}
