import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { test } from 'node:test';
import { isSignedUpdate, signUpdate, type UpdateFile } from '../src/core/updatesig.ts';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const update: UpdateFile = { version: '2.1.0', files: [{ url: 'app.zip', sha512: 'abc' }] };
const signed: UpdateFile = { ...update, edSignature: signUpdate(update, privateKey) };

test('a signed update is accepted', () => {
    assert.ok(isSignedUpdate(signed, publicKey));
});

test('an update with no signature, or with another key, is refused', () => {
    assert.ok(!isSignedUpdate(update, publicKey));
    assert.ok(!isSignedUpdate(signed));
});

test('a change to the version, a file or its SHA-512 is refused', () => {
    assert.ok(!isSignedUpdate({ ...signed, version: '9.0.0' }, publicKey));
    assert.ok(!isSignedUpdate({ ...signed, files: [{ url: 'bad.zip', sha512: 'abc' }] }, publicKey));
    assert.ok(!isSignedUpdate({ ...signed, files: [{ url: 'app.zip', sha512: 'bad' }] }, publicKey));
});

test('an update with packages is refused', () => {
    assert.ok(!isSignedUpdate({ ...signed, packages: {} }, publicKey));
});
