import { notFound } from 'next/navigation';
import { getTools, leafStatus, visibleTools } from '../../../lib/content.mjs';

export async function toolMetadata(id) {
  const catalog = await getTools();
  const title = id ? visibleTools(catalog).find(tool => tool.id === id)?.title : catalog?.title;
  return { title, other: { 'leaf-status': await leafStatus() } };
}

export default async function ToolPage({ id, children, notice }) {
  const catalog = await getTools();
  const tool = visibleTools(catalog).find(item => item.id === id);
  if (!tool) notFound();

  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <a className="text-link back-link" href="/tools">{catalog.backLabel}</a>
        <h1>{tool.title}</h1>
        {notice}
      </header>
      {children}
    </main>
  );
}
