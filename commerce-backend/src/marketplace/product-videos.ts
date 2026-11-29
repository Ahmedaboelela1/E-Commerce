export const MAX_PRODUCT_VIDEOS = 8;

export function getYouTubeVideoId(value: unknown): string | undefined {
    if (typeof value !== 'string' || value.length > 2048) return;
    let url: URL;
    try {
        url = new URL(value.trim());
    } catch {
        return;
    }
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return;

    let id: string | null | undefined;
    if (url.hostname === 'youtu.be') {
        id = /^\/([^/]+)\/?$/.exec(url.pathname)?.[1];
    } else if (['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)) {
        id = url.pathname === '/watch'
            ? url.searchParams.get('v')
            : /^\/(?:shorts|live|embed)\/([^/]+)\/?$/.exec(url.pathname)?.[1];
    }
    if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return id;
}
