import {useLingui} from '@vendure/dashboard';
import {FileUp, LoaderCircle} from 'lucide-react';
import './manual-upload.css';

export function ManualUpload({attached, uploading, error, onFile}: {
    attached: boolean;
    uploading: boolean;
    error?: string;
    onFile: (file: File) => void;
}) {
    const {_: t} = useLingui();
    const Icon = uploading ? LoaderCircle : FileUp;

    return (
        <div className="actions">
            <label className="sg-manual-file-picker">
                <Icon size={16} aria-hidden="true" />
                <span>{uploading ? t('shop.Uploading PDF') : t('shop.Upload PDF')}</span>
                <input
                    type="file"
                    aria-label={t('shop.Upload PDF')}
                    title={t('shop.PDF size limit')}
                    accept="application/pdf,.pdf"
                    onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = '';
                        if (file) onFile(file);
                    }}
                />
            </label>
            {attached && <span role="status" className="muted">{t('shop.PDF attached')}</span>}
            {error && <span role="alert" className="error">{error}</span>}
        </div>
    );
}
