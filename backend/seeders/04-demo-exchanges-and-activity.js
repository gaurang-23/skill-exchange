'use strict';

/**
 * Repeatable demo seeder:
 *  - 12 Exchange requests across all statuses (PENDING, ACCEPTED, IN_PROGRESS, COMPLETED, REJECTED, CANCELLED)
 *  - 6 Scheduled / completed learning sessions
 *  - 10 Exchange messages
 *  - 7 Reviews & ratings on completed exchanges
 *  - 10 Notifications
 *  - 3 Moderation reports for the Admin Dashboard
 *
 * Uses unique references (SEP-2026-DEMO01 .. SEP-2026-DEMO12) so re-running never creates duplicates.
 */

const DEMO_EXCHANGES = [
  // 4 COMPLETED exchanges (for reviews & completed counts)
  {
    reference: 'SEP-2026-DEMO01',
    sender: 'aarav.deshmukh@example.com',
    receiver: 'snehal.kulkarni@example.com',
    requestedTitle: 'UI/UX Design & Wireframing in Figma',
    offeredTitle: 'Core Java & Object-Oriented Programming',
    format: 'BOTH',
    schedule: 'Saturday mornings 10 AM – 12 PM',
    message: 'Hi Snehal! I would love to learn Figma wireframing and can teach you Core Java in return.',
    status: 'COMPLETED',
    senderCompleted: true,
    receiverCompleted: true,
  },
  {
    reference: 'SEP-2026-DEMO02',
    sender: 'aarav.deshmukh@example.com',
    receiver: 'prachi.joshi@example.com',
    requestedTitle: 'Spoken English & Campus Interview Preparation',
    offeredTitle: 'React.js Fundamentals with Vite & Tailwind',
    format: 'BOTH',
    schedule: 'Tue & Thu evenings 6:30 PM',
    message: 'Hi Prachi, preparing for final-year campus interviews and would love mock practice sessions.',
    status: 'COMPLETED',
    senderCompleted: true,
    receiverCompleted: true,
  },
  {
    reference: 'SEP-2026-DEMO03',
    sender: 'omkar.ingle@example.com',
    receiver: 'rohan.meshram@example.com',
    requestedTitle: 'Acoustic Guitar Chords & Strumming',
    offeredTitle: 'Python Scripting & Automation Basics',
    format: 'IN_PERSON',
    schedule: 'Sunday evenings in Wardha',
    message: 'Hey Rohan, I live near Bachelor Road and would love to learn beginner acoustic guitar.',
    status: 'COMPLETED',
    senderCompleted: true,
    receiverCompleted: true,
  },
  {
    reference: 'SEP-2026-DEMO04',
    sender: 'neha.chavan@example.com',
    receiver: 'tanvi.bhosale@example.com',
    requestedTitle: 'Responsive CSS & Tailwind Layouts',
    offeredTitle: 'Canva & Illustrator for Social Media Posters',
    format: 'ONLINE',
    schedule: 'Sunday 5–7 PM',
    message: 'Hi Tanvi, I want to learn how to convert my designs into clean Tailwind CSS.',
    status: 'COMPLETED',
    senderCompleted: true,
    receiverCompleted: true,
  },

  // 2 IN_PROGRESS exchanges
  {
    reference: 'SEP-2026-DEMO05',
    sender: 'omkar.ingle@example.com',
    receiver: 'vaishnavi.wankhede@example.com',
    requestedTitle: 'Beginner Yoga & Morning Pranayama',
    offeredTitle: 'SQL & MySQL Query Practice for Beginners',
    format: 'IN_PERSON',
    schedule: 'Weekday mornings 6:30 AM',
    message: 'Looking to start a consistent morning yoga routine in Wardha.',
    status: 'IN_PROGRESS',
    senderCompleted: false,
    receiverCompleted: false,
  },
  {
    reference: 'SEP-2026-DEMO06',
    sender: 'aditya.jadhav@example.com',
    receiver: 'aarav.deshmukh@example.com',
    requestedTitle: 'React.js Fundamentals with Vite & Tailwind',
    offeredTitle: 'C++ & Data Structures for Placements',
    format: 'ONLINE',
    schedule: 'Weekends 7 PM',
    message: 'Hi Aarav, building my final-year project in React and happy to help with C++ DSA in return.',
    status: 'IN_PROGRESS',
    senderCompleted: false,
    receiverCompleted: false,
  },

  // 2 ACCEPTED exchanges
  {
    reference: 'SEP-2026-DEMO07',
    sender: 'siddharth.pande@example.com',
    receiver: 'kunal.patwardhan@example.com',
    requestedTitle: 'DSLR & Mirrorless Camera Fundamentals',
    offeredTitle: 'Node.js, Express & REST API Design',
    format: 'ONLINE',
    schedule: 'Saturday mornings',
    message: 'Recently bought a mirrorless camera and would love to learn manual mode basics.',
    status: 'ACCEPTED',
    senderCompleted: false,
    receiverCompleted: false,
  },
  {
    reference: 'SEP-2026-DEMO08',
    sender: 'yash.sawant@example.com',
    receiver: 'omkar.ingle@example.com',
    requestedTitle: 'Python Scripting & Automation Basics',
    offeredTitle: 'Tally Prime & Basic Bookkeeping',
    format: 'ONLINE',
    schedule: 'Sunday mornings',
    message: 'Want to automate repetitive Excel reports using Python.',
    status: 'ACCEPTED',
    senderCompleted: false,
    receiverCompleted: false,
  },

  // 2 PENDING exchanges (one incoming to Aarav, one outgoing from Aarav)
  {
    reference: 'SEP-2026-DEMO09',
    sender: 'snehal.kulkarni@example.com',
    receiver: 'aarav.deshmukh@example.com',
    requestedTitle: 'React.js Fundamentals with Vite & Tailwind',
    offeredTitle: 'Portfolio & Resume Layout Design',
    format: 'ONLINE',
    schedule: 'Weekday evenings after 7 PM',
    message: 'Hi Aarav! Now that we finished Figma/Java, would you be up for a React + portfolio review swap?',
    status: 'PENDING',
    senderCompleted: false,
    receiverCompleted: false,
  },
  {
    reference: 'SEP-2026-DEMO10',
    sender: 'aarav.deshmukh@example.com',
    receiver: 'siddharth.pande@example.com',
    requestedTitle: 'Node.js, Express & REST API Design',
    offeredTitle: 'Core Java & Object-Oriented Programming',
    format: 'ONLINE',
    schedule: 'Saturday evenings',
    message: 'Hi Siddharth, would love a code review and Express middleware tips for my portfolio project.',
    status: 'PENDING',
    senderCompleted: false,
    receiverCompleted: false,
  },

  // 1 REJECTED and 1 CANCELLED
  {
    reference: 'SEP-2026-DEMO11',
    sender: 'rohan.meshram@example.com',
    receiver: 'meera.nair@example.com',
    requestedTitle: 'SEO & Content Marketing Fundamentals',
    offeredTitle: 'Beginner Tabla & Rhythm Basics',
    format: 'ONLINE',
    schedule: 'Weekday afternoons',
    message: 'Would like to learn SEO for promoting local music classes.',
    status: 'REJECTED',
    senderCompleted: false,
    receiverCompleted: false,
  },
  {
    reference: 'SEP-2026-DEMO12',
    sender: 'pooja.shinde@example.com',
    receiver: 'prachi.joshi@example.com',
    requestedTitle: 'Spoken English & Campus Interview Preparation',
    offeredTitle: 'Eggless Home Baking & Sponge Cakes',
    format: 'ONLINE',
    schedule: 'Sunday mornings',
    message: 'Looking for spoken English practice; will reschedule next month.',
    status: 'CANCELLED',
    senderCompleted: false,
    receiverCompleted: false,
  },
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const [users] = await queryInterface.sequelize.query('SELECT id, email FROM users');
    const [listings] = await queryInterface.sequelize.query('SELECT id, user_id, title FROM skill_listings');

    const userIdByEmail = Object.fromEntries(users.map((u) => [u.email, u.id]));
    const findSkillId = (ownerEmail, title) => {
      const uid = userIdByEmail[ownerEmail];
      const found = listings.find((l) => l.user_id === uid && l.title === title);
      return found ? found.id : null;
    };

    // 1. Exchange requests (unique reference -> ignoreDuplicates)
    const exchangeRows = DEMO_EXCHANGES.map((ex) => {
      const senderId = userIdByEmail[ex.sender];
      const receiverId = userIdByEmail[ex.receiver];
      const requestedSkillId = findSkillId(ex.receiver, ex.requestedTitle);
      const offeredSkillId = ex.offeredTitle ? findSkillId(ex.sender, ex.offeredTitle) : null;
      if (!senderId || !receiverId || !requestedSkillId) return null;

      return {
        reference: ex.reference,
        sender_id: senderId,
        receiver_id: receiverId,
        requested_skill_id: requestedSkillId,
        offered_skill_id: offeredSkillId,
        message: ex.message,
        preferred_format: ex.format,
        preferred_schedule: ex.schedule,
        status: ex.status,
        sender_completed: ex.senderCompleted,
        receiver_completed: ex.receiverCompleted,
        responded_at: ex.status !== 'PENDING' ? now : null,
        completed_at: ex.status === 'COMPLETED' ? now : null,
        created_at: now,
        updated_at: now,
      };
    }).filter(Boolean);

    if (exchangeRows.length > 0) {
      await queryInterface.bulkInsert('exchange_requests', exchangeRows, { ignoreDuplicates: true });
    }

    const [exRows] = await queryInterface.sequelize.query(
      'SELECT id, reference, sender_id, receiver_id FROM exchange_requests WHERE reference LIKE "SEP-2026-DEMO%"'
    );
    const exByRef = Object.fromEntries(exRows.map((r) => [r.reference, r]));

    // Helper for future dates so upcoming sessions stay upcoming
    const daysFromNow = (days) => {
      const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      return d.toISOString().slice(0, 10);
    };

    // 2. Scheduled & completed sessions (skip if already seeded for that exchange)
    const [existingSessions] = await queryInterface.sequelize.query(
      'SELECT DISTINCT exchange_id FROM exchange_sessions'
    );
    const seededSessionExIds = new Set(existingSessions.map((r) => r.exchange_id));

    const sessionDefs = [
      ['SEP-2026-DEMO01', daysFromNow(-14), '10:00:00', '11:30:00', 'IN_PERSON', 'Civil Lines Cafe, Wardha', 'Figma frames, auto-layout & Java OOP classes', 'COMPLETED'],
      ['SEP-2026-DEMO02', daysFromNow(-10), '18:30:00', '19:30:00', 'ONLINE', 'Google Meet link shared in chat', 'Mock HR interview round & feedback', 'COMPLETED'],
      ['SEP-2026-DEMO05', daysFromNow(2), '06:30:00', '07:30:00', 'IN_PERSON', 'Sindi Meghe Park, Wardha', 'Beginner Surya Namaskar & breathing posture', 'SCHEDULED'],
      ['SEP-2026-DEMO05', daysFromNow(5), '19:00:00', '20:00:00', 'ONLINE', 'Zoom link to be shared', 'MySQL SELECT and JOIN practice', 'SCHEDULED'],
      ['SEP-2026-DEMO06', daysFromNow(3), '19:00:00', '20:30:00', 'ONLINE', 'Jitsi room: sep-react-dsa', 'React Hooks & C++ recursion walkthrough', 'SCHEDULED'],
      ['SEP-2026-DEMO07', daysFromNow(4), '10:00:00', '11:00:00', 'ONLINE', 'Online screen share', 'Exposure triangle & Express error handling', 'SCHEDULED'],
    ];

    const sessionsToInsert = sessionDefs
      .filter(([ref]) => exByRef[ref] && !seededSessionExIds.has(exByRef[ref].id))
      .map(([ref, sessionDate, startTime, endTime, format, locationOrLink, agenda, status]) => ({
        exchange_id: exByRef[ref].id,
        created_by: exByRef[ref].sender_id,
        session_date: sessionDate,
        start_time: startTime,
        end_time: endTime,
        format,
        location_or_link: locationOrLink,
        agenda,
        status,
        created_at: now,
        updated_at: now,
      }));

    if (sessionsToInsert.length > 0) {
      await queryInterface.bulkInsert('exchange_sessions', sessionsToInsert);
    }

    // 3. Messages (skip if already seeded for that exchange)
    const [existingMsgs] = await queryInterface.sequelize.query('SELECT DISTINCT exchange_id FROM messages');
    const seededMsgExIds = new Set(existingMsgs.map((r) => r.exchange_id));

    const messageDefs = [
      ['SEP-2026-DEMO01', 'aarav.deshmukh@example.com', 'Hi Snehal, thanks for accepting! Shall we meet Saturday morning at 10 AM in Civil Lines?'],
      ['SEP-2026-DEMO01', 'snehal.kulkarni@example.com', 'Sounds great Aarav. Please install Figma desktop beforehand and bring your laptop.'],
      ['SEP-2026-DEMO05', 'omkar.ingle@example.com', 'Hi Vaishnavi, excited for our morning yoga session on Wednesday!'],
      ['SEP-2026-DEMO05', 'vaishnavi.wankhede@example.com', 'Welcome Omkar! Bring a yoga mat and water bottle. Looking forward to the SQL session too.'],
      ['SEP-2026-DEMO06', 'aditya.jadhav@example.com', 'Hey Aarav, I have set up a sample Vite project so we can dive straight into React Hooks.'],
      ['SEP-2026-DEMO06', 'aarav.deshmukh@example.com', 'Awesome Aditya! I also picked 5 linked-list problems for our C++ half.'],
      ['SEP-2026-DEMO07', 'siddharth.pande@example.com', 'Hi Kunal, thanks for accepting. Saturday 10 AM works well for me.'],
      ['SEP-2026-DEMO07', 'kunal.patwardhan@example.com', 'Great, keep your camera battery charged and we will test shutter speed live.'],
      ['SEP-2026-DEMO09', 'snehal.kulkarni@example.com', 'Let me know if weekday evenings work for the React + portfolio swap!'],
      ['SEP-2026-DEMO10', 'aarav.deshmukh@example.com', 'Hi Siddharth, no rush—whenever you have an hour this weekend works for me.'],
    ];

    const msgsToInsert = messageDefs
      .filter(([ref, senderEmail]) => exByRef[ref] && userIdByEmail[senderEmail] && !seededMsgExIds.has(exByRef[ref].id))
      .map(([ref, senderEmail, body], idx) => ({
        exchange_id: exByRef[ref].id,
        sender_id: userIdByEmail[senderEmail],
        body,
        read_at: idx < 6 ? now : null,
        created_at: new Date(Date.now() - (10 - idx) * 60000),
        updated_at: now,
      }));

    if (msgsToInsert.length > 0) {
      await queryInterface.bulkInsert('messages', msgsToInsert);
    }

    // 4. Reviews on completed exchanges (unique exchange_id + reviewer_id -> ignoreDuplicates)
    const reviewDefs = [
      ['SEP-2026-DEMO01', 'aarav.deshmukh@example.com', 'snehal.kulkarni@example.com', 5, 'Snehal explained Figma auto-layout and hierarchy so clearly. My portfolio UI improved immediately.'],
      ['SEP-2026-DEMO01', 'snehal.kulkarni@example.com', 'aarav.deshmukh@example.com', 5, 'Aarav is a very patient Java teacher. We built a working mini project in two sessions!'],
      ['SEP-2026-DEMO02', 'aarav.deshmukh@example.com', 'prachi.joshi@example.com', 5, 'Prachi gave honest, practical feedback on my mock interview answers. Really boosted my confidence.'],
      ['SEP-2026-DEMO02', 'prachi.joshi@example.com', 'aarav.deshmukh@example.com', 4, 'Clear introduction to React components and routing.'],
      ['SEP-2026-DEMO03', 'omkar.ingle@example.com', 'rohan.meshram@example.com', 5, 'Rohan made chord transitions feel achievable from day one. Great local teacher in Wardha.'],
      ['SEP-2026-DEMO03', 'rohan.meshram@example.com', 'omkar.ingle@example.com', 5, 'Omkar helped me automate my student attendance sheet in Python. Super useful!'],
      ['SEP-2026-DEMO04', 'neha.chavan@example.com', 'tanvi.bhosale@example.com', 5, 'Tanvi broke down Tailwind responsive grids cleanly. Loved the exchange.'],
    ];

    const reviewsToInsert = reviewDefs
      .filter(([ref, r1, r2]) => exByRef[ref] && userIdByEmail[r1] && userIdByEmail[r2])
      .map(([ref, reviewerEmail, revieweeEmail, rating, comment]) => ({
        exchange_id: exByRef[ref].id,
        reviewer_id: userIdByEmail[reviewerEmail],
        reviewee_id: userIdByEmail[revieweeEmail],
        rating,
        comment,
        status: 'VISIBLE',
        created_at: now,
        updated_at: now,
      }));

    if (reviewsToInsert.length > 0) {
      await queryInterface.bulkInsert('reviews', reviewsToInsert, { ignoreDuplicates: true });
    }

    // 5. Notifications (only insert if notifications table is currently empty to stay repeatable)
    const [notifCountRows] = await queryInterface.sequelize.query('SELECT COUNT(*) AS cnt FROM notifications');
    if (Number(notifCountRows[0].cnt) === 0) {
      const notifDefs = [
        ['aarav.deshmukh@example.com', 'EXCHANGE_REQUESTED', 'New skill exchange request', 'Snehal Kulkarni requested to learn "React.js Fundamentals with Vite & Tailwind" (SEP-2026-DEMO09).', '/dashboard/exchanges?tab=incoming', false],
        ['aarav.deshmukh@example.com', 'SESSION_SCHEDULED', 'Learning session scheduled', 'Aditya Jadhav scheduled a session for React Hooks & C++ DSA (SEP-2026-DEMO06).', '/dashboard/sessions', false],
        ['aarav.deshmukh@example.com', 'NEW_REVIEW', 'You received a new review', 'Snehal Kulkarni rated your exchange 5/5.', '/dashboard/reviews', true],
        ['snehal.kulkarni@example.com', 'NEW_REVIEW', 'You received a new review', 'Aarav Deshmukh rated your exchange 5/5.', '/dashboard/reviews', true],
        ['siddharth.pande@example.com', 'EXCHANGE_REQUESTED', 'New skill exchange request', 'Aarav Deshmukh requested to learn "Node.js, Express & REST API Design" (SEP-2026-DEMO10).', '/dashboard/exchanges?tab=incoming', false],
        ['vaishnavi.wankhede@example.com', 'SESSION_SCHEDULED', 'Learning session scheduled', 'Omkar Ingle scheduled a morning yoga session (SEP-2026-DEMO05).', '/dashboard/sessions', false],
      ];

      await queryInterface.bulkInsert(
        'notifications',
        notifDefs
          .filter(([email]) => userIdByEmail[email])
          .map(([email, type, title, message, link, isRead]) => ({
            user_id: userIdByEmail[email],
            type,
            title,
            message,
            link,
            is_read: isRead,
            created_at: now,
            updated_at: now,
          }))
      );
    }

    // 6. Moderation reports for Admin Dashboard (only insert if reports table is empty)
    const [reportCountRows] = await queryInterface.sequelize.query('SELECT COUNT(*) AS cnt FROM reports');
    if (Number(reportCountRows[0].cnt) === 0) {
      const adminId = userIdByEmail['admin@skillexchange.local'];
      const sampleListingId = findSkillId('meera.nair@example.com', 'SEO & Content Marketing Fundamentals');

      await queryInterface.bulkInsert('reports', [
        {
          reporter_id: userIdByEmail['rohan.meshram@example.com'],
          reported_user_id: userIdByEmail['meera.nair@example.com'],
          skill_listing_id: sampleListingId,
          reason: 'Inaccurate or misleading listing',
          details: 'The availability note mentioned weekday afternoons, which was not actually available.',
          status: 'OPEN',
          created_at: now,
          updated_at: now,
        },
        {
          reporter_id: userIdByEmail['prachi.joshi@example.com'],
          reported_user_id: userIdByEmail['pooja.shinde@example.com'],
          reason: 'No-show or uncooperative partner',
          details: 'Session had to be rescheduled twice due to connectivity issues.',
          status: 'OPEN',
          created_at: now,
          updated_at: now,
        },
        {
          reporter_id: userIdByEmail['aarav.deshmukh@example.com'],
          reported_user_id: userIdByEmail['omkar.ingle@example.com'],
          reason: 'Other',
          details: 'Accidental test report — resolved after confirming everything is fine.',
          status: 'RESOLVED',
          admin_note: 'Verified with both members; no policy violation.',
          resolved_by: adminId,
          resolved_at: now,
          created_at: now,
          updated_at: now,
        },
      ]);
    }
  },

  async down(queryInterface) {
    const [exRows] = await queryInterface.sequelize.query(
      'SELECT id FROM exchange_requests WHERE reference LIKE "SEP-2026-DEMO%"'
    );
    const ids = exRows.map((r) => r.id);
    if (!ids.length) return;

    await queryInterface.sequelize.query('DELETE FROM reviews WHERE exchange_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM messages WHERE exchange_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM exchange_sessions WHERE exchange_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM exchange_requests WHERE id IN (:ids)', { replacements: { ids } });
  },
};
