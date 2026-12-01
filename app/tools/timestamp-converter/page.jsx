import ToolPage, { toolMetadata } from '../_components/tool-page';
import TimestampConverter from './timestamp-converter';

export function generateMetadata() {
  return toolMetadata('timestamp-converter');
}

export default function TimestampConverterPage() {
  return (
    <ToolPage id="timestamp-converter">
      <TimestampConverter />
    </ToolPage>
  );
}
