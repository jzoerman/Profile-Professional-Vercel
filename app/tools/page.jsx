import { notFound } from 'next/navigation';
import { active, getTools, visibleTools } from '../../lib/content.mjs';
import { toolMetadata } from './_components/tool-page';

export function generateMetadata() {
  return toolMetadata();
}

export default async function ToolsPage() {
  const catalog = await getTools();
  if (!active(catalog)) notFound();

  return (
    <main className="page-shell tools-page">
      <header className="section article-header" id="tools">
        <h1>{catalog.title}</h1>
      </header>
      <section className="section tools-list" aria-label={catalog.listLabel}>
        {visibleTools(catalog).map(tool => (
          <article className="feature-card" key={tool.id}>
            <div>
              <h2><a href={`/tools/${tool.id}`}>{tool.title}</a></h2>
              <p>{tool.summary}</p>
            </div>
            <a className="text-link" href={`/tools/${tool.id}`} aria-label={`${catalog.openLabel}: ${tool.title}`}>
              {catalog.openLabel}
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
