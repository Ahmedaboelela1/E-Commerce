import {useLingui} from '@vendure/dashboard';
import {useState} from 'react';

export const css = `.sg{padding:24px;max-width:1400px;margin:auto}.sg.sg-embedded{padding:0;margin:0}.sg h1{font-size:28px;font-weight:700}.sg h2{font-size:20px;font-weight:650;margin:12px 0}.sg h3{font-size:16px;font-weight:650;margin:10px 0}.sg p{margin:8px 0;font-size:14px;line-height:1.7}.sg .muted{color:var(--muted-foreground,#64748b);font-size:13px}.sg .box{border:1px solid var(--border,#dce5ed);border-radius:14px;padding:20px;margin:16px 0;background:var(--card,#fff)}.sg .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.sg label{display:block;font-size:13px;font-weight:600;margin:12px 0}.sg input:not([type=checkbox]),.sg select,.sg textarea{display:block;width:100%;border:1px solid var(--border,#d1dce5);border-radius:9px;background:var(--background,#fff);padding:10px;margin-top:5px;color:inherit}.sg button,.sg a.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--border,#d1dce5);border-radius:10px;padding:10px 16px;font-size:14px;font-weight:600;background:var(--background,#fff);cursor:pointer;text-decoration:none}.sg button.primary{background:#087e55;color:white;border-color:#087e55}.sg button:disabled,.sg fieldset:disabled{opacity:.5;cursor:not-allowed}.sg .actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.sg .error{background:#fff0f1;color:#b91c1c;padding:14px;border-radius:10px}.sg .success{background:#eaf7ef;color:#087e55;padding:14px;border-radius:10px}.sg table{width:100%;border-collapse:collapse;font-size:14px}.sg th,.sg td{text-align:start;padding:12px;border-bottom:1px solid var(--border,#dce5ed);vertical-align:top}.sg .table{overflow:auto}.sg input[type=checkbox]{margin-inline-end:8px}.sg .prose{white-space:pre-wrap;overflow-wrap:anywhere}`;
export function useWork() {
    const { _: t } = useLingui();
    const [busy, setBusy] = useState(false),
        [error, setError] = useState(''),
        [message, setMessage] = useState('');
    const run = async (fn: () => Promise<void>) => {
        setBusy(true);
        setError('');
        setMessage('');
        try {
            await fn();
        } catch (e) {
            setError(e instanceof Error ? e.message : t('shop.Request failed'));
        } finally {
            setBusy(false);
        }
    };
    return {busy, error, message, setMessage, run};
}
export function Feedback({work}: {work: ReturnType<typeof useWork>}) {
    return (
        <>
            {work.error && (
                <p role="alert" className="error">
                    {work.error}
                </p>
            )}
            {work.message && (
                <p role="status" className="success">
                    {work.message}
                </p>
            )}
        </>
    );
}
