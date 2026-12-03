const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseTechnique, loadAllTechniques } = require('../techniques');

test('parses metadata and preserves the Markdown body and slug', () => {
    const body = '## Example\n\n```yaml\nkey: value\n```\n\n---\n\nText\n';
    const result = parseTechnique(
        '---\nname: Example\nid: example\ntags:\n  - test\nreferences:\n  - url: https://example.com\n    description: Source\n---\n\n' + body,
        '/data/example.md'
    );
    assert.equal(result.exploitation, body);
    assert.equal(result._slug, 'example');
    assert.equal(result._sheet, 'example.md');
    assert.deepEqual(result.tags, ['test']);
    assert.deepEqual(result.references, [{ url: 'https://example.com', description: 'Source' }]);
});

test('accepts CRLF front matter and an explicit slug', () => {
    const result = parseTechnique('---\r\nname: Example\r\n_slug: custom\r\n---\r\n\r\nBody\r\n', 'example.md');
    assert.equal(result._slug, 'custom');
    assert.equal(result.exploitation, 'Body\r\n');
});

test('reports invalid front matter rather than silently dropping a sheet', () => {
    for (const content of ['Body only', '---\nname: test', '---\n[invalid\n---\nBody', '---\n- item\n---\nBody']) {
        assert.throws(() => parseTechnique(content, 'broken.md'), /broken\.md/);
    }
    assert.throws(() => parseTechnique('---\nexploitation: old format\n---\nBody', 'broken.md'), /Markdown body/);
});

test('loads Markdown recursively and ignores other files', (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loc-techniques-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    fs.mkdirSync(path.join(dir, 'nested'));
    fs.writeFileSync(path.join(dir, 'nested', 'example.md'), '---\nname: Example\n---\n\nBody\n');
    fs.writeFileSync(path.join(dir, 'ignored.yml'), 'name: ignored\n');
    const results = loadAllTechniques(dir);
    assert.equal(results.length, 1);
    assert.equal(results[0]._slug, 'example');
    assert.equal(results[0].exploitation, 'Body\n');
});
