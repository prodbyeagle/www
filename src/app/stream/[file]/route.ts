import { getCloudflareContext } from '@opennextjs/cloudflare';

import { BEATS } from '@/lib/beats';

/** Static files on Cloudflare are only reachable through the ASSETS binding. */
async function readAsset(path: string, origin: string) {
	const url = new URL(path, origin);
	try {
		const { env } = getCloudflareContext();
		const assets = (env as { ASSETS?: { fetch: typeof fetch } }).ASSETS;
		if (assets) return await assets.fetch(url);
	} catch {
		// Not on Cloudflare: `next dev` and `next start` serve the file.
	}
	return fetch(url);
}

/** The first and last byte of a `Range` header; null if it makes no sense. */
function parseRange(header: string, size: number) {
	const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
	if (!match || (!match[1] && !match[2])) return null;

	const [, from, to] = match;
	const start = from ? Number(from) : Math.max(0, size - Number(to));
	const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
	return start <= end && start < size ? { start, end } : null;
}

/**
 * Serves a beat in parts, so it plays while it loads and can be seeked. The
 * static file host ignores range requests, which Chrome needs for seeking and
 * Safari for playing at all.
 */
export async function GET(
	request: Request,
	{ params }: RouteContext<'/stream/[file]'>
) {
	const { file } = await params;
	const beat = BEATS.find(({ src }) => src === `/beats/${file}`);
	if (!beat) return new Response(null, { status: 404 });

	const asset = await readAsset(beat.src, request.url);
	if (!asset.ok) return new Response(null, { status: 502 });

	const bytes = await asset.arrayBuffer();
	const size = bytes.byteLength;
	const headers = new Headers({
		'Content-Type': 'audio/mp4',
		'Accept-Ranges': 'bytes',
		'Cache-Control': 'public, max-age=86400',
	});

	const header = request.headers.get('range');
	if (!header) {
		headers.set('Content-Length', String(size));
		return new Response(bytes, { headers });
	}

	const range = parseRange(header, size);
	if (!range) {
		headers.set('Content-Range', `bytes */${size}`);
		return new Response(null, { status: 416, headers });
	}

	const { start, end } = range;
	headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
	headers.set('Content-Length', String(end - start + 1));
	return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
