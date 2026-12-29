import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';

import { active, ordered } from './order.mjs';
export { active, ordered };
const local = async file => JSON.parse(await readFile(path.join(process.cwd(), 'content', file), 'utf8'));
const settings = JSON.parse(await readFile(path.join(process.cwd(), 'leafplus.settings.json'), 'utf8'));
const enabled = () => (process.env.LEAFPLUS_ENABLED ?? 'true').toLowerCase() === 'true';
async function remote(resource) {
  const base = process.env.LEAFPLUS_BASE_URL || 'https://leaf-plus-plus-d9htfbg4fufzd9hy.westcentralus-01.azurewebsites.net/';
  const project = process.env.LEAFPLUS_PROJECT || settings.LeafPlus.Project;
  const response = await fetch(new URL(`api/projects/${encodeURIComponent(project)}/${resource}`, base), {
    cache: 'no-store', signal: AbortSignal.timeout(Math.max(1, Number(process.env.LEAFPLUS_TIMEOUT_SECONDS) || 3) * 1000)
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Leaf++ HTTP ${response.status}`);
  return response.json();
}
function validTree(value) {
  if (Array.isArray(value)) return value.every(item => item && typeof item === 'object' && validTree(item));
  if (!value || typeof value !== 'object') return true;
  if (value.isActive !== undefined && typeof value.isActive !== 'boolean') return false;
  if (value.sortKey !== undefined && (typeof value.sortKey !== 'number' || !Number.isFinite(value.sortKey))) return false;
  for (const key of ['children','headingLines']) {
    if (value[key] !== undefined && !Array.isArray(value[key])) return false;
  }
  for (const key of ['image','link','viewAllLink','brand','navigation']) {
    if (value[key] !== undefined && (!value[key] || typeof value[key] !== 'object' || Array.isArray(value[key]))) return false;
  }
  return Object.values(value).every(item => typeof item !== 'object' || validTree(item));
}
const originalToolIds = ['randomizer', 'random-number', 'password-generator', 'timestamp-converter', 'json-formatter'];
const sheetIds = ['git-cheat-sheet', 'docker-cheat-sheet'];
const toolIds = new Set([...originalToolIds, ...sheetIds]);
const hasText = value => typeof value === 'string' && value.trim() !== '';
const hasContentMetadata = item => !!item && typeof item.isActive === 'boolean' && Number.isFinite(item.sortKey);
const uniqueIds = items => new Set(items.map(item => item.id)).size === items.length;

function validToolExamples(examples) {
  return hasContentMetadata(examples) && Array.isArray(examples.children) && uniqueIds(examples.children)
    && examples.children.every(example => {
      if (!hasContentMetadata(example) || !hasText(example.id) || !hasText(example.label) || !hasText(example.entries)) return false;
      const entryCount = example.entries.split(/\r\n?|\n/).filter(line => line.trim()).length;
      return Number.isSafeInteger(example.count) && example.count >= 1 && example.count <= entryCount;
    });
}

function validTools(data) {
  return hasContentMetadata(data)
    && ['title', 'listLabel', 'backLabel', 'openLabel'].every(key => hasText(data[key]))
    && hasContentMetadata(data.navigation) && hasText(data.navigation.label)
    && Array.isArray(data.children) && uniqueIds(data.children)
    && data.children.every(tool => hasContentMetadata(tool) && hasText(tool.id)
      && hasText(tool.title) && typeof tool.summary === 'string'
      && (tool.examples === undefined || validToolExamples(tool.examples)));
}
function validDocument(data, id) {
  return validTree(data) && data && typeof data === 'object' && !Array.isArray(data) && (id === 'home' || data.id === id)
    && (data.children === undefined || (Array.isArray(data.children) && data.children.every(x => x && typeof x === 'object')))
    && (id !== 'sidebar' || (data.brand && data.navigation && Array.isArray(data.navigation.children)))
    && (id !== 'blog-preview' || data.viewAllLink)
    && (id !== 'tools' || validTools(data));
}
const documentResult = cache(async (resource, file, id) => {
  if (enabled()) {
    try { const data = await remote(`content/${resource}`); if (!validDocument(data,id)) throw new Error('Invalid document'); return {data, status: 'Leaf++'}; }
    catch (error) { console.warn(`Leaf++ ${resource}: ${error.message}; using bundled content.`); }
  }
  try { const data = await local(file); return {data: validDocument(data,id) ? data : null, status: 'static-fallback'}; } catch { return {data: null, status: 'static-fallback'}; }
});
export const sectionIds = ['overview','what-i-do','projects','blog-preview','about','skills','experience','philosophy','contact'];
export const homeSections = () => Promise.all(sectionIds.map(id => document(`home/${id}`,`Sections/${id}.json`,id))).then(ordered);
const validArticle = data => data && typeof data.title === 'string' && typeof data.urlPath === 'string' && typeof data.summary === 'string' && typeof data.category === 'string' && typeof data.readTime === 'string';
const sortArticles = items => items.filter(active).sort((a,b) => (a.sortKey ?? 0)-(b.sortKey ?? 0) || String(b.publishDate).localeCompare(String(a.publishDate)));
async function localArticles() {
  return sortArticles(await Promise.all((await readdir(path.join(process.cwd(),'content/Articles'))).filter(f=>f.endsWith('.json')).map(f=>local(`Articles/${f}`))));
}
const articlesResult = cache(async () => {
  if (enabled()) {
    try {
      const data = await remote('collection?prefix=/articles');
      if (!Array.isArray(data) || !data.every(x=>validArticle(x?.data))) throw new Error('Invalid article collection');
      return {data: sortArticles(data.map(x=>x.data)), status: 'Leaf++'};
    } catch(error) { console.warn(`Leaf++ articles: ${error.message}; using bundled content.`); }
  }
  return {data: await localArticles(), status: 'static-fallback'};
});
const articleResult = cache(async slug => {
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) return {data: null, status: 'static-fallback'};
  if (enabled()) {
    try {
      const data = await remote(`content/articles/${encodeURIComponent(slug)}`);
      if (data === null || !active(data)) return {data: null, status: 'Leaf++'};
      if (!validArticle(data) || typeof data.bodyHtml !== 'string') throw new Error('Invalid article');
      return {data, status: 'Leaf++'};
    } catch(error) { console.warn(`Leaf++ article ${slug}: ${error.message}; using bundled content.`); }
  }
  try {
    const data = await local(`Articles/${slug}.json`);
    if (!active(data)) return {data: null, status: 'static-fallback'};
    const file = path.resolve(process.cwd(),'content/Articles',data.htmlFile);
    if (!file.startsWith(path.resolve(process.cwd(),'content/Articles') + path.sep)) return {data: null, status: 'static-fallback'};
    return {data: {...data, bodyHtml: await readFile(file,'utf8')}, status: 'static-fallback'};
  } catch { return {data: null, status: 'static-fallback'}; }
});
export const date = (value, options) => new Date(`${String(value).slice(0,10)}T12:00:00Z`).toLocaleDateString('en-US', {...options,timeZone:'UTC'});

// Share each result with rendering and metadata within the same server request.
export const document = cache(async (...args) => (await documentResult(...args)).data);
const toolsResult = cache(async () => {
  const result = await documentResult('tools', 'Pages/tools.json', 'tools');
  const catalog = result.data;
  // Supplement the original Leaf++ catalog as the sheets are added to it.
  // Explicit entries (including inactive ones) always take precedence.
  if (result.status !== 'Leaf++' || !active(catalog)) return result;
  const ids = new Set(catalog.children.map(tool => tool.id));
  if (!originalToolIds.every(id => ids.has(id)) || !catalog.children.every(tool => toolIds.has(tool.id))) return result;
  const missing = sheetIds.filter(id => !ids.has(id));
  if (!missing.length) return result;
  const bundled = await local('Pages/tools.json').catch(() => null);
  if (!validDocument(bundled, 'tools')) return result;
  const sheets = bundled.children.filter(tool => missing.includes(tool.id) && active(tool));
  if (!sheets.length) return result;
  return {
    ...result,
    data: { ...catalog, children: [...catalog.children, ...sheets] },
    bundledTools: sheets.map(tool => tool.id),
  };
});
export const getTools = async () => (await toolsResult()).data;
export const visibleTools = catalog => active(catalog)
  ? ordered(catalog.children).filter(tool => toolIds.has(tool.id))
  : [];
export const articles = cache(async () => (await articlesResult()).data);
export const articleBySlug = cache(async slug => (await articleResult(slug)).data);
export async function leafStatus(page, slug) {
  const requests = [documentResult('shared/sidebar', 'Shared/sidebar.json', 'sidebar'), toolsResult()];
  if (page === 'home') {
    requests.push(documentResult('home', 'Pages/home.json', 'home'));
    requests.push(...sectionIds.map(id => documentResult(`home/${id}`, `Sections/${id}.json`, id)));
  } else if (page === 'blog') {
    requests.push(articlesResult());
  } else if (page === 'article') {
    const article = await articleResult(slug);
    requests.push(article);
    if (article.data) requests.push(articlesResult());
  }
  return (await Promise.all(requests)).some(result => result.status === 'static-fallback'
    || (page === 'tools' && result.bundledTools && (!slug || result.bundledTools.includes(slug))))
    ? 'static-fallback' : 'Leaf++';
}
