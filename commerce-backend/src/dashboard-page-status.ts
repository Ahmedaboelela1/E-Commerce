import type {NextFunction, Request, Response} from 'express';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {dirname, resolve, sep} from 'node:path';

export function dashboardPageStatus(directory: string) {
    const appDir = resolve(directory);
    let routes: string[][] | undefined;

    return (request: Request, response: Response, next: NextFunction) => {
        const prefix = /^\/dashboard(?=\/|$)/i.exec(request.path);
        if (!prefix || !['GET', 'HEAD'].includes(request.method)) return next();

        let path: string;
        try {
            path = decodeURIComponent(request.path.slice(prefix[0].length)).replace(/\/$/, '');
        } catch {
            return response.status(404).type('text').send('Page not found.');
        }
        if (!path || path === '/__status') return next();
        if (path.includes('\0')) return response.status(404).type('text').send('Page not found.');

        const file = resolve(appDir, `.${path}`);
        if (file.startsWith(appDir + sep) && statSync(file, {throwIfNoEntry: false})?.isFile()) return next();

        // The full dashboard build emits the routes alongside its asset directory.
        if (!routes) {
            const manifest = resolve(dirname(appDir), 'dashboard-routes.json');
            if (!existsSync(manifest)) return next();
            routes = (JSON.parse(readFileSync(manifest, 'utf8')) as string[]).map(route => route.split('/'));
        }
        const segments = path.split('/');
        const isPage = routes.some(parts => parts.length === segments.length && parts.every((part, index) =>
            part.startsWith('$') ? segments[index].length > 0 : part === segments[index].toLowerCase(),
        ));
        if (isPage) return next();
        return response.status(404).type('text').send('Page not found.');
    };
}
