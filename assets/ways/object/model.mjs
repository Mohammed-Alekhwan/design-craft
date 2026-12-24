// What a model of the client still lacks, one sentence each. The types and their sizes stand once, in the piece that builds them. It comes in as
// text: Node takes a .js file with "export" for a module only from 22.7 on.
import fs from 'node:fs';
export const { lacks } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(new URL('../../../kit/assets/three/parts-model/piece.js', import.meta.url), 'utf8')));
