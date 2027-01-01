import {rehype} from 'rehype';
import {toHtml} from 'hast-util-to-html';

import pluginFunc from '../index.mjs';

import {describe, expect, it} from '@jest/globals';

describe('handler', () => {
    const rehypeParser = new rehype().data('settings', {
        fragment: true,
        space: 'html',
        emitParseErrors: false,
        verbose: false,
    }); // Load language extension if defined

    it('should rewrite relative urls', async () => {
        const htmlAst = await rehypeParser.parse('<img src="foo/bar.jpg" />');
        const htmlNode = {
            context: {
                url: 'http://example.com/subdir/readme.md'
            }
        };
        const updatedHtmlAst = pluginFunc({htmlAst, htmlNode});

        expect(toHtml(updatedHtmlAst)).toBe('<img src="http://example.com/subdir/foo/bar.jpg">');
    });

    it.each([
        '<img alt="placeholder">',
        '<img src="">',
        '<img src="  ">',
        '<img srcset="a.png 1x, b.png 2x">',
        '<img src="https://[invalid">',
    ])('leaves %s alone and still resolves the next image', (image) => {
        const htmlAst = rehypeParser.parse(`${image}<img src="good.png">`);
        const htmlNode = {context: {url: 'https://example.com/docs/README.md'}};

        const result = pluginFunc({htmlAst, htmlNode});

        expect(toHtml(result)).toBe(`${image}<img src="https://example.com/docs/good.png">`);
    });

    it('should not touch absolute urls urls', async () => {
        const htmlAst = await rehypeParser.parse('<img src="https://google.com/subdir/foo/bar.jpg" />');
        const htmlNode = {
            context: {
                url: 'http://example.com/subdir/readme.md'
            }
        };
        const updatedHtmlAst = pluginFunc({htmlAst, htmlNode});

        expect(toHtml(updatedHtmlAst)).toBe('<img src="https://google.com/subdir/foo/bar.jpg">');
    });
});
