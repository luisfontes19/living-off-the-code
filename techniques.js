const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function parseTechnique(content, filename) {
    const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (!match) {
        throw new Error(`${filename}: missing or incomplete YAML front matter`);
    }

    let metadata;
    try {
        metadata = yaml.load(match[1]);
    } catch (error) {
        throw new Error(`${filename}: invalid YAML front matter: ${error.message}`);
    }
    if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) {
        throw new Error(`${filename}: front matter must be a mapping`);
    }
    if (Object.hasOwn(metadata, 'exploitation')) {
        throw new Error(`${filename}: exploitation belongs in the Markdown body`);
    }

    const body = content.slice(match[0].length).replace(/^\r?\n/, '');
    return {
        ...metadata,
        exploitation: body,
        _slug: metadata._slug || path.basename(filename, path.extname(filename)),
        _sheet: path.basename(filename)
    };
}

function loadAllTechniques(dir) {
    const techniques = [];

    function scanDir(currentDir) {
        for (const entry of fs.readdirSync(currentDir)) {
            const fullPath = path.join(currentDir, entry);
            if (fs.statSync(fullPath).isDirectory()) {
                scanDir(fullPath);
            } else if (entry.endsWith('.md')) {
                techniques.push(parseTechnique(fs.readFileSync(fullPath, 'utf8'), fullPath));
            }
        }
    }

    scanDir(dir);
    return techniques;
}

module.exports = { parseTechnique, loadAllTechniques };
