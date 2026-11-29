import { useLingui } from '@vendure/dashboard';
import { Check, ImagePlus, LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';

export function ProductImageUpload({
    disabled,
    onUpload,
}: {
    disabled: boolean;
    onUpload: (file: File) => Promise<void>;
}) {
    const { _: t } = useLingui();
    const input = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<'idle' | 'uploading' | 'added'>('idle');
    const [error, setError] = useState('');
    const Icon = status === 'uploading' ? LoaderCircle : status === 'added' ? Check : ImagePlus;

    return (
        <div className="sv-image-upload">
            <button
                type="button"
                className="sv-image-upload-button"
                data-status={status}
                disabled={disabled || status === 'uploading'}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => input.current?.click()}
            >
                <Icon size={17} aria-hidden="true" />
                {t('shop.Add image')}
            </button>
            <input
                ref={input}
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={async (event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    if (!file) return;

                    setStatus('uploading');
                    setError('');
                    try {
                        if (file.size > 5 * 1024 * 1024) throw new Error(t('shop.Image size limit'));
                        await onUpload(file);
                        setStatus('added');
                    } catch (cause) {
                        setStatus('idle');
                        setError(cause instanceof Error ? cause.message : t('shop.Upload failed'));
                    }
                }}
            />
            <span className="sv-image-upload-status" role="status">
                {status === 'uploading' && t('shop.Uploading image')}
                {status === 'added' && t('shop.Image added')}
            </span>
            {error && <span className="sv-image-upload-error" role="alert">{error}</span>}
        </div>
    );
}
