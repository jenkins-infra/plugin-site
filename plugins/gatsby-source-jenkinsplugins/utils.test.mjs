/**
 * @jest-environment node
 */
import fs from 'fs';
import path, {dirname} from 'path';
import axios from 'axios';
import {
    fetchPluginData,
    fetchPluginHealthScore,
    fixGitHubUrl,
    markdownToHtml,
    sortVersions,
} from './utils.mjs';
import nock from 'nock';
import {jest, describe, beforeEach, it, expect, afterEach} from '@jest/globals';

import {fileURLToPath} from 'url';
import {createContentDigest} from 'gatsby-core-utils';

const __dirname = dirname(fileURLToPath(import.meta.url));
const readText = async (fileName) => {const buffer = await fs.promises.readFile(path.join(__dirname, '__mocks__', fileName)); return buffer.toString();};

describe('utils', () => {
    let _reporter;
    beforeEach(async () => {
        process.env.GET_CONTENT = true;
        nock.disableNetConnect();
        axios.defaults['axios-retry'] = {retryDelay: () => 0};

        _reporter = {
            panic: jest.fn(message => {throw message;}),
            warn: jest.fn(),
            error: jest.fn(),
            activityTimer: () => {
                return {
                    start: jest.fn(),
                    end: jest.fn(),
                };
            }
        };
    });
    afterEach(() => {
        delete axios.defaults['axios-retry'];
        nock.cleanAll();
    });
    it('fix GitHub URL: submodule gets expanded', () => {
        expect(fixGitHubUrl('https://github.com/jenkinsci/blueocean-plugin/blueocean-bitbucket-pipeline', 'master'))
            .toBe('https://github.com/jenkinsci/blueocean-plugin/tree/master/blueocean-bitbucket-pipeline');
    });
    it('fix GitHub URL: expanded stays expanded', () => {
        expect(fixGitHubUrl('https://github.com/jenkinsci/blueocean-plugin/tree/master/blueocean-bitbucket-pipeline', 'master'))
            .toBe('https://github.com/jenkinsci/blueocean-plugin/tree/master/blueocean-bitbucket-pipeline');
    });
    it('fix GitHub URL: no submodule, keep short', () => {
        expect(fixGitHubUrl('https://github.com/jenkinsci/junit-plugin', ''))
            .toBe('https://github.com/jenkinsci/junit-plugin');
    });
    it('falls back to the plugin API after the wiki README keeps returning 503', async () => {
        nock('https://updates.jenkins.io')
            .get('/update-center.actual.json')
            .reply(200, JSON.parse(await readText('update-center.actual.json')));
        nock('https://updates.jenkins.io')
            .get('/current/plugin-documentation-urls.json')
            .reply(200, '{"ios-device-connector":{"url":"https://wiki.jenkins-ci.org/display/JENKINS/iOS+Device+Connector+Plugin"}}');
        nock('https://www.jenkins.io')
            .get('/doc/pipeline/steps/contents.json')
            .reply(200, []);
        nock('https://www.jenkins.io')
            .get('/doc/developer/extensions/contents.json')
            .reply(200, []);
        nock('https://raw.githubusercontent.com:443')
            .get('/jenkinsci/bom/master/bom-weekly/pom.xml')
            .reply(200, '');
        nock('https://raw.githubusercontent.com:443')
            .get('/jenkinsci/jenkins/master/core/src/main/resources/jenkins/split-plugins.txt')
            .reply(200, await readText('split-plugins.txt'));
        nock('https://raw.githubusercontent.com:443')
            .get('/jenkinsci/jenkins/master/core/src/main/resources/jenkins/canonical-labels.txt')
            .reply(200, '');
        const readme = nock('https://raw.githubusercontent.com')
            .get('/jenkins-infra/plugins-wiki-docs/master/ios-device-connector/README.md')
            .times(6)
            .reply(503);
        const api = nock('https://plugins.jenkins.io')
            .get('/api/plugin/ios-device-connector')
            .reply(200, '{"wiki":{"content": "<p>This plugin lists up all the iOS devices connected to the master and all the Jenkins slaves, and provide operations to them.</p>"}}');

        const createNode = jest.fn().mockResolvedValue();
        const createNodeId = jest.fn(key => key);
        const firstReleases = {'ios-device-connector': new Date(0)};
        const labelToCategory = {'ios': 'languagesPlatforms', 'builder': 'buildManagement'};
        const stats = {
            'core': {'installations': [{total: 300000}, {total: 300000}]},
            'ios-device-connector': {
                'currentInstalls': 269, 'installations': [
                    {'timestamp': 1590984000000, 'total': 349},
                    {'timestamp': 1593576000000, 'total': 348},
                    {'timestamp': 1596254400000, 'total': 341},
                    {'timestamp': 1598932800000, 'total': 347},
                    {'timestamp': 1601524800000, 'total': 318},
                    {'timestamp': 1604203200000, 'total': 325},
                    {'timestamp': 1606798800000, 'total': 312},
                    {'timestamp': 1609477200000, 'total': 301},
                    {'timestamp': 1612155600000, 'total': 297},
                    {'timestamp': 1614574800000, 'total': 303},
                    {'timestamp': 1617249600000, 'total': 290},
                    {'timestamp': 1619841600000, 'total': 275},
                    {'timestamp': 1622520000000, 'total': 269}]
            }
        };
        await fetchPluginData({createNode, createNodeId, createContentDigest, reporter: _reporter, firstReleases, labelToCategory, stats});
        readme.done();
        api.done();
        expect(_reporter.panic).not.toHaveBeenCalled();
        expect(createNode.mock.calls.filter(call => call[0].name === 'ios-device-connector').map(args => args[0])).toMatchSnapshot();
    }, 15000);
    it('get plugin healthScore data', async () => {
        nock('https://reports.jenkins.io')
            .get('/plugin-health-scoring/scores.json')
            .reply(200, JSON.parse(await readText('plugin-health-score.json')));
        const createNode = jest.fn().mockResolvedValue();

        await fetchPluginHealthScore({createNode, reporter: _reporter});
        expect(createNode.mock.calls.filter(call => call[0].id === 'aws-java-sdk-sns').map(args => args[0])).toMatchSnapshot();
    });
    it ('should convert markdown to html', async () => {
        const translated = await markdownToHtml(await readText('plugin-doc.md'));
        expect(translated).toMatchSnapshot();
    });
    it ('should convert markdown with tables to html', async () => {
        const translated = await markdownToHtml(await readText('table.md'));
        expect(translated).toMatchSnapshot();
    });
    it ('version sorting should support ints', () => {
        expect(sortVersions(['4', '3.b', '3.a', '4.1a', '5.b', '5.a']).join()).toBe(['3.b', '3.a', '4', '4.1a', '5.b', '5.a'].join());
    });
});
