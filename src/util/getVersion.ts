import { execSync } from 'child_process';

let version: string | undefined;
let releaseDate: string | undefined;

export async function getVersion(): Promise<{ version: string; releaseDate: string }> {
	if (version && releaseDate) return { version, releaseDate };

	version = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
	const iso = execSync('git show -s --format=%cI HEAD', { encoding: 'utf8' }).trim();
	releaseDate = Math.floor(Date.parse(iso) / 1000).toString();

	return { version, releaseDate };
}
