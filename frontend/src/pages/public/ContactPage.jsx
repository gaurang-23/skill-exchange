import { Link } from 'react-router-dom';
import { APP_NAME } from '../../utils/constants';

export default function ContactPage() {
  return (
    <div className="container-page py-12">
      <div className="max-w-2xl">
        <h1 className="font-display text-4xl font-bold">Contact</h1>
        <p className="mt-3 text-lg text-muted">Questions, feedback or a problem with another member?</p>

        <dl className="mt-8 divide-y divide-line border-y border-line">
          <div className="grid gap-1 py-4 sm:grid-cols-3">
            <dt className="font-medium">Problems with a member or listing</dt>
            <dd className="text-muted sm:col-span-2">
              Use the Report option on the member profile or skill page once you are logged in. Reports go straight to
              the {APP_NAME} administrators.
            </dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-3">
            <dt className="font-medium">General questions</dt>
            <dd className="text-muted sm:col-span-2">
              Read <Link to="/how-it-works">How it works</Link> first - most questions about requests, sessions and
              reviews are answered there.
            </dd>
          </div>
          <div className="grid gap-1 py-4 sm:grid-cols-3">
            <dt className="font-medium">Base location</dt>
            <dd className="text-muted sm:col-span-2">Wardha, Maharashtra, India</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
