// Rebuilds extensions.json from the published releases of the organization's plugin repositories.
// Any failed read stops the run, so the file is never written with plugins missing.
import { readFile, writeFile } from "node:fs/promises";

const ORGANIZATION = "coworkinc";
const PREFIX = "plugin-";
const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const headers = { Accept: "application/vnd.github+json", "User-Agent": "coworkinc-plugins" };
const token = process.env.GITHUB_TOKEN;

/** The response, or null when the thing does not exist. */
async function get(url) {
	const auth = token && url.startsWith(API) ? { Authorization: `Bearer ${token}` } : {};
	const response = await fetch(url, { headers: { ...headers, ...auth }, signal: AbortSignal.timeout(15000) });
	if (response.status === 404) return null;
	if (!response.ok) throw new Error(`${response.status} from ${url}`);
	return response;
}

async function repositories() {
	const found = [];
	for (let page = 1; ; page += 1) {
		const list = await (await get(`${API}/orgs/${ORGANIZATION}/repos?type=public&per_page=100&page=${page}`)).json();
		found.push(...list.filter((repo) => repo.name.startsWith(PREFIX) && !repo.archived && !repo.private));
		if (list.length < 100) return found.sort((a, b) => a.name.localeCompare(b.name));
	}
}

async function entry(repo) {
	// The latest release is never a draft or a pre-release.
	const release = await get(`${API}/repos/${repo.full_name}/releases/latest`);
	if (!release) return null;
	const { tag_name: tag, body, published_at: publishedAt } = await release.json();
	const version = /^v?(\d+\.\d+\.\d+)$/.exec(tag)?.[1];
	const manifestFile = version && (await get(`${RAW}/${repo.full_name}/${tag}/package.json`));
	if (!manifestFile) return skip(repo, `release ${tag} has no usable version or package.json`);
	const manifest = await manifestFile.json();
	const info = manifest.mailflare;
	if (!info?.id || manifest.version !== version) return skip(repo, `release ${tag} does not match its package.json`);

	// The page text and icon come from the default branch, so they can be edited without a release.
	const file = (name) => `${RAW}/${repo.full_name}/${repo.default_branch}/${name}`;
	const readme = await get(file("README.md"));
	const icon = info.app?.icon?.startsWith("https://") ? info.app.icon : (await get(file("icon.png"))) ? file("icon.png") : null;
	return {
		id: info.id,
		name: info.name,
		kind: info.kind,
		description: info.description ?? "",
		icon,
		content: readme ? (await readme.text()).trim() : "",
		repository: repo.full_name,
		version,
		publishedAt,
		notes: body ?? "",
		mailflare: info.mailflare ?? null,
		sdk: info.sdk ?? null,
		// An empty list is how some manifests write "nothing".
		requires: Array.isArray(info.requires) ? Object.fromEntries(info.requires.map((id) => [id, "*"])) : (info.requires ?? {}),
	};
}

function skip(repo, reason) {
	console.warn(`Skipped ${repo.full_name}: ${reason}`);
	return null;
}

const plugins = [];
for (const repo of await repositories()) {
	const found = await entry(repo);
	if (found) plugins.push(found);
}
if (!plugins.length) throw new Error("No plugin found; extensions.json is left as it is");

const target = new URL("../extensions.json", import.meta.url);
const text = `${JSON.stringify({ format: 1, plugins }, null, "\t")}\n`;
if (text !== (await readFile(target, "utf8").catch(() => ""))) await writeFile(target, text);
console.log(`${plugins.length} plugins`);
