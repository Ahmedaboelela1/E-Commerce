import 'dotenv/config';
import {ShopGrowthPlugin} from './growth/growth.plugin';
import path from 'node:path';
import type {Request, Response, NextFunction} from 'express';
import {
    DefaultJobQueuePlugin, DefaultSchedulerPlugin, DefaultSearchPlugin,
    VendureConfig, LanguageCode, defaultShippingEligibilityChecker,
} from '@vendure/core';
import {AssetServerPlugin} from '@vendure/asset-server-plugin';
import {DashboardPlugin} from '@vendure/dashboard/plugin';
import {getAssetUploadDirectory} from './asset-upload-directory';
import {egyptCashOnDeliveryHandler} from './egypt-cash-on-delivery';
import {egyptBankTransferHandler} from './egypt-bank-transfer';
import {egyptGovernorateShippingChecker} from './egypt-governorate-shipping';
import {EmailPlugin} from '@vendure/email-plugin';
import {readShopEmailSettings} from './email-settings';
import {createShopEmailOptions} from './shop-email';
import {ShopOperationsPlugin} from './operations/operations.plugin';
import {MarketplacePlugin} from './marketplace/marketplace.plugin';
import {dashboardPageStatus} from './dashboard-page-status';

const IS_DEV = process.env.APP_ENV === 'dev';
const PORT = Number(process.env.PORT || 3000);
const corsOrigins = process.env.CORS_ORIGINS?.split(',').map(x => x.trim()).filter(Boolean) ?? [];
const emailSettings = readShopEmailSettings();
const dashboardDirectory = IS_DEV ? path.join(process.cwd(), 'dist/dashboard') : path.join(__dirname, 'dashboard');

export const config: VendureConfig = {
    defaultLanguageCode: LanguageCode.en,
    // Pilot only. Scheduled tasks normally run on a dedicated worker.
    schedulerOptions: {
        runTasksInWorkerOnly: process.env.RUN_JOBS_IN_SERVER !== 'true',
    },
    apiOptions: {
        port: PORT,
        adminApiPath: 'admin-api',
        shopApiPath: 'shop-api',
        trustProxy: IS_DEV ? false : 1,
        csrfPrevention: true,
        cors: {origin: IS_DEV ? true : corsOrigins, credentials: true},
        middleware: [{
            route: '/',
            handler: (_request: Request, response: Response, next: NextFunction) => {
                response.setHeader('Content-Security-Policy', "base-uri 'self'; object-src 'none'; frame-ancestors 'self'");
                response.setHeader('X-Frame-Options', 'SAMEORIGIN');
                response.setHeader('X-Content-Type-Options', 'nosniff');
                response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
                if (!IS_DEV) response.setHeader('Strict-Transport-Security', 'max-age=31536000');
                next();
            },
        }, ...(!IS_DEV ? [{route: '/', handler: dashboardPageStatus(dashboardDirectory)}] : [])],
    },
    authOptions: {
        tokenMethod: ['bearer', 'cookie'],
        requireVerification: true,
        superadminCredentials: {
            identifier: process.env.SUPERADMIN_USERNAME || '',
            password: process.env.SUPERADMIN_PASSWORD || '',
        },
        cookieOptions: {
            secret: process.env.COOKIE_SECRET || '',
            httpOnly: true,
            secure: !IS_DEV,
            sameSite: 'lax',
        },
    },
    dbConnectionOptions: {
        type: 'mysql',
        synchronize: false,
        logging: false,
        migrations: [path.join(__dirname, 'migrations/*.+(js|ts)')],
        host: process.env.DB_HOST || '127.0.0.1',
        port: Number(process.env.DB_PORT || 3306),
        username: process.env.DB_USERNAME || '',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'u169469823_store',
        ...(process.env.DB_SSL === 'true' ? {ssl: {rejectUnauthorized: true}} : {}),
    },
    paymentOptions: {
        // No dummy payment provider and no real gateway until local merchant verification.
        paymentMethodHandlers: [egyptCashOnDeliveryHandler, egyptBankTransferHandler],
    },
    shippingOptions: {shippingEligibilityCheckers: [defaultShippingEligibilityChecker, egyptGovernorateShippingChecker]},
    customFields: {
        Product: [
            {name: 'supplierUrl', type: 'string', public: true, nullable: true},
            {name: 'manufacturer', type: 'string', public: true, nullable: true},
        ],
        ProductVariant: [
            {name: 'supplierSku', type: 'string', public: true, nullable: true},
            {name: 'availableOnOrder', type: 'boolean', public: true, defaultValue: false},
            {name: 'supplierLeadDays', type: 'int', public: true, nullable: true},
        ],
    },
    plugins: [
        ShopOperationsPlugin,
        ShopGrowthPlugin,
        MarketplacePlugin,
        ...(emailSettings ? [EmailPlugin.init(createShopEmailOptions(emailSettings))] : []),
        DefaultSchedulerPlugin.init(),
        DefaultJobQueuePlugin.init({useDatabaseForBuffer: true}),
        DefaultSearchPlugin.init({bufferUpdates: false, indexStockStatus: true}),
        AssetServerPlugin.init({
            route: 'assets',
            assetUploadDir: getAssetUploadDirectory(),
            assetUrlPrefix: process.env.ASSET_URL_PREFIX || undefined,
        }),
        DashboardPlugin.init({
            route: 'dashboard',
            appDir: dashboardDirectory,
        }),
    ],
};
