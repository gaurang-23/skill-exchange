import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

const SECTIONS = [
  {
    heading: '1. Create your profile',
    body: 'Register with your name and email, then add your city, locality, the languages you speak and when you are usually free. Your profile is what other members see before they send you a request.',
  },
  {
    heading: '2. Add skills you can teach and skills you want',
    body: 'Each skill you teach becomes a listing with a category, experience level, teaching format (online, in person or both), language and availability. Skills you want to learn are kept on your profile and used for matching.',
  },
  {
    heading: '3. Find a match',
    body: 'Browse skills or members in your city - Wardha is selected by default - and filter by category, level, format, language and locality. Suggested matches explain why they were suggested, for example "Offers a skill you want to learn".',
  },
  {
    heading: '4. Send and confirm an exchange request',
    body: 'Choose the skill you want to learn, the skill you offer in return, your preferred format and schedule. You review a summary before confirming. Every request gets a unique reference and starts as PENDING.',
  },
  {
    heading: '5. Plan sessions and stay in touch',
    body: 'Once the other member accepts, you can schedule sessions with a date, time and meeting place or link, and send messages inside the exchange.',
  },
  {
    heading: '6. Complete and review',
    body: 'When both of you mark the exchange as completed, you can rate each other. Ratings help other members choose who to learn from.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-2xl border-b border-line pb-8">
        <h1 className="font-display text-4xl font-bold">How it works</h1>
        <p className="mt-3 text-lg text-muted">
          A skill exchange is a simple trade of time and knowledge. There are no fees, prices or payments anywhere on
          the platform.
        </p>
      </header>

      <div className="max-w-2xl divide-y divide-line">
        {SECTIONS.map((section) => (
          <section key={section.heading} className="py-7">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            <p className="mt-2 text-muted">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        <Button as={Link} to="/register">Create your profile</Button>
        <Button as={Link} to="/skills" variant="secondary">Browse skills</Button>
      </div>
    </div>
  );
}
