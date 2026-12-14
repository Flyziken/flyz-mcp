// Opt in by preparing a separate, git-ignored local entry. The default entry,
// server, lockfile, config and deploy bundle are not changed.
import {copyFile, mkdir, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export async function prepare() {
  const root = new URL('../../', import.meta.url);
  const dest = new URL('./dist/', import.meta.url);
  for (const path of ['src/worker.js', 'src/catalog.js', 'scripts/local-http.js']) {
    const to = new URL(path, dest);
    await mkdir(new URL('.', to), {recursive: true});
    await copyFile(new URL(path, root), to);
  }
  await writeFile(new URL('src/server.js', dest), "export {makeServer} from '../../server.js';\n");
  return dest;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dest = await prepare();
  if (process.argv.includes('--serve')) {
    const {localServer} = await import(new URL('scripts/local-http.js', dest));
    console.log((await localServer()).url);
  }
}
