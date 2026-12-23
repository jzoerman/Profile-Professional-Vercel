import './globals.css';
import Sidebar from '../components/sidebar';
import { active, document, getTools, leafStatus } from '../lib/content.mjs';
export async function generateMetadata() {
  return { title: 'Senior Software Engineer', other: {'leaf-status': await leafStatus()} };
}
export const dynamic = 'force-dynamic';
export default async function RootLayout({ children }) {
  const [sidebar, tools] = await Promise.all([
    document('shared/sidebar','Shared/sidebar.json','sidebar'),
    getTools(),
  ]);
  const toolsLink = active(tools) ? { ...tools.navigation, id: 'tools', url: '/tools' } : null;
  return (
    <html lang="en">
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NTXRPQF3" />
        <script>{`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
        `}</script>
      </head>
      <body>
        <Sidebar content={sidebar} toolsLink={toolsLink} />
        {children}
      </body>
    </html>
  );
}
