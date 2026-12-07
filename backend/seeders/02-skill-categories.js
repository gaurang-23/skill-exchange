'use strict';

/**
 * Reference data: skill categories.
 * Safe to run more than once (skill_categories.slug is unique, INSERT IGNORE).
 */
const CATEGORIES = [
  ['Programming and Development', 'programming-and-development', 'Languages like Java, Python and C++, data structures and problem solving'],
  ['Web Development', 'web-development', 'HTML, CSS, JavaScript, React, Node.js and building websites'],
  ['Mobile App Development', 'mobile-app-development', 'Android, Flutter and cross-platform app development'],
  ['Data Science', 'data-science', 'Data analysis, Excel, SQL, statistics and machine learning basics'],
  ['UI/UX Design', 'ui-ux-design', 'User research, wireframing, Figma and interface design'],
  ['Graphic Design', 'graphic-design', 'Photoshop, Illustrator, Canva, posters and branding work'],
  ['Languages', 'languages', 'Spoken and written English, Marathi, Hindi, German, Japanese and more'],
  ['Music', 'music', 'Vocals, guitar, harmonium, tabla, keyboard and music theory'],
  ['Photography', 'photography', 'Camera basics, mobile photography and photo editing'],
  ['Cooking', 'cooking', 'Home cooking, regional recipes, baking and meal planning'],
  ['Fitness', 'fitness', 'Yoga, gym training, running and general wellness'],
  ['Communication', 'communication', 'Public speaking, interview preparation and soft skills'],
  ['Marketing', 'marketing', 'Digital marketing, social media and content writing'],
  ['Business', 'business', 'Accounting basics, Tally, entrepreneurship and small business skills'],
  ['Academics', 'academics', 'School and college subjects, competitive exam preparation'],
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'skill_categories',
      CATEGORIES.map(([name, slug, description]) => ({
        name,
        slug,
        description,
        is_active: true,
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true }
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('skill_categories', { slug: CATEGORIES.map((c) => c[1]) });
  },
};
