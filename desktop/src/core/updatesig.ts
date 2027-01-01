import { createPublicKey, sign, verify, type KeyObject } from 'node:crypto';

// The part of an update file (latest.yml, latest-mac.yml, latest-linux.yml)
//    that says what gets installed.
export interface UpdateFile {
    version: string;
    files: { url: string; sha512: string }[];
    packages?: unknown;
    edSignature?: unknown;
}

// The public half of the key that signs each update.
export const UPDATE_KEY = createPublicKey({
    key: Buffer.from('MCowBQYDK2VwAyEAaSXOg9VtpBv37cqYaRIVO9p2azSawF410bCaA+SmoOE=', 'base64'),
    format: 'der',
    type: 'spki',
});

// The signature covers the version, and the name and SHA-512 of each file. The
//    updater then checks the SHA-512 of the file it downloads.
function signedText(update: UpdateFile): Buffer {
    return Buffer.from(JSON.stringify([update.version, update.files.map(({ url, sha512 }) => [url, sha512])]));
}

export function signUpdate(update: UpdateFile, privateKey: KeyObject): string {
    return sign(null, signedText(update), privateKey).toString('base64');
}

export function isSignedUpdate(update: UpdateFile, publicKey: KeyObject = UPDATE_KEY): boolean {
    // "packages" names more files to install, which the signature does not cover.
    if (typeof update.edSignature !== 'string' || !Array.isArray(update.files) || update.packages !== undefined) {
        return false;
    }
    return verify(null, signedText(update), publicKey, Buffer.from(update.edSignature, 'base64'));
}
