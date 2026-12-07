import { APP_NAME } from '../../utils/constants';

export default function AboutPage() {
  return (
    <div className="container-page py-12">
      <article className="max-w-2xl">
        <h1 className="font-display text-4xl font-bold">About {APP_NAME}</h1>
        <p className="mt-4 text-lg text-muted">
          {APP_NAME} is a peer-to-peer community for people who would rather trade knowledge than pay for it.
        </p>

        <div className="mt-8 space-y-5 border-t border-line pt-8">
          <p>
            Most of us know something worth teaching - a programming language, a musical instrument, a regional
            recipe, how to speak confidently in an interview. Most of us also want to learn something we cannot easily
            afford a class for. This platform puts those two groups in touch.
          </p>
          <p>
            The community starts in Wardha and covers cities across Maharashtra, including Nagpur, Amravati, Pune,
            Mumbai, Thane, Nashik, Chhatrapati Sambhajinagar, Kolhapur, Solapur, Akola and Yavatmal. Many skills can
            also be taught online, so distance does not have to be a barrier.
          </p>
          <p>
            Every exchange is free. Members agree on what they will teach each other, plan their sessions, and leave
            honest reviews once they are done.
          </p>
        </div>

        <h2 className="mt-10 text-xl font-semibold">About the project</h2>
        <p className="mt-2 text-muted">
          This application is a full-stack portfolio project built with React, Node.js, Express, Sequelize and MySQL.
        </p>
      </article>
    </div>
  );
}
