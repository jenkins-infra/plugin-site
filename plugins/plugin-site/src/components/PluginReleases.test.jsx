import React from 'react';
import axios from 'axios';

import {render, waitFor} from '@testing-library/react';

import PluginReleases from './PluginReleases';

import {describe, expect, it, jest} from '@jest/globals';

jest.mock('axios');

const createVersion = (version, requiredCore) => ({
    id: `gitlab-api_${version}`,
    name: 'gitlab-api',
    releaseTimestamp: '2026-11-07T10:47:00.00Z',
    requiredCore,
    sha1: 'sha1',
    sha256: 'sha256',
    url: `https://updates.jenkins.io/download/plugins/gitlab-api/${version}/gitlab-api.hpi`,
    version,
});

describe('pluginReleases', () => {
    it('shows the minimum Jenkins version of each release', async () => {
        axios.mockResolvedValue({data: {releases: []}});

        const {container} = render(<PluginReleases pluginId="gitlab-api" versions={[
            createVersion('6.3.0-133.v302f2e9feb_85', '2.555.3'),
            createVersion('6.3.0-132.v01d298f01b_6a_', '2.568.3'),
        ]} />);
        await waitFor(() => expect(axios).toHaveBeenCalledTimes(1));

        const [newer, older] = container.querySelectorAll('.item.card');
        expect(newer).toHaveTextContent('6.3.0-133.v302f2e9feb_85');
        expect(newer).toHaveTextContent('Requires Jenkins 2.555.3');
        expect(older).toHaveTextContent('6.3.0-132.v01d298f01b_6a_');
        expect(older).toHaveTextContent('Requires Jenkins 2.568.3');
    });
});
