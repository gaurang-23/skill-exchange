import { Link } from 'react-router-dom';
import { Construction } from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState';
import Button from '../../components/ui/Button';

// Temporary page for routes whose feature is built in a later phase.
// It states honestly that the feature is not ready instead of showing fake data.
export default function PlannedPage({ title, phase, description }) {
  return (
    <div className="container-page py-12">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <div className="mt-8">
        <EmptyState
          icon={Construction}
          title={`Planned for ${phase}`}
          description={description}
          action={
            <Button as={Link} to="/" variant="secondary" size="sm">
              Back to home
            </Button>
          }
        />
      </div>
    </div>
  );
}
