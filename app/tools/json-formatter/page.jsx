import ToolPage, { toolMetadata } from '../_components/tool-page';
import JsonFormatter from './json-formatter';

export function generateMetadata() {
  return toolMetadata('json-formatter');
}

export default function JsonFormatterPage() {
  return (
    <ToolPage id="json-formatter" notice={
      <p className="password-privacy">JSON is processed in your browser and never sent to a server.</p>
    }>
      <JsonFormatter />
    </ToolPage>
  );
}
