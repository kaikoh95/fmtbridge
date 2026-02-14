import assert from 'node:assert';
import { execSync } from 'node:child_process';

console.log('Testing fmtbridge...\n');

// Test 1: Help output
const help = execSync('node cli.js --help', { encoding: 'utf8' });
assert(help.includes('fmtbridge') || help.includes('Format Bridge'), 'Help should show fmtbridge');
assert(help.includes('convert'), 'Help should mention convert');
console.log('✅ Test 1: Help output works');

// Test 2: JSON to YAML
const yaml = execSync('echo \'{"name":"test","value":123}\' | node cli.js convert --from json --to yaml', { encoding: 'utf8', shell: '/bin/zsh' });
assert(yaml.includes('name: test'), 'Should convert to YAML');
assert(yaml.includes('value: 123'), 'Should preserve values');
console.log('✅ Test 2: JSON → YAML works');

// Test 3: JSON to TOML
const toml = execSync('echo \'{"name":"test"}\' | node cli.js convert --from json --to toml', { encoding: 'utf8', shell: '/bin/zsh' });
assert(toml.includes('name') && toml.includes('test'), 'Should convert to TOML');
console.log('✅ Test 3: JSON → TOML works');

// Test 4: YAML to JSON
const json = execSync('echo "name: test" | node cli.js convert --from yaml --to json', { encoding: 'utf8', shell: '/bin/zsh' });
assert(json.includes('"name"'), 'Should convert to JSON');
console.log('✅ Test 4: YAML → JSON works');

console.log('\n✅ All tests passed!');
