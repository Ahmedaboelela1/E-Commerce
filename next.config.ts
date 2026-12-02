import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/site/i18n/request.ts');
const isDevelopment = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
    cacheComponents: true,
    poweredByHeader: false,
    async headers() {
        return [{
            source: '/:path*',
            headers: [
                {key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'"},
                {key: 'X-Frame-Options', value: 'DENY'},
                {key: 'X-Content-Type-Options', value: 'nosniff'},
                {key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
                {key: 'Strict-Transport-Security', value: 'max-age=31536000'},
                {key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()'},
            ],
        }];
    },
    experimental: {serverActions: {bodySizeLimit: '8mb'}},
    images: {
        dangerouslyAllowLocalIP: isDevelopment,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'api.skillverse-global.com',
                pathname: '/assets/**',
            },
            {
                protocol: 'https',
                hostname: 'readonlydemo.vendure.io',
            },
            {
                protocol: 'https',
                hostname: 'demo.vendure.io'
            },
            ...(isDevelopment ? [{hostname: 'localhost'}] : []),
        ],
    }
};

export default withNextIntl(nextConfig);
