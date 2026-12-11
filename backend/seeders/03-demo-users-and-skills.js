'use strict';

const bcrypt = require('bcrypt');

/**
 * Repeatable demo seeder:
 *  - 1 Admin account
 *  - 18 Regular users across all 12 Maharashtra cities (6 in Wardha, the default hub)
 *  - 36 Offered skill listings (12+ in Wardha, mix of Online / In-person / Both)
 *  - 26 Wanted skill entries
 *
 * Safe to run multiple times without creating duplicate records.
 */

const DEMO_USERS = [
  // --- Admin ---
  {
    name: 'Platform Administrator',
    email: 'admin@skillexchange.local',
    role: 'ADMIN',
    city: 'wardha',
    locality: 'Civil Lines',
    headline: 'Skill Exchange Platform Administrator',
    bio: 'Manages community guidelines, categories, and moderation for Skill Exchange Platform.',
    languages: ['English', 'Marathi', 'Hindi'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Community moderation and platform support.',
  },

  // --- Wardha (6 users — primary location) ---
  {
    name: 'Aarav Deshmukh',
    email: 'aarav.deshmukh@example.com',
    city: 'wardha',
    locality: 'Ramnagar',
    headline: 'Final-year CSE student & Java/React builder',
    bio: 'Computer Science student in Wardha who enjoys teaching Core Java and React basics through small hands-on projects.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Looking to learn UI/UX design in Figma and spoken English fluency for interviews.',
  },
  {
    name: 'Snehal Kulkarni',
    email: 'snehal.kulkarni@example.com',
    city: 'wardha',
    locality: 'Civil Lines',
    headline: 'UI/UX Designer & Figma Mentor',
    bio: 'Freelance interface designer from Civil Lines, Wardha. Happy to guide beginners through wireframing, Figma components, and clean layouts.',
    languages: ['Marathi', 'English', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn Core Java and basic web development to collaborate better with developers.',
  },
  {
    name: 'Rohan Meshram',
    email: 'rohan.meshram@example.com',
    city: 'wardha',
    locality: 'Arvi Naka',
    headline: 'Classical Tabla & Acoustic Guitar Instructor',
    bio: 'Practising tabla for 9 years and acoustic guitar for 5 years. Teach beginners step-by-step with rhythm exercises.',
    languages: ['Marathi', 'Hindi'],
    preferredFormat: 'IN_PERSON',
    availability: ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Would love to learn basic video/photo editing and digital marketing for my music workshops.',
  },
  {
    name: 'Prachi Joshi',
    email: 'prachi.joshi@example.com',
    city: 'wardha',
    locality: 'Sewagram',
    headline: 'English Communication & Interview Coach',
    bio: 'MA English graduate helping college students build confidence in spoken English, group discussions, and campus interviews.',
    languages: ['English', 'Marathi', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_MORNINGS', 'WEEKDAY_EVENINGS'],
    learningPreferences: 'Interested in learning Python basics and home baking.',
  },
  {
    name: 'Omkar Ingle',
    email: 'omkar.ingle@example.com',
    city: 'wardha',
    locality: 'Bachelor Road',
    headline: 'Python, SQL & Data Analysis Enthusiast',
    bio: 'Data analyst working remotely from Wardha. Enjoy breaking down SQL queries, Excel dashboards, and Python scripting for beginners.',
    languages: ['Marathi', 'English', 'Hindi'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Want to learn acoustic guitar and morning yoga routines.',
  },
  {
    name: 'Vaishnavi Wankhede',
    email: 'vaishnavi.wankhede@example.com',
    city: 'wardha',
    locality: 'Sindi Meghe',
    headline: 'Vidarbha Home Cook & Certified Yoga Practitioner',
    bio: 'Passionate about traditional Vidarbha cooking, healthy meal prep, and beginner-friendly pranayama and yoga.',
    languages: ['Marathi', 'Hindi'],
    preferredFormat: 'IN_PERSON',
    availability: ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Want to learn Canva poster design and social media basics.',
  },

  // --- Nagpur (2 users) ---
  {
    name: 'Siddharth Pande',
    email: 'siddharth.pande@example.com',
    city: 'nagpur',
    locality: 'Dharampeth',
    headline: 'Full-Stack Node.js & Express Developer',
    bio: 'Backend developer based in Dharampeth, Nagpur. Happy to help students understand REST APIs, MySQL joins, and Git workflows.',
    languages: ['English', 'Marathi', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Looking to learn DSLR photography and basic German.',
  },
  {
    name: 'Neha Chavan',
    email: 'neha.chavan@example.com',
    city: 'nagpur',
    locality: 'Pratap Nagar',
    headline: 'Graphic Designer (Canva, Illustrator & Branding)',
    bio: 'Design posters, social media creatives, and clean slide decks for student clubs and local businesses.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn HTML/CSS and responsive web design.',
  },

  // --- Amravati (1 user) ---
  {
    name: 'Aniket Gawande',
    email: 'aniket.gawande@example.com',
    city: 'amravati',
    locality: 'Rajapeth',
    headline: 'Android & Flutter Mobile Developer',
    bio: 'Build practical Android and Flutter apps. Happy to guide beginners through their first mobile project.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Interested in public speaking and Tally accounting basics.',
  },

  // --- Pune (2 users) ---
  {
    name: 'Tanvi Bhosale',
    email: 'tanvi.bhosale@example.com',
    city: 'pune',
    locality: 'Kothrud',
    headline: 'Frontend Engineer & React Mentor',
    bio: 'Software engineer in Kothrud, Pune. Love teaching modern JavaScript, React Hooks, and Tailwind CSS.',
    languages: ['Marathi', 'English', 'Hindi'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn Hindustani classical vocals and Maharashtrian baking.',
  },
  {
    name: 'Kunal Patwardhan',
    email: 'kunal.patwardhan@example.com',
    city: 'pune',
    locality: 'Baner',
    headline: 'Street & Portrait Photographer',
    bio: 'Weekend photographer teaching camera exposure basics, framing, and Lightroom editing.',
    languages: ['Marathi', 'English', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKEND_MORNINGS'],
    learningPreferences: 'Looking to learn SQL and Excel data analysis.',
  },

  // --- Mumbai (1 user) ---
  {
    name: 'Meera Nair',
    email: 'meera.nair@example.com',
    city: 'mumbai',
    locality: 'Andheri West',
    headline: 'Digital Marketing & Content Strategy Specialist',
    bio: 'Work in performance marketing and SEO. Happy to teach social media planning, content writing, and analytics.',
    languages: ['English', 'Hindi', 'Marathi'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn UI/UX prototyping in Figma.',
  },

  // --- Thane (1 user) ---
  {
    name: 'Yash Sawant',
    email: 'yash.sawant@example.com',
    city: 'thane',
    locality: 'Naupada',
    headline: 'Commerce Graduate — Tally, Excel & Small Business Finance',
    bio: 'Help students and small shop owners get comfortable with Tally Prime, GST basics, and spreadsheet budgeting.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Want to learn Python automation for Excel.',
  },

  // --- Nashik (1 user) ---
  {
    name: 'Shruti Patil',
    email: 'shruti.patil@example.com',
    city: 'nashik',
    locality: 'College Road',
    headline: 'German (A1–A2) & Marathi Language Tutor',
    bio: 'Completed Goethe B2 certification. Teach conversational German for beginners and Marathi reading/writing.',
    languages: ['Marathi', 'English', 'Hindi'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_MORNINGS', 'WEEKDAY_EVENINGS'],
    learningPreferences: 'Interested in mobile photography and baking.',
  },

  // --- Chhatrapati Sambhajinagar (1 user) ---
  {
    name: 'Aditya Jadhav',
    email: 'aditya.jadhav@example.com',
    city: 'chhatrapati-sambhajinagar',
    locality: 'CIDCO',
    headline: 'C++ & Data Structures Mentor for Engineering Students',
    bio: 'Help second and third-year engineering students build strong fundamentals in C++, recursion, and DSA.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn React frontend development.',
  },

  // --- Kolhapur (1 user) ---
  {
    name: 'Pooja Shinde',
    email: 'pooja.shinde@example.com',
    city: 'kolhapur',
    locality: 'Rajarampuri',
    headline: 'Home Baker & Traditional Kolhapuri Cooking',
    bio: 'Teach eggless cakes, sourdough basics, and authentic Kolhapuri spice blends.',
    languages: ['Marathi', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'],
    learningPreferences: 'Want to learn spoken English and Instagram reels photography.',
  },

  // --- Solapur (1 user) ---
  {
    name: 'Nikhil Birajdar',
    email: 'nikhil.birajdar@example.com',
    city: 'solapur',
    locality: 'Hotgi Road',
    headline: 'Engineering Mathematics & Aptitude Tutor',
    bio: 'Teach quantitative aptitude, logical reasoning, and GATE/campus placement maths.',
    languages: ['Marathi', 'Hindi', 'English', 'Kannada'],
    preferredFormat: 'ONLINE',
    availability: ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Looking to learn Node.js backend development.',
  },

  // --- Akola (1 user) ---
  {
    name: 'Dipali Kale',
    email: 'dipali.kale@example.com',
    city: 'akola',
    locality: 'Jathar Peth',
    headline: 'Hindustani Classical Vocals & Harmonium',
    bio: 'Visharad in Hindustani classical music. Teach basic ragas, voice culture, and harmonium accompaniment.',
    languages: ['Marathi', 'Hindi'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Want to learn basic Excel and graphic design.',
  },

  // --- Yavatmal (1 user) ---
  {
    name: 'Saurabh Rathod',
    email: 'saurabh.rathod@example.com',
    city: 'yavatmal',
    locality: 'Darwha Road',
    headline: 'Strength Training, Running & Calisthenics',
    bio: 'Amateur marathon runner and fitness coach helping beginners build sustainable home workout routines.',
    languages: ['Marathi', 'Hindi', 'English'],
    preferredFormat: 'BOTH',
    availability: ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'],
    learningPreferences: 'Want to learn web development and interview communication.',
  },
];

// 36 offered skill listings (12 in Wardha + 24 across the other 11 Maharashtra cities)
const OFFERED_SKILLS = [
  // Wardha (12 skills)
  ['aarav.deshmukh@example.com', 'programming-and-development', 'Core Java & Object-Oriented Programming', 'Learn Java from variables and loops through classes, inheritance, collections, and mini console projects. Ideal for college students preparing for lab exams or internships.', 'ADVANCED', 'BOTH', 'English', 'wardha', 'Ramnagar', ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'], 'Sat-Sun mornings or Tue/Thu evenings'],
  ['aarav.deshmukh@example.com', 'web-development', 'React.js Fundamentals with Vite & Tailwind', 'Build clean, component-based React applications using functional components, Hooks, React Router, and Tailwind CSS.', 'INTERMEDIATE', 'ONLINE', 'English', 'wardha', 'Ramnagar', ['WEEKDAY_EVENINGS'], 'Weekday evenings after 7 PM'],
  ['snehal.kulkarni@example.com', 'ui-ux-design', 'UI/UX Design & Wireframing in Figma', 'Hands-on sessions covering user flows, wireframes, typography hierarchy, auto-layout, and reusable design systems in Figma.', 'EXPERT', 'BOTH', 'English', 'wardha', 'Civil Lines', ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'], 'Flexible on weekends'],
  ['snehal.kulkarni@example.com', 'graphic-design', 'Portfolio & Resume Layout Design', 'Design clean, readable resumes and project case studies without clutter using Figma or Canva.', 'ADVANCED', 'ONLINE', 'Marathi', 'wardha', 'Civil Lines', ['WEEKEND_EVENINGS'], 'Sunday evenings'],
  ['rohan.meshram@example.com', 'music', 'Beginner Tabla & Rhythm Basics', 'Learn basic bols, Teen Taal, hand posture, and rhythmic clarity through structured practice sessions in Wardha.', 'EXPERT', 'IN_PERSON', 'Marathi', 'wardha', 'Arvi Naka', ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'], 'Saturday & Sunday mornings'],
  ['rohan.meshram@example.com', 'music', 'Acoustic Guitar Chords & Strumming', 'Start from tuning and open chords to strumming popular Hindi and Marathi acoustic songs smoothly.', 'ADVANCED', 'IN_PERSON', 'Hindi', 'wardha', 'Arvi Naka', ['WEEKEND_EVENINGS'], 'Weekend evenings at Arvi Naka'],
  ['prachi.joshi@example.com', 'communication', 'Spoken English & Campus Interview Preparation', 'Practise mock HR interviews, self-introductions, group discussions, and everyday English conversation in a supportive setting.', 'EXPERT', 'BOTH', 'English', 'wardha', 'Sewagram', ['WEEKDAY_MORNINGS', 'WEEKDAY_EVENINGS'], 'Mon-Fri mornings or evenings'],
  ['prachi.joshi@example.com', 'languages', 'Conversational Marathi for Non-Native Speakers', 'Practical day-to-day Marathi phrases, pronunciation, and reading Devanagari for students new to Maharashtra.', 'ADVANCED', 'ONLINE', 'Marathi', 'wardha', 'Sewagram', ['WEEKDAY_EVENINGS'], 'Weekday evenings'],
  ['omkar.ingle@example.com', 'data-science', 'SQL & MySQL Query Practice for Beginners', 'Master SELECT, JOINs, GROUP BY, subqueries, and database design using practical datasets and MySQL 8.', 'ADVANCED', 'ONLINE', 'English', 'wardha', 'Bachelor Road', ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'], 'Evenings 8–9:30 PM'],
  ['omkar.ingle@example.com', 'programming-and-development', 'Python Scripting & Automation Basics', 'Learn Python syntax, working with CSV/Excel files, and automating repetitive student or office tasks.', 'ADVANCED', 'ONLINE', 'Hindi', 'wardha', 'Bachelor Road', ['WEEKEND_MORNINGS'], 'Saturday mornings'],
  ['vaishnavi.wankhede@example.com', 'cooking', 'Traditional Vidarbha Home Cooking', 'Learn authentic Varhadi dishes, balanced everyday tiffin recipes, and spice roasting techniques.', 'EXPERT', 'IN_PERSON', 'Marathi', 'wardha', 'Sindi Meghe', ['WEEKEND_MORNINGS'], 'Sunday morning kitchen sessions'],
  ['vaishnavi.wankhede@example.com', 'fitness', 'Beginner Yoga & Morning Pranayama', 'Guided stretching, Surya Namaskar, and breathing exercises to improve posture and focus.', 'ADVANCED', 'IN_PERSON', 'Marathi', 'wardha', 'Sindi Meghe', ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'], '6:30–7:30 AM'],

  // Nagpur (4 skills)
  ['siddharth.pande@example.com', 'web-development', 'Node.js, Express & REST API Design', 'Build structured Express backends with middleware, JWT authentication, Sequelize ORM, and proper error handling.', 'EXPERT', 'BOTH', 'English', 'nagpur', 'Dharampeth', ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'], 'Weekends'],
  ['siddharth.pande@example.com', 'programming-and-development', 'Git, GitHub & Collaborative Workflows', 'Learn branching, pull requests, resolving merge conflicts, and maintaining a clean portfolio repository.', 'ADVANCED', 'ONLINE', 'English', 'nagpur', 'Dharampeth', ['WEEKEND_EVENINGS'], 'Sunday evenings'],
  ['neha.chavan@example.com', 'graphic-design', 'Canva & Illustrator for Social Media Posters', 'Create balanced event posters, club announcements, and clean brand kits using typography and grid alignment.', 'ADVANCED', 'ONLINE', 'Hindi', 'nagpur', 'Pratap Nagar', ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'], 'Mon/Wed/Fri evenings'],
  ['neha.chavan@example.com', 'ui-ux-design', 'Presentation & Pitch Deck Design', 'Turn dense college project slides into clear visual presentations that are easy to follow.', 'INTERMEDIATE', 'ONLINE', 'English', 'nagpur', 'Pratap Nagar', ['WEEKEND_EVENINGS'], 'Weekends'],

  // Amravati (2 skills)
  ['aniket.gawande@example.com', 'mobile-app-development', 'Flutter Cross-Platform App Basics', 'Build your first Android and iOS app with Flutter widgets, state management, and REST API integration.', 'ADVANCED', 'BOTH', 'English', 'amravati', 'Rajapeth', ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'], 'Sat mornings or weekday evenings'],
  ['aniket.gawande@example.com', 'mobile-app-development', 'Android Studio & Kotlin Starter Guide', 'Understand Activities, Layouts, RecyclerView, and local storage for college mini-projects.', 'INTERMEDIATE', 'ONLINE', 'Marathi', 'amravati', 'Rajapeth', ['WEEKEND_MORNINGS'], 'Sunday mornings'],

  // Pune (4 skills)
  ['tanvi.bhosale@example.com', 'web-development', 'Modern JavaScript (ES6+) Deep Dive', 'Master closures, promises, async/await, array methods, and DOM manipulation through practical coding drills.', 'EXPERT', 'ONLINE', 'English', 'pune', 'Kothrud', ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'], 'Saturday & Sunday'],
  ['tanvi.bhosale@example.com', 'web-development', 'Responsive CSS & Tailwind Layouts', 'Build mobile-first responsive pages using Flexbox, CSS Grid, and Tailwind utility patterns.', 'ADVANCED', 'ONLINE', 'Marathi', 'pune', 'Kothrud', ['WEEKEND_EVENINGS'], 'Sunday 5–7 PM'],
  ['kunal.patwardhan@example.com', 'photography', 'DSLR & Mirrorless Camera Fundamentals', 'Understand aperture, shutter speed, ISO, natural lighting, and composition on practical photo walks.', 'EXPERT', 'BOTH', 'English', 'pune', 'Baner', ['WEEKEND_MORNINGS'], 'Saturday morning photo walks'],
  ['kunal.patwardhan@example.com', 'photography', 'Mobile Photography & Lightroom Editing', 'Capture sharper portraits and street photos on any smartphone and edit colour tones naturally.', 'ADVANCED', 'ONLINE', 'Hindi', 'pune', 'Baner', ['WEEKEND_MORNINGS'], 'Sunday mornings'],

  // Mumbai (2 skills)
  ['meera.nair@example.com', 'marketing', 'SEO & Content Marketing Fundamentals', 'Learn keyword research, on-page SEO, blog structure, and measuring website traffic without paid ads.', 'EXPERT', 'ONLINE', 'English', 'mumbai', 'Andheri West', ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'], 'Tue/Thu evenings'],
  ['meera.nair@example.com', 'communication', 'Technical & Blog Writing for Developers', 'Write clear README files, project case studies, and portfolio articles that stand out to recruiters.', 'ADVANCED', 'ONLINE', 'English', 'mumbai', 'Andheri West', ['WEEKEND_EVENINGS'], 'Saturday evenings'],

  // Thane (2 skills)
  ['yash.sawant@example.com', 'business', 'Tally Prime & Basic Bookkeeping', 'Learn vouchers, ledgers, GST invoicing basics, and balance sheets for commerce students and small businesses.', 'ADVANCED', 'BOTH', 'Marathi', 'thane', 'Naupada', ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'], 'Weekday evenings'],
  ['yash.sawant@example.com', 'data-science', 'Excel Formulas, Pivot Tables & Budgeting', 'Practical Excel skills including VLOOKUP/XLOOKUP, conditional formatting, and clean monthly trackers.', 'ADVANCED', 'ONLINE', 'Hindi', 'thane', 'Naupada', ['WEEKEND_MORNINGS'], 'Sunday mornings'],

  // Nashik (2 skills)
  ['shruti.patil@example.com', 'languages', 'German A1 Beginner Conversation', 'Learn German pronunciation, everyday greetings, sentence structure, and Goethe A1 exam preparation.', 'ADVANCED', 'ONLINE', 'English', 'nashik', 'College Road', ['WEEKDAY_MORNINGS', 'WEEKDAY_EVENINGS'], 'Mon-Thu evenings'],
  ['shruti.patil@example.com', 'academics', 'Study Planning & Note-Taking Systems', 'Build structured revision timetables and concise notes for semester and language exams.', 'INTERMEDIATE', 'ONLINE', 'Marathi', 'nashik', 'College Road', ['WEEKDAY_MORNINGS'], 'Weekday mornings'],

  // Chhatrapati Sambhajinagar (2 skills)
  ['aditya.jadhav@example.com', 'programming-and-development', 'C++ & Data Structures for Placements', 'Step-by-step practice on arrays, linked lists, stacks, queues, trees, and time complexity analysis.', 'ADVANCED', 'BOTH', 'English', 'chhatrapati-sambhajinagar', 'CIDCO', ['WEEKDAY_EVENINGS', 'WEEKEND_EVENINGS'], 'Evenings 7–9 PM'],
  ['aditya.jadhav@example.com', 'academics', 'Computer Networks & Operating Systems Revision', 'Clear conceptual walkthroughs of OS scheduling, deadlocks, TCP/IP, and HTTP for viva and interviews.', 'INTERMEDIATE', 'ONLINE', 'Hindi', 'chhatrapati-sambhajinagar', 'CIDCO', ['WEEKEND_EVENINGS'], 'Weekends'],

  // Kolhapur (2 skills)
  ['pooja.shinde@example.com', 'cooking', 'Eggless Home Baking & Sponge Cakes', 'Bake soft eggless cakes, cookies, and homemade frosting using a regular OTG or pressure cooker.', 'EXPERT', 'BOTH', 'Marathi', 'kolhapur', 'Rajarampuri', ['WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'], 'Saturday afternoons'],
  ['pooja.shinde@example.com', 'cooking', 'Authentic Kolhapuri Masala & Curries', 'Learn spice proportions, roasting, and preparing traditional Kolhapuri recipes from scratch.', 'EXPERT', 'IN_PERSON', 'Marathi', 'kolhapur', 'Rajarampuri', ['WEEKEND_MORNINGS'], 'Sunday mornings'],

  // Solapur (2 skills)
  ['nikhil.birajdar@example.com', 'academics', 'Quantitative Aptitude for Campus Placements', 'Cover percentages, probability, permutations, time & work, and speed-solving shortcuts for placement tests.', 'EXPERT', 'ONLINE', 'English', 'solapur', 'Hotgi Road', ['WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS'], 'Weekday evenings'],
  ['nikhil.birajdar@example.com', 'academics', 'Engineering Mathematics (Matrices & Calculus)', 'Clear step-by-step explanations for first and second-year engineering maths topics.', 'ADVANCED', 'ONLINE', 'Hindi', 'solapur', 'Hotgi Road', ['WEEKEND_MORNINGS'], 'Saturday mornings'],

  // Akola (2 skills)
  ['dipali.kale@example.com', 'music', 'Hindustani Classical Vocals (Beginner)', 'Start with swar sadhana, alankars, and foundational ragas like Yaman and Bhupali.', 'EXPERT', 'BOTH', 'Marathi', 'akola', 'Jathar Peth', ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'], 'Morning sessions'],
  ['dipali.kale@example.com', 'music', 'Harmonium Basics for Singers', 'Learn scale selection, finger placement, and simple accompaniment on the harmonium.', 'ADVANCED', 'IN_PERSON', 'Hindi', 'akola', 'Jathar Peth', ['WEEKEND_MORNINGS'], 'Weekend mornings'],

  // Yavatmal (2 skills)
  ['saurabh.rathod@example.com', 'fitness', 'Home Bodyweight & Calisthenics Routine', 'Build strength and stamina with zero equipment through structured push, pull, and core progressions.', 'ADVANCED', 'BOTH', 'Hindi', 'yavatmal', 'Darwha Road', ['WEEKDAY_MORNINGS', 'WEEKEND_MORNINGS'], '6–7 AM'],
  ['saurabh.rathod@example.com', 'fitness', 'Beginner 5K Running Plan & Warm-Ups', 'Go from walking to running a comfortable 5K without knee or shin injuries.', 'ADVANCED', 'BOTH', 'Marathi', 'yavatmal', 'Darwha Road', ['WEEKEND_MORNINGS'], 'Weekend mornings'],
];

// 26 wanted skill entries (creates natural two-way matches for rule-based matching!)
const WANTED_SKILLS = [
  ['aarav.deshmukh@example.com', 'ui-ux-design', 'UI/UX Design in Figma', 'BOTH', 'Want to design cleaner layouts for my full-stack projects'],
  ['aarav.deshmukh@example.com', 'communication', 'Spoken English & Interview Prep', 'BOTH', 'Preparing for upcoming campus placements'],
  ['snehal.kulkarni@example.com', 'programming-and-development', 'Core Java Basics', 'BOTH', 'Want to understand backend fundamentals'],
  ['snehal.kulkarni@example.com', 'web-development', 'React.js Fundamentals', 'ONLINE', 'Interested in building my own design portfolio'],
  ['rohan.meshram@example.com', 'marketing', 'Digital Marketing for Music Workshops', 'ONLINE', 'Want to reach local learners'],
  ['rohan.meshram@example.com', 'photography', 'Mobile Photography & Video Editing', 'BOTH', 'For recording practice clips'],
  ['prachi.joshi@example.com', 'programming-and-development', 'Python Scripting Basics', 'ONLINE', 'Complete beginner'],
  ['prachi.joshi@example.com', 'cooking', 'Eggless Baking', 'ONLINE', 'Weekend hobby'],
  ['omkar.ingle@example.com', 'music', 'Acoustic Guitar Basics', 'IN_PERSON', 'Prefer weekend sessions in Wardha'],
  ['omkar.ingle@example.com', 'fitness', 'Morning Yoga & Pranayama', 'IN_PERSON', 'Looking for Wardha morning sessions'],
  ['vaishnavi.wankhede@example.com', 'graphic-design', 'Canva Poster Design', 'ONLINE', 'For sharing recipe cards'],
  ['vaishnavi.wankhede@example.com', 'marketing', 'Social Media Content Planning', 'ONLINE', 'Beginner level'],
  ['siddharth.pande@example.com', 'photography', 'DSLR Photography Basics', 'BOTH', 'Weekend hobby'],
  ['siddharth.pande@example.com', 'languages', 'German A1 Conversation', 'ONLINE', 'Planning higher studies'],
  ['neha.chavan@example.com', 'web-development', 'Responsive CSS & Tailwind', 'ONLINE', 'Want to turn Figma designs into code'],
  ['aniket.gawande@example.com', 'communication', 'Public Speaking & Interviews', 'ONLINE', 'Preparing for tech talks'],
  ['aniket.gawande@example.com', 'business', 'Tally & Bookkeeping Basics', 'ONLINE', 'For freelance invoicing'],
  ['tanvi.bhosale@example.com', 'music', 'Hindustani Classical Vocals', 'ONLINE', 'Weekend morning practice'],
  ['kunal.patwardhan@example.com', 'data-science', 'SQL & Excel Data Analysis', 'ONLINE', 'For work analytics'],
  ['meera.nair@example.com', 'ui-ux-design', 'Figma Wireframing', 'ONLINE', 'To prototype landing pages'],
  ['yash.sawant@example.com', 'programming-and-development', 'Python Automation for Excel', 'ONLINE', 'Automating monthly reports'],
  ['shruti.patil@example.com', 'photography', 'Mobile Photography', 'ONLINE', 'Travel and portrait basics'],
  ['aditya.jadhav@example.com', 'web-development', 'React.js Frontend Development', 'ONLINE', 'Building final-year project'],
  ['pooja.shinde@example.com', 'communication', 'Spoken English Fluency', 'ONLINE', 'Everyday conversation'],
  ['nikhil.birajdar@example.com', 'web-development', 'Node.js & Express APIs', 'ONLINE', 'Learning full-stack'],
  ['saurabh.rathod@example.com', 'web-development', 'Web Development Basics', 'ONLINE', 'Want to build a fitness blog'],
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const adminHash = await bcrypt.hash('Admin@123', 10);
    const userHash = await bcrypt.hash('Demo@123', 10);

    // 1. Insert users (skip duplicates by unique email)
    await queryInterface.bulkInsert(
      'users',
      DEMO_USERS.map((u) => ({
        name: u.name,
        email: u.email,
        password_hash: u.role === 'ADMIN' ? adminHash : userHash,
        role: u.role || 'USER',
        status: 'ACTIVE',
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true }
    );

    // Look up IDs from MySQL
    const [userRows] = await queryInterface.sequelize.query('SELECT id, email FROM users');
    const [cityRows] = await queryInterface.sequelize.query('SELECT id, slug FROM cities');
    const [locRows] = await queryInterface.sequelize.query('SELECT id, city_id, name FROM localities');
    const [catRows] = await queryInterface.sequelize.query('SELECT id, slug FROM skill_categories');

    const userIdByEmail = Object.fromEntries(userRows.map((r) => [r.email, r.id]));
    const cityIdBySlug = Object.fromEntries(cityRows.map((r) => [r.slug, r.id]));
    const catIdBySlug = Object.fromEntries(catRows.map((r) => [r.slug, r.id]));

    const findLocalityId = (citySlug, localityName) => {
      const cityId = cityIdBySlug[citySlug];
      if (!cityId || !localityName) return null;
      const match = locRows.find((l) => l.city_id === cityId && l.name === localityName);
      return match ? match.id : null;
    };

    // 2. Insert user_profiles (skip duplicates by unique user_id)
    await queryInterface.bulkInsert(
      'user_profiles',
      DEMO_USERS.map((u) => ({
        user_id: userIdByEmail[u.email],
        headline: u.headline,
        bio: u.bio,
        city_id: cityIdBySlug[u.city] || null,
        locality_id: findLocalityId(u.city, u.locality),
        languages: JSON.stringify(u.languages),
        preferred_format: u.preferredFormat,
        availability: JSON.stringify(u.availability),
        learning_preferences: u.learningPreferences,
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true }
    );

    // 3. Insert offered skill_listings (check existing user_id + title so re-running never duplicates)
    const [existingListings] = await queryInterface.sequelize.query(
      'SELECT user_id, title FROM skill_listings'
    );
    const existingListingKeys = new Set(existingListings.map((r) => `${r.user_id}::${r.title}`));

    const listingsToInsert = OFFERED_SKILLS.filter(([email, , title]) => {
      const uid = userIdByEmail[email];
      return uid && !existingListingKeys.has(`${uid}::${title}`);
    }).map(
      ([
        email,
        catSlug,
        title,
        description,
        experienceLevel,
        teachingFormat,
        language,
        citySlug,
        localityName,
        availability,
        availabilityNote,
      ]) => ({
        user_id: userIdByEmail[email],
        category_id: catIdBySlug[catSlug],
        title,
        description,
        experience_level: experienceLevel,
        teaching_format: teachingFormat,
        language,
        city_id: cityIdBySlug[citySlug] || null,
        locality_id: findLocalityId(citySlug, localityName),
        availability: JSON.stringify(availability),
        availability_note: availabilityNote,
        status: 'ACTIVE',
        created_at: now,
        updated_at: now,
      })
    );

    if (listingsToInsert.length > 0) {
      await queryInterface.bulkInsert('skill_listings', listingsToInsert);
    }

    // 4. Insert wanted_skills (unique user_id + title, ignoreDuplicates)
    await queryInterface.bulkInsert(
      'wanted_skills',
      WANTED_SKILLS.filter(([email, catSlug]) => userIdByEmail[email] && catIdBySlug[catSlug]).map(
        ([email, catSlug, title, preferredFormat, notes]) => ({
          user_id: userIdByEmail[email],
          category_id: catIdBySlug[catSlug],
          title,
          preferred_format: preferredFormat,
          notes,
          is_active: true,
          created_at: now,
          updated_at: now,
        })
      ),
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    const emails = DEMO_USERS.map((u) => u.email);
    const [users] = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email IN (:emails)',
      { replacements: { emails } }
    );
    const ids = users.map((u) => u.id);
    if (!ids.length) return;

    await queryInterface.sequelize.query('DELETE FROM wanted_skills WHERE user_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM skill_listings WHERE user_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM user_profiles WHERE user_id IN (:ids)', { replacements: { ids } });
    await queryInterface.sequelize.query('DELETE FROM users WHERE id IN (:ids)', { replacements: { ids } });
  },
};
