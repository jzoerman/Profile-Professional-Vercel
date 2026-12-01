import ToolPage, { toolMetadata } from '../_components/tool-page';
import RandomNumber from './random-number';

export function generateMetadata() {
  return toolMetadata('random-number');
}

export default function RandomNumberPage() {
  return (
    <ToolPage id="random-number">
      <RandomNumber />
    </ToolPage>
  );
}
