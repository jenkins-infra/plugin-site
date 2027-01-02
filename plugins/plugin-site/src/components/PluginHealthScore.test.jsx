import React from 'react';
import {render} from '@testing-library/react';
import {expect, it} from '@jest/globals';

import PluginHealthScore from './PluginHealthScore';

it('shows higher-weight reasons first without reordering the input', () => {
    const component = (reason, weight) => ({value: 50, weight, reasons: [reason], resolutions: []});
    const components = [component('Lower', 0.2), component('Higher', 0.8), component('Tied', 0.8)];
    const details = [
        {name: 'maintenance', components, value: 50, weight: 1},
        {name: 'adoption', components: [], value: 100, weight: 1},
    ];
    const healthScore = {value: 75, date: '2024-03-23T20:28:21Z', details};
    const {container} = render(<PluginHealthScore healthScore={healthScore}/>);
    const text = selector => Array.from(container.querySelectorAll(selector), node => node.textContent);

    expect(text('.pluginHealth--score-component--reasons')).toEqual(['Higher', 'Tied', 'Lower']);
    expect(text('.pluginHealth--score-section--header-title')).toEqual(['Adoption', 'Maintenance']);
    expect(components.map(c => c.weight)).toEqual([0.2, 0.8, 0.8]);
    expect(details.map(d => d.name)).toEqual(['maintenance', 'adoption']);
});
