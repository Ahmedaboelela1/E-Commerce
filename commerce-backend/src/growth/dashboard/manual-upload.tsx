import {useLingui} from '@vendure/dashboard';
import {FileUp, LoaderCircle} from 'lucide-react';
import {useRef} from 'react';

export function ManualUpload({attached, uploading, error, onFile}: {
    attached: boolean;
    uploading: boolean;
    error?: string;
    onFile: (file: File) => void;
}) {
    const {_: t} = useLingui();
    const input = useRef<HTMLInputElement>(null);
    const Icon = uploading ? LoaderCircle : FileUp;

    return (
        <div className="actions">
            <button
                type="button"
                className="primary"
                title={t('shop.PDF size limit')}
                onClick={() => input.current?.click()}
            >
                <Icon size={16} aria-hidden="true" />
                {uploading ? t('shop.Uploading PDF') : t('shop.Upload PDF')}
            </button>
            <input
                ref={input}
                hidden
                type="file"
                accept="application/pdf,.pdf"
                onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    if (file) onFile(file);
                }}
            />
            {attached && <span role="status" className="muted">{t('shop.PDF attached')}</span>}
            {error && <span role="alert" className="error">{error}</span>}
        </div>
    );
}
