/**
 * Fetches a whole media file. The host answers range requests with all of it,
 * and without ranges Chrome cannot seek and Safari will not play at all; a
 * blob URL always supports them.
 */
export async function download(src: string) {
	const res = await fetch(src);
	if (!res.ok) throw new Error(`${src}: ${res.status}`);
	return res.blob();
}
