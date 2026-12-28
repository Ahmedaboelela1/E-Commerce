import type {Metadata} from 'next';
import {buildCanonicalUrl} from '@/config/metadata';
import {getRouteLocale} from '@/platform/i18n/server';
import {NavigationLink} from '@/site/navigation/navigation-link';
import {policies, slugs, type Policy} from '@/config/policies';
import en from './en.json';
import ar from './ar.json';

async function content(slug: Policy) {
    const language = await getRouteLocale() === 'ar' ? 'ar' : 'en';
    return {language, ...{en, ar}[language][slug]} as const;
}

async function policyMetadata(slug: Policy): Promise<Metadata> {
    const {language, title, description} = await content(slug);
    const languages = {en: buildCanonicalUrl('/en/' + slug), ar: buildCanonicalUrl('/ar/' + slug)};
    const url = languages[language];
    return {
        title, description,
        alternates: {canonical: url, languages},
        openGraph: {title, description, url, type: 'website', locale: language === 'ar' ? 'ar_EG' : 'en_EG'},
    };
}

const linkStyle = 'text-primary underline underline-offset-4 hover:no-underline';
function Contact({arabic}: {arabic: boolean}) {
    return (
        <address className="flex flex-wrap gap-x-6 gap-y-2 not-italic">
            <a dir="ltr" className={linkStyle} href="tel:+201044002634">{arabic ? '01044002634' : '+20 104 400 2634'}</a>
            <a dir="ltr" className={linkStyle + ' break-all'} href="mailto:info@skillverse-global.com">info@skillverse-global.com</a>
        </address>
    );
}

async function PolicyPage({slug}: {slug: Policy}) {
    const {language, title, description, sections} = await content(slug);
    const arabic = language === 'ar';
    const terms = slug === 'terms-conditions';
    const heading = 'text-xl font-semibold text-foreground';
    return (
        <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 md:py-16">
            <article className="space-y-8 leading-8 text-muted-foreground">
                <header className="space-y-3 border-b pb-6">
                    <h1 className="text-3xl font-bold leading-snug text-foreground md:text-4xl">{title}</h1>
                    <p>{description}</p>
                </header>
                {terms && (
                    <section id="company" className="space-y-2 rounded-xl border bg-muted/40 p-5">
                        <h2 className={heading}>{arabic ? 'بيانات الشركة' : 'Company Information'}</h2>
                        <p><bdi>SkillVerse Global Tech</bdi> · {arabic ? 'مصر' : 'Egypt'}</p>
                        <p>{arabic ? 'رقم السجل التجاري' : 'Commercial Registration No.'} <bdi>36194</bdi></p>
                        <p>{arabic ? 'رقم التسجيل الضريبي' : 'Tax Registration No.'} <bdi>783-876-858</bdi></p>
                        <a href="https://shop.skillverse-global.com" className={linkStyle}>shop.skillverse-global.com</a>
                        <h3 className="font-semibold">{arabic ? 'خدمة العملاء' : 'Customer Service'}</h3>
                        <Contact arabic={arabic}/>
                    </section>
                )}
                {sections.map(([label, ...paragraphs]) => (
                    <section key={label} className="space-y-3">
                        <h2 className={heading}>{label}</h2>
                        {paragraphs.map(text => <p key={text}>{text}</p>)}
                    </section>
                ))}
                {!terms && (
                    <section className="space-y-3 rounded-xl border bg-muted/40 p-5">
                        <h2 className={heading}>{arabic ? 'خدمة العملاء' : 'Customer Service'}</h2>
                        <Contact arabic={arabic}/>
                    </section>
                )}
                <nav aria-label={arabic ? 'سياسات المتجر' : 'Store Policies'} className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-6">
                    {slugs.filter(item => item !== slug).map(item => (
                        <NavigationLink key={item} href={'/' + item} className={linkStyle}>{policies[item][language]}</NavigationLink>
                    ))}
                </nav>
            </article>
        </main>
    );
}

export const Returns = () => <PolicyPage slug="return-refund-policy"/>;
export const ReturnsMetadata = () => policyMetadata('return-refund-policy');
export const Shipping = () => <PolicyPage slug="shipping-delivery-policy"/>;
export const ShippingMetadata = () => policyMetadata('shipping-delivery-policy');
export const Payment = () => <PolicyPage slug="payment-policy"/>;
export const PaymentMetadata = () => policyMetadata('payment-policy');
export const Terms = () => <PolicyPage slug="terms-conditions"/>;
export const TermsMetadata = () => policyMetadata('terms-conditions');
export const Privacy = () => <PolicyPage slug="privacy-policy"/>;
export const PrivacyMetadata = () => policyMetadata('privacy-policy');
