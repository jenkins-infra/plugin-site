import React from 'react';
import {act, fireEvent, render, screen} from '@testing-library/react';
import {expect, it, jest} from '@jest/globals';
import copy from 'copy-to-clipboard';

import ClipboardButton from './ClipboardButton';

jest.mock('copy-to-clipboard', () => jest.fn());

const clickCopy = () => fireEvent.click(screen.getByRole('button', {name: 'Copy to clipboard'}));

it('confirms a copy only after the clipboard reports success', async () => {
    let finish;
    copy.mockReturnValueOnce(new Promise(resolve => {
        finish = resolve;
    }));
    render(<ClipboardButton content="jenkins-plugin-cli --plugins git:latest"/>);
    clickCopy();
    expect(copy).toHaveBeenCalledWith('jenkins-plugin-cli --plugins git:latest');
    expect(screen.queryByText('Copied to clipboard')).not.toBeInTheDocument();
    await act(async () => finish(true));
    expect(screen.getByText('Copied to clipboard')).toBeInTheDocument();
});

it('clears a previous confirmation when the next copy fails', async () => {
    copy.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    render(<ClipboardButton content="git"/>);
    await act(async () => { clickCopy(); });
    expect(screen.getByText('Copied to clipboard')).toBeInTheDocument();
    await act(async () => { clickCopy(); });
    expect(screen.queryByText('Copied to clipboard')).not.toBeInTheDocument();
});

it('ignores an earlier success that arrives after a failed retry', async () => {
    let finish;
    copy.mockReturnValueOnce(new Promise(resolve => {
        finish = resolve;
    })).mockResolvedValueOnce(false);
    render(<ClipboardButton content="git"/>);
    clickCopy();
    await act(async () => { clickCopy(); });
    await act(async () => finish(true));
    expect(screen.queryByText('Copied to clipboard')).not.toBeInTheDocument();
});

it('does not confirm a rejected copy', async () => {
    copy.mockRejectedValueOnce(new Error('Clipboard unavailable'));
    render(<ClipboardButton content="git"/>);
    await act(async () => { clickCopy(); });
    expect(screen.queryByText('Copied to clipboard')).not.toBeInTheDocument();
});
