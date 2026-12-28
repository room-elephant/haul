export async function download(url) {
	const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
	if (!response.ok) throw new Error(`HTTP ${response.status}`);
	return response.text();
}
