// Signs the update files in dist/, or in the folder given (latest.yml, latest-mac.yml, latest-linux.yml)
//    with the private key in the PEM file that NBN_UPDATE_KEY names. The app
//    refuses an update without this signature. With no NBN_UPDATE_KEY it signs
//    nothing, and the packages are for local use only.
import { createPrivateKey } from 'node:crypto';
import * as fs from 'node:fs';
import * as yaml from 'js-yaml';
import { isSignedUpdate, signUpdate } from './src/core/updatesig.ts';

const dir = process.argv[2] ?? 'dist';
const keyFile = process.env.NBN_UPDATE_KEY;
const names = fs.readdirSync(dir).filter((name) => /^latest.*\.yml$/.test(name));

if (!keyFile) {
    console.log('NBN_UPDATE_KEY is not set: the update files are not signed.');
} else {
    const key = createPrivateKey(fs.readFileSync(keyFile));
    for (const name of names) {
        const update = yaml.load(fs.readFileSync(`${dir}/${name}`, 'utf8'));
        update.edSignature = signUpdate(update, key);
        if (!isSignedUpdate(update)) {
            throw new Error(`The key in NBN_UPDATE_KEY is not the one the app checks: ${name}`);
        }
        fs.writeFileSync(`${dir}/${name}`, yaml.dump(update, { lineWidth: -1 }));
        console.log(`Signed ${dir}/${name}, version ${update.version}`);
    }
}
