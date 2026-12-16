import { createRequire } from 'module';
import { execSync } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path;

// Fine-tuned timestamps for best visual frames
const videos = [
  // Ram Nagar: SVR signboard with car convoy visible around 1:00
  { input: 'public/videos/ram-nagar.mp4',         output: 'public/assets/thumb-ram-nagar.jpg',         ts: '00:01:00' },
  // Sankar Nagar: plot site with signboard ~30s
  { input: 'public/videos/sankar-nagar.mp4',       output: 'public/assets/thumb-sankar-nagar.jpg',       ts: '00:00:30' },
  // Arjun Garden: "Close to Japanese city" road shot ~15s
  { input: 'public/videos/arjun-garden.mp4',       output: 'public/assets/thumb-arjun-garden.jpg',       ts: '00:00:15' },
  // Hasini Farmland: plot with red-white poles ~25s
  { input: 'public/videos/hasini-farmland.mp4',    output: 'public/assets/thumb-hasini-farmland.jpg',    ts: '00:00:25' },
  // High Quality City: aerial drone shot of plots ~35s
  { input: 'public/videos/high-quality-city.mp4',  output: 'public/assets/thumb-high-quality-city.jpg',  ts: '00:00:40' },
  // SVR Intro: aerial neighbourhood shot ~1:00
  { input: 'public/videos/svr-intro.mp4',          output: 'public/assets/thumb-svr-intro.jpg',          ts: '00:01:10' },
];

for (const v of videos) {
  if (!existsSync(v.input)) { console.log(`SKIP: ${v.input}`); continue; }
  try {
    execSync(`"${ffmpegPath}" -ss ${v.ts} -i "${v.input}" -vframes 1 -q:v 2 "${v.output}" -y`, { stdio: 'pipe' });
    console.log(`✓ ${path.basename(v.output)}`);
  } catch (e) {
    console.log(`✗ ${path.basename(v.input)}`);
  }
}
