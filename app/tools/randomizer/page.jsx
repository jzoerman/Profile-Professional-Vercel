import { active, getTools, ordered, visibleTools } from '../../../lib/content.mjs';
import ToolPage, { toolMetadata } from '../_components/tool-page';
import Randomizer from './randomizer';

export function generateMetadata() {
  return toolMetadata('randomizer');
}

export default async function RandomizerPage() {
  const tool = visibleTools(await getTools()).find(item => item.id === 'randomizer');
  const examples = active(tool?.examples) ? ordered(tool.examples.children) : [];
  return (
    <ToolPage id="randomizer">
      <Randomizer examples={examples} />
    </ToolPage>
  );
}
