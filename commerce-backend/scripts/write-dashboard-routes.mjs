import {readFile, writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {dirname, resolve} from 'node:path';

const require = createRequire(import.meta.url);
const dashboardEntry = require.resolve('@vendure/dashboard');
const routeTree = await readFile(resolve(dirname(dashboardEntry), '../app/routeTree.gen.ts'), 'utf8');
const fullPaths = routeTree.match(/interface FileRoutesByFullPath \{\n([\s\S]*?)\n\}/)?.[1];
const routes = [...(fullPaths ?? '').matchAll(/^\s*'([^']+)':/gm)].map(([, route]) => route);
if (!routes.includes('/') || !routes.includes('/login')) {
    throw new Error('Could not read the installed Vendure dashboard routes.');
}

const extensions = ['growth', 'marketplace', 'operations'];
for (const extension of extensions) {
    const source = await readFile(new URL(`../src/${extension}/dashboard/index.tsx`, import.meta.url), 'utf8');
    const paths = [...source.matchAll(/^\s*path: ['"](\/[^'"]+)['"],/gm)].map(([, route]) => route);
    if (!paths.length) throw new Error(`No dashboard routes found for the ${extension} extension.`);
    routes.push(...paths);
}

await writeFile(new URL('../dist/dashboard-routes.json', import.meta.url), JSON.stringify(routes));
