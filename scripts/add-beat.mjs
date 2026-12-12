// Prepares a beat for the site: encodes the lossless master to AAC in
// public/beats/ and prints the entry to paste into src/lib/beats.ts.
//
//   node scripts/add-beat.mjs "/path/to/master.wav" "title"
//
// Needs ffmpeg on the PATH. The master itself is only read.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const BARS = 28;
const RATE = 8000;

const [master, title] = process.argv.slice(2);
if (!master || !title) {
	console.error('usage: node scripts/add-beat.mjs <master> <title>');
	process.exit(1);
}

const slug = title
	.toLowerCase()
	.replace(/[^a-z0-9]+/g, '-')
	.replace(/^-|-$/g, '');
const src = `/beats/${slug}.m4a`;

mkdirSync('public/beats', { recursive: true });
execFileSync('ffmpeg', [
	...['-v', 'error', '-y', '-i', master, '-vn', '-map_metadata', '-1'],
	...['-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'],
	`public${src}`,
]);

const pcm = execFileSync(
	'ffmpeg',
	[
		...['-v', 'error', '-i', master, '-ac', '1', '-ar', String(RATE)],
		...['-f', 's16le', '-'],
	],
	{ maxBuffer: 1024 ** 3 }
);
const samples = new Int16Array(
	pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1))
);

// Loudness (RMS) per bar, stretched so quiet and loud parts stay apart.
const size = samples.length / BARS;
const loudness = Array.from({ length: BARS }, (_, bar) => {
	const part = samples.subarray(
		Math.floor(bar * size),
		Math.floor((bar + 1) * size)
	);
	return Math.sqrt(part.reduce((sum, s) => sum + s * s, 0) / part.length);
});
const max = Math.max(...loudness);
const min = Math.min(...loudness);
const peaks = loudness.map((l) =>
	Math.round(18 + 82 * ((l - min) / (max - min || 1)) ** 1.2)
);

const seconds = Math.round(samples.length / RATE);
const length = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

console.log(
	`{ title: '${title}', src: '${src}', length: '${length}', peaks: [${peaks.join(', ')}] },`
);
