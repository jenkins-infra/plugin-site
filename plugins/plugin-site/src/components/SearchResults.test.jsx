import React from 'react';

import {render, screen} from '@testing-library/react';

import SearchResults from './SearchResults';

import {describe, expect, it, jest} from '@jest/globals';

const plugins = [
    {
        name: 'git',
        title: 'Git plugin',
        stats: {currentInstallPercentage: 85.2},
        labels: ['scm'],
        excerpt: 'Integrates with <a href="https://git-scm.com/">git-scm.com</a>.',
        developers: [{id: 'markewaite', name: 'Mark Waite'}],
        buildDate: 'Feb 09, 2017',
        healthScore: {value: 100},
    },
    {
        name: 'workflow-aggregator',
        title: 'Pipeline',
        stats: {currentInstallPercentage: 70},
        labels: [],
        excerpt: 'A suite of plugins.',
        developers: [],
        buildDate: 'Feb 09, 2017',
    },
];

const results = {total: 2, pages: 1, page: 1, limit: 50, plugins};

describe('SearchResults', () => {
    it('exposes each result as a link to its plugin page', () => {
        render(<SearchResults results={results} setPage={jest.fn()} view="Tiles" />);

        expect(screen.getByRole('link', {name: 'Git'})).toHaveAttribute('href', '/git/');
        expect(screen.getByRole('link', {name: 'Pipeline'})).toHaveAttribute('href', '/workflow-aggregator/');
    });

    it('does not nest links inside links', () => {
        const {container} = render(<SearchResults results={results} setPage={jest.fn()} view="Tiles" />);

        expect(container.querySelectorAll('a').length).toBeGreaterThan(plugins.length);
        expect(container.querySelectorAll('a a')).toHaveLength(0);
    });
});
