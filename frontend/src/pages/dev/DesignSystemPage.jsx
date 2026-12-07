import { Inbox } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Alert from '../../components/ui/Alert';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import StatusLabel from '../../components/ui/StatusLabel';
import ThemeToggle from '../../components/layout/ThemeToggle';

// Development reference page for the design system. Toggle the theme
// to check every component in light and dark mode.
const TOKENS = [
  ['bg', 'Page background'],
  ['surface', 'Content surface'],
  ['surface-muted', 'Muted surface'],
  ['line', 'Border'],
  ['fg', 'Main text'],
  ['muted', 'Secondary text'],
  ['accent', 'Accent (teal)'],
  ['accent-soft', 'Accent soft'],
  ['coral', 'Highlight (coral)'],
  ['danger', 'Error'],
];

// Full class names are written out so Tailwind can find them when scanning files
const SWATCH_CLASS = {
  bg: 'bg-bg',
  surface: 'bg-surface',
  'surface-muted': 'bg-surface-muted',
  line: 'bg-line',
  fg: 'bg-fg',
  muted: 'bg-muted',
  accent: 'bg-accent',
  'accent-soft': 'bg-accent-soft',
  coral: 'bg-coral',
  danger: 'bg-danger',
};

function Section({ title, children }) {
  return (
    <section className="border-b border-line py-8">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">{title}</h2>
      {children}
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <div className="container-page py-12">
      <div className="flex items-center justify-between border-b border-line pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Design system</h1>
          <p className="mt-1 text-muted">Colour tokens and base components used across the application.</p>
        </div>
        <ThemeToggle />
      </div>

      <Section title="Colour tokens">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {TOKENS.map(([token, label]) => (
            <div key={token}>
              <div className={`h-12 rounded-md border border-line ${SWATCH_CLASS[token]}`} />
              <p className="mt-1.5 text-sm font-medium">{label}</p>
              <p className="text-xs text-muted">--{token}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography">
        <h1 className="font-display text-4xl font-bold">Display heading (serif)</h1>
        <h2 className="mt-3 text-2xl font-semibold">Section heading</h2>
        <p className="mt-3 max-w-xl">
          Body text in the system sans-serif font. Wardha, Maharashtra is the default browsing location.
        </p>
        <p className="mt-1 text-sm text-muted">Secondary text for supporting details and metadata.</p>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Form controls">
        <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
          <Input label="Full name" name="demo-name" placeholder="Aarti Deshmukh" />
          <Select
            label="Teaching format"
            name="demo-format"
            placeholder="Select a format"
            options={[
              { value: 'ONLINE', label: 'Online' },
              { value: 'IN_PERSON', label: 'In person' },
              { value: 'BOTH', label: 'Both' },
            ]}
          />
          <Input label="Email" name="demo-email" defaultValue="not-an-email" error="Enter a valid email address" />
          <Input label="Locality" name="demo-locality" hint="For example: Ramnagar" disabled />
        </div>
      </Section>

      <Section title="Status labels">
        <div className="flex flex-wrap gap-3">
          <StatusLabel tone="warning">Pending</StatusLabel>
          <StatusLabel tone="accent">Accepted</StatusLabel>
          <StatusLabel tone="success">Completed</StatusLabel>
          <StatusLabel tone="danger">Rejected</StatusLabel>
          <StatusLabel>Cancelled</StatusLabel>
        </div>
      </Section>

      <Section title="Table">
        <div className="overflow-x-auto border border-line bg-surface">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Skill</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SEP-XXXX-XXXXXX</td>
                <td>Sample row - layout only</td>
                <td><StatusLabel tone="warning">Pending</StatusLabel></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Feedback states">
        <div className="grid gap-4 md:grid-cols-2">
          <Alert title="Could not load skills">Could not reach the server. Is the backend running?</Alert>
          <Alert variant="info" title="Heads up">Informational message.</Alert>
          <Spinner />
          <EmptyState icon={Inbox} title="No requests yet" description="Incoming exchange requests appear here." />
        </div>
      </Section>
    </div>
  );
}
