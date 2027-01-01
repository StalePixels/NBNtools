// Bundles the app into build/: the main process and the server library in
//    main.cjs, the preload script, the window's files and its themes.
import * as fs from 'node:fs';
import * as esbuild from 'esbuild';
import * as sass from 'sass';

fs.rmSync('build', { recursive: true, force: true });

const common = {
    bundle: true,
    logLevel: 'warning',
    sourcemap: true,
};

await esbuild.build({
    ...common,
    entryPoints: ['src/main.ts'],
    outfile: 'build/main.cjs',
    platform: 'node',
    format: 'cjs',
    target: 'node22',
    external: ['electron'],
});

await esbuild.build({
    ...common,
    entryPoints: ['src/preload.ts'],
    outfile: 'build/preload.cjs',
    platform: 'node',
    format: 'cjs',
    target: 'node22',
    external: ['electron'],
});

await esbuild.build({
    ...common,
    entryPoints: ['src/renderer/renderer.ts'],
    outfile: 'build/renderer/renderer.js',
    platform: 'browser',
    format: 'iife',
    target: 'chrome130',
});

for (const name of ['index.html', 'style.css']) {
    fs.copyFileSync(`src/renderer/${name}`, `build/renderer/${name}`);
}

// Each folder in src/themes/ becomes build/renderer/themes/<name>/, with its
//    theme.scss as theme.css, and its other files, such as fonts, as they are.
for (const name of fs.readdirSync('src/themes')) {
    const from = `src/themes/${name}`;
    const to = `build/renderer/themes/${name}`;
    fs.cpSync(from, to, { recursive: true, filter: (file) => !file.endsWith('.scss') });
    const { css } = sass.compile(`${from}/theme.scss`, {
        loadPaths: ['node_modules'],
        style: 'compressed',
        quietDeps: true,
        // Bootstrap 5 takes its variables through @import only.
        silenceDeprecations: ['import'],
    });
    fs.writeFileSync(`${to}/theme.css`, css);
}
