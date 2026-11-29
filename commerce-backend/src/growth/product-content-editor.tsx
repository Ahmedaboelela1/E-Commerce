import {api, useLingui, usePermissions} from '@vendure/dashboard';
import {useEffect, useState} from 'react';
import {ManualUpload} from './dashboard/manual-upload';
import {css, Feedback, useWork} from './dashboard/shared';

type Resource = {kind: string; title: string; url: string; assetId?: string};
type Question = {question: string; answer: string};
type Content = {
    specs: Record<'ageRange' | 'programming' | 'boxContents' | 'competitions', string>;
    resources: Resource[];
    faqs: Question[];
};
type SavedContent = {content: Content; version: number};
const resourceKinds = ['manual', 'video', 'code', 'link'];

export function ProductContentEditor({productId, name, onBusyChange}: {
    productId: string;
    name: string;
    onBusyChange: (pending: boolean) => void;
}) {
    const {_: t} = useLingui();
    const {hasPermissions} = usePermissions();
    const canEdit = hasPermissions(['UpdateCatalog']) || hasPermissions(['ManageStore']);
    const work = useWork();
    const [language, setLanguage] = useState('en');
    const [saved, setSaved] = useState<SavedContent | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [uploading, setUploading] = useState<number | null>(null);
    const [manualError, setManualError] = useState<{index: number; message: string} | null>(null);
    const busy = work.busy || uploading !== null;
    const content = saved?.content;

    useEffect(() => {
        let active = true;
        void api.query<{shopCatalogContent: SavedContent}>(
            'query($id:ID!,$language:String){shopCatalogContent(productId:$id,languageCode:$language)}',
            {id: productId, language},
        ).then(({shopCatalogContent}) => {
            if (active) setSaved(shopCatalogContent);
        }).catch((error) => {
            if (active) setLoadError(error instanceof Error ? error.message : t('shop.Request failed'));
        }).finally(() => {
            if (active) setLoading(false);
        });
        return () => { active = false; };
    }, [productId, language]);

    const updateContent = (update: (content: Content) => Content) => {
        setSaved(current => current && {...current, content: update(current.content)});
    };
    const updateResource = (index: number, update: (resource: Resource) => Resource) => {
        updateContent(current => ({
            ...current,
            resources: current.resources.map((resource, i) => i === index ? update(resource) : resource),
        }));
    };
    const updateQuestion = (index: number, update: Partial<Question>) => {
        updateContent(current => ({
            ...current,
            faqs: current.faqs.map((question, i) => i === index ? {...question, ...update} : question),
        }));
    };
    const save = async () => {
        if (!saved || !canEdit || busy) return;
        onBusyChange(true);
        try {
            await work.run(async () => {
                const result = await api.query<{saveShopProductContent: {version: number}}>(
                    'mutation($id:ID!,$language:String!,$input:JSON!,$version:Int!){saveShopProductContent(productId:$id,languageCode:$language,input:$input,version:$version)}',
                    {id: productId, language, input: saved.content, version: saved.version},
                );
                setSaved({...saved, version: result.saveShopProductContent.version});
                work.setMessage(t('shop.Product content saved'));
            });
        } finally {
            onBusyChange(false);
        }
    };
    const uploadManual = async (index: number, file: File) => {
        if (!canEdit || busy) return;
        setManualError(null);
        work.setMessage('');
        if (file.size > 10 * 1024 * 1024) {
            setManualError({index, message: t('shop.PDF size limit')});
            return;
        }
        setUploading(index);
        onBusyChange(true);
        try {
            const result = await api.uploadWithProgress<{
                uploadShopProductManual: {assetId: string; url: string};
            }>(
                'mutation($productId:ID!,$file:Upload!){uploadShopProductManual(productId:$productId,file:$file)}',
                {productId, file},
                {timeoutMs: 60_000},
            );
            if (!result.success) {
                const message = result.code === 'FILE_TOO_LARGE'
                    ? t('shop.PDF server size limit')
                    : result.code === 'TIMEOUT'
                      ? t('shop.PDF upload timed out')
                      : t('shop.PDF upload failed');
                setManualError({index, message});
                return;
            }
            const {assetId, url} = result.data.uploadShopProductManual;
            updateResource(index, resource => ({
                ...resource,
                title: resource.title || file.name.replace(/\.pdf$/i, '').slice(0, 160),
                assetId,
                url,
            }));
        } catch {
            setManualError({index, message: t('shop.PDF upload failed')});
        } finally {
            setUploading(null);
            onBusyChange(false);
        }
    };
    const specificationLabels: Record<keyof Content['specs'], string> = {
        ageRange: t('shop.Age range'),
        programming: t('shop.Programming'),
        boxContents: t('shop.In the box'),
        competitions: t('shop.Suitable competitions'),
    };

    return (
        <form className="sg sg-embedded" onSubmit={event => {
            event.preventDefault();
            void save();
        }}>
            <style>{css}</style>
            <h2>{name} {t('shop.— comparison & help')}</h2>
            <label>
                {t('shop.Language')}
                <select value={language} disabled={busy} onChange={event => {
                    setSaved(null);
                    setLoading(true);
                    setLoadError('');
                    setManualError(null);
                    work.setMessage('');
                    setLanguage(event.target.value);
                }}>
                    <option value="en">{t('shop.English')}</option>
                    <option value="ar">{t('shop.Arabic')}</option>
                </select>
            </label>
            {loading && <p role="status">{t('shop.Loading product content')}</p>}
            {loadError && <p className="error" role="alert">{loadError}</p>}
            {content && (
                <fieldset disabled={!canEdit || busy} className="min-w-0">
                    <p className="muted">
                        {t('shop.Only enter manufacturer-confirmed information. Empty fields appear as not provided.')}
                    </p>
                    <div className="grid">
                        {(Object.keys(specificationLabels) as Array<keyof Content['specs']>).map(key => (
                            <label key={key}>
                                {specificationLabels[key]}
                                <textarea rows={3} value={content.specs[key]} onChange={event => {
                                    const value = event.target.value;
                                    updateContent(current => ({...current, specs: {...current.specs, [key]: value}}));
                                }} />
                            </label>
                        ))}
                    </div>
                    <h3>{t('shop.Help resources')}</h3>
                    {content.resources.map((resource, i) => (
                        <div className="box" key={i}>
                            <div className="grid">
                                <label>
                                    {t('shop.Type')}
                                    <select value={resource.kind} onChange={event => {
                                        const kind = event.target.value;
                                        if (manualError?.index === i) setManualError(null);
                                        updateResource(i, current => ({
                                            ...current, kind, url: current.assetId ? '' : current.url, assetId: undefined,
                                        }));
                                    }}>
                                        {resourceKinds.map(kind => <option key={kind} value={kind}>{t(`shop.resource.${kind}`)}</option>)}
                                    </select>
                                </label>
                                <label>
                                    {t('shop.Title')}
                                    <input value={resource.title} maxLength={160} required onChange={event => {
                                        const title = event.target.value;
                                        updateResource(i, current => ({...current, title}));
                                    }} />
                                </label>
                                <label>
                                    {t('shop.HTTPS link')}
                                    <input type="url" value={resource.url} required onChange={event => {
                                        const url = event.target.value;
                                        updateResource(i, current => ({...current, url, assetId: undefined}));
                                    }} />
                                </label>
                            </div>
                            {resource.kind === 'manual' && (
                                <ManualUpload
                                    attached={resource.assetId != null}
                                    uploading={uploading === i}
                                    error={manualError?.index === i ? manualError.message : undefined}
                                    onFile={file => void uploadManual(i, file)}
                                />
                            )}
                            <button type="button" onClick={() => {
                                updateContent(current => ({...current, resources: current.resources.filter((_, index) => index !== i)}));
                                setManualError(null);
                            }}>
                                {t('shop.Remove')}
                            </button>
                        </div>
                    ))}
                    <button type="button" disabled={content.resources.length >= 20} onClick={() => {
                        updateContent(current => ({
                            ...current, resources: [...current.resources, {kind: 'manual', title: '', url: ''}],
                        }));
                    }}>
                        {t('shop.Add resource')}
                    </button>
                    <h3>{t('shop.Frequently asked questions')}</h3>
                    {content.faqs.map((question, i) => (
                        <div className="box" key={i}>
                            <label>
                                {t('shop.Question')}
                                <input required maxLength={300} value={question.question}
                                    onChange={event => updateQuestion(i, {question: event.target.value})} />
                            </label>
                            <label>
                                {t('shop.Answer')}
                                <textarea required rows={3} maxLength={3000} value={question.answer}
                                    onChange={event => updateQuestion(i, {answer: event.target.value})} />
                            </label>
                            <button type="button" onClick={() => {
                                updateContent(current => ({...current, faqs: current.faqs.filter((_, index) => index !== i)}));
                            }}>
                                {t('shop.Remove')}
                            </button>
                        </div>
                    ))}
                    <div className="actions">
                        <button type="button" disabled={content.faqs.length >= 30} onClick={() => {
                            updateContent(current => ({...current, faqs: [...current.faqs, {question: '', answer: ''}]}));
                        }}>
                            {t('shop.Add question')}
                        </button>
                        <button type="submit" className="primary">{t('shop.Save product content')}</button>
                    </div>
                </fieldset>
            )}
            <Feedback work={work} />
        </form>
    );
}
