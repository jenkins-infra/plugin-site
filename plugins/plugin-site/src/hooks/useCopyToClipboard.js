import React from 'react';
import copy from 'copy-to-clipboard';

// from https://reedbarger.com/how-to-create-a-custom-usecopytoclipboard-react-hook/
export default function useCopyToClipboard(resetInterval = null) {
    const [isCopied, setCopied] = React.useState(false);

    const latestAttempt = React.useRef(0);
    const handleCopy = React.useCallback(async (text) => {
        const attempt = ++latestAttempt.current;
        setCopied(false);
        if (typeof text === 'string' || typeof text == 'number') {
            const success = await copy(text.toString()).catch(() => false);
            if (attempt === latestAttempt.current) {
                setCopied(success);
            }
        } else {
            // eslint-disable-next-line no-console
            console.error(`Cannot copy typeof ${typeof text} to clipboard, must be a string or number.`);
        }
    }, []);

    React.useEffect(() => {
        let timeout;
        if (isCopied && resetInterval) {
            timeout = setTimeout(() => setCopied(false), resetInterval);
        }
        return () => {
            clearTimeout(timeout);
        };
    }, [isCopied, resetInterval]);

    return [isCopied, handleCopy];
}
