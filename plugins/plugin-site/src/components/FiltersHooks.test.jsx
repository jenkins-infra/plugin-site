import {expect, it, jest} from '@jest/globals';
import {act, renderHook} from '@testing-library/react';
import {navigate} from 'gatsby';
import useFilterHooks from './FiltersHooks';

jest.mock('gatsby', () => ({navigate: jest.fn()}));

it('clears categories and labels in one navigation while keeping the query and view', () => {
    const {result} = renderHook(useFilterHooks);
    act(() => result.current.setData({
        categories: ['languagesPlatforms'],
        labels: ['agent'],
        query: 'git',
        view: 'List',
        page: 2
    }));

    act(() => result.current.clearCriteria());

    expect(navigate).toHaveBeenCalledTimes(1);
    const url = new URL(navigate.mock.calls[0][0], 'https://plugins.jenkins.io');
    expect(Object.fromEntries(url.searchParams)).toEqual({
        categories: '', labels: '', query: 'git', view: 'List', page: '1'
    });
    expect(result.current).toMatchObject({categories: [], labels: [], page: 1});
});
