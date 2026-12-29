import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
process.env.LEAFPLUS_ENABLED='true';
const {articles,articleBySlug,document,getTools,leafStatus,visibleTools}=await import('../lib/content.mjs');
const toolsFixture=JSON.parse(await readFile(new URL('../content/Pages/tools.json', import.meta.url), 'utf8'));
test('CMS empty collections and missing/inactive articles remain authoritative',async()=>{
 globalThis.fetch=async url=>Response.json(String(url).includes('collection')?[]:{isActive:false});
 assert.deepEqual(await articles(),[]);
 assert.equal(await articleBySlug('owning-ai-assisted-code'),null);
 globalThis.fetch=async()=>new Response(null,{status:404});
 assert.equal(await articleBySlug('thoughts-on-ai-in-software-engineering'),null);
});
test('failures fall back independently, and related failures preserve remote bodies',async()=>{
 globalThis.fetch=async()=>{throw new Error('offline fixture');};
 assert.equal((await document('home/about','Sections/about.json','about')).id,'about');
 assert.equal((await articles()).length,3);
 globalThis.fetch=async url=> {
  if(String(url).includes('collection')) throw new Error('related fixture');
  return Response.json({title:'Remote title',summary:'Summary',category:'Engineering',readTime:'1 min',urlPath:'/articles/remote',bodyHtml:'<p>Remote body</p>',isActive:true});
 };
 assert.equal((await articleBySlug('remote')).bodyHtml,'<p>Remote body</p>');
 assert.equal((await articles()).length,3);
});

test('page status reflects remote content and independent fallback',async()=>{
 globalThis.fetch=async url=> {
  const resource=String(url);
  if(resource.includes('collection')) return Response.json([]);
  if(resource.endsWith('shared/sidebar')) return Response.json({id:'sidebar',brand:{},navigation:{children:[]}});
  if(resource.endsWith('content/tools')) return Response.json(toolsFixture);
  const id=resource.split('/').pop();
  return Response.json({id,children:[],...(id==='blog-preview'?{viewAllLink:{}}:{})});
 };
 assert.equal(await leafStatus('home'),'Leaf++');
 assert.equal(await leafStatus('blog'),'Leaf++');
 const remoteFetch=globalThis.fetch;
 globalThis.fetch=async url=> {
  if(String(url).endsWith('home/about')) throw new Error('section fixture');
  return remoteFetch(url);
 };
 assert.equal(await leafStatus('home'),'static-fallback');
 assert.equal(await leafStatus('blog'),'Leaf++');
 globalThis.fetch=async url=> {
  if(String(url).includes('collection')) throw new Error('related fixture');
  if(String(url).includes('articles/')) return Response.json({title:'Remote',summary:'Summary',category:'Engineering',readTime:'1 min',urlPath:'/articles/remote',bodyHtml:'<p>Body</p>'});
  return remoteFetch(url);
 };
 assert.equal(await leafStatus('article','remote'),'static-fallback');
 process.env.LEAFPLUS_ENABLED='false';
 assert.equal(await leafStatus('home'),'static-fallback');
 process.env.LEAFPLUS_ENABLED='true';
});

test('Tools respects remote order and activation and falls back from malformed content',async()=>{
 const catalog=structuredClone(toolsFixture);
 catalog.children.find(tool=>tool.id==='randomizer').isActive=false;
 catalog.children.find(tool=>tool.id==='json-formatter').sortKey=0;
 const git=catalog.children.find(tool=>tool.id==='git-cheat-sheet');
 git.sortKey=25;
 globalThis.fetch=async()=>Response.json(catalog);
 assert.deepEqual(visibleTools(await getTools()).map(tool=>tool.id),
  ['json-formatter','docker-cheat-sheet','random-number','git-cheat-sheet','password-generator','timestamp-converter']);
 git.isActive=false;
 assert.equal(visibleTools(await getTools()).some(tool=>tool.id==='git-cheat-sheet'),false);
 catalog.isActive=false;
 assert.deepEqual(visibleTools(await getTools()),[]);
 catalog.isActive=true;
 catalog.children[0].examples.children[0].count=999;
 assert.deepEqual(await getTools(),toolsFixture);
});

test('original Tools catalog gains both sheets without replacing live content', async () => {
  const catalog = structuredClone(toolsFixture);
  const git = catalog.children.find(tool => tool.id === 'git-cheat-sheet');
  const docker = catalog.children.find(tool => tool.id === 'docker-cheat-sheet');
  catalog.children = catalog.children.filter(tool => tool !== git && tool !== docker);
  catalog.children[0].examples.children[0].entries = 'Edited in Leaf++';
  catalog.children[1].isActive = false;
  globalThis.fetch = async url => Response.json(String(url).endsWith('shared/sidebar')
    ? { id: 'sidebar', brand: {}, navigation: { children: [] } } : catalog);

  assert.deepEqual((await getTools()).children, [...catalog.children, git, docker]);
  assert.equal(await leafStatus('tools'), 'static-fallback');
  assert.equal(await leafStatus('tools', git.id), 'static-fallback');
  assert.equal(await leafStatus('tools', docker.id), 'static-fallback');
  assert.equal(await leafStatus('tools', 'randomizer'), 'Leaf++');

  catalog.children.push({ ...git, title: 'Remote Git', sortKey: 1 });
  const visible = visibleTools(await getTools());
  assert.equal(visible[0].title, 'Remote Git');
  assert.equal(visible.filter(tool => tool.id === git.id).length, 1);
  assert.equal(visible.filter(tool => tool.id === docker.id).length, 1);
  assert.equal(await leafStatus('tools', git.id), 'Leaf++');
  assert.equal(await leafStatus('tools', docker.id), 'static-fallback');

  catalog.children.push({ ...docker, title: 'Remote Docker', isActive: false });
  assert.equal(visibleTools(await getTools()).some(tool => tool.id === docker.id), false);
  assert.equal(await leafStatus('tools'), 'Leaf++');
  assert.equal(await leafStatus('tools', docker.id), 'Leaf++');

  catalog.children = catalog.children.filter(tool => tool.id !== git.id);
  assert.deepEqual((await getTools()).children, [...catalog.children, git]);
  assert.equal(await leafStatus('tools', git.id), 'static-fallback');
  assert.equal(await leafStatus('tools', docker.id), 'Leaf++');
});

test('inactive, customized, partial and empty Tools catalogs stay authoritative', async () => {
  const catalog = structuredClone(toolsFixture);
  catalog.children = catalog.children.filter(tool => !tool.id.endsWith('-cheat-sheet'));
  globalThis.fetch = async url => Response.json(String(url).endsWith('shared/sidebar')
    ? { id: 'sidebar', brand: {}, navigation: { children: [] } } : catalog);

  catalog.isActive = false;
  assert.deepEqual(await getTools(), catalog);
  catalog.isActive = true;
  catalog.children.push({ ...catalog.children[0], id: 'future-tool' });
  assert.deepEqual(await getTools(), catalog);
  catalog.children = catalog.children.slice(0, 4);
  assert.deepEqual(await getTools(), catalog);

  catalog.children = [];
  assert.deepEqual(visibleTools(await getTools()), []);
  assert.equal(await leafStatus('tools'), 'Leaf++');
});
