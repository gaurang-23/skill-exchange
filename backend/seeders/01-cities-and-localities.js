'use strict';

/**
 * Reference data: Maharashtra cities and their localities.
 * Safe to run more than once - INSERT IGNORE skips rows that already exist
 * (cities.slug and localities(city_id, name) are unique).
 */
const CITIES = [
  { name: 'Wardha', slug: 'wardha', isDefault: true, localities: ['Ramnagar', 'Arvi Naka', 'Civil Lines', 'Sindi Meghe', 'Pipri Meghe', 'Sewagram', 'Bachelor Road', 'Gopuri', 'Mhasala', 'Nalwadi'] },
  { name: 'Nagpur', slug: 'nagpur', localities: ['Dharampeth', 'Sitabuldi', 'Sadar', 'Manish Nagar', 'Pratap Nagar', 'Trimurti Nagar', 'Wardhaman Nagar', 'Civil Lines'] },
  { name: 'Amravati', slug: 'amravati', localities: ['Rajapeth', 'Camp', 'Shegaon Naka', 'Rukhmini Nagar', 'Badnera', 'Gadge Nagar'] },
  { name: 'Pune', slug: 'pune', localities: ['Kothrud', 'Shivajinagar', 'Baner', 'Hinjewadi', 'Viman Nagar', 'Hadapsar', 'Aundh', 'Deccan Gymkhana'] },
  { name: 'Mumbai', slug: 'mumbai', localities: ['Andheri West', 'Dadar', 'Bandra West', 'Powai', 'Borivali', 'Ghatkopar', 'Malad'] },
  { name: 'Thane', slug: 'thane', localities: ['Naupada', 'Ghodbunder Road', 'Vartak Nagar', 'Kopri', 'Majiwada', 'Hiranandani Estate'] },
  { name: 'Nashik', slug: 'nashik', localities: ['College Road', 'Gangapur Road', 'Panchavati', 'Indira Nagar', 'Nashik Road', 'CIDCO'] },
  { name: 'Chhatrapati Sambhajinagar', slug: 'chhatrapati-sambhajinagar', localities: ['CIDCO', 'Garkheda', 'Jalna Road', 'Osmanpura', 'Aurangpura', 'Bajaj Nagar'] },
  { name: 'Kolhapur', slug: 'kolhapur', localities: ['Rajarampuri', 'Shahupuri', 'Tarabai Park', 'Nagala Park', 'Kasaba Bawada'] },
  { name: 'Solapur', slug: 'solapur', localities: ['Hotgi Road', 'Murarji Peth', 'Jule Solapur', 'Saat Rasta', 'Vijapur Road'] },
  { name: 'Akola', slug: 'akola', localities: ['Jathar Peth', 'Gorakshan Road', 'Ramdaspeth', 'Kaulkhed', 'Civil Lines'] },
  { name: 'Yavatmal', slug: 'yavatmal', localities: ['Darwha Road', 'Tilak Wadi', 'Azad Maidan', 'Arni Road', 'Vaghapur'] },
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      'cities',
      CITIES.map((city, index) => ({
        name: city.name,
        slug: city.slug,
        state: 'Maharashtra',
        is_default: Boolean(city.isDefault),
        display_order: index + 1,
        created_at: now,
        updated_at: now,
      })),
      { ignoreDuplicates: true }
    );

    // Look up the real ids so localities point at the right city
    const [cityRows] = await queryInterface.sequelize.query('SELECT id, slug FROM cities');
    const cityIdBySlug = Object.fromEntries(cityRows.map((row) => [row.slug, row.id]));

    const localityRows = CITIES.flatMap((city) =>
      city.localities.map((name) => ({
        city_id: cityIdBySlug[city.slug],
        name,
        created_at: now,
        updated_at: now,
      }))
    );

    await queryInterface.bulkInsert('localities', localityRows, { ignoreDuplicates: true });
  },

  async down(queryInterface) {
    const slugs = CITIES.map((city) => city.slug);
    await queryInterface.sequelize.query(
      'DELETE l FROM localities l JOIN cities c ON c.id = l.city_id WHERE c.slug IN (:slugs)',
      { replacements: { slugs } }
    );
    await queryInterface.bulkDelete('cities', { slug: slugs });
  },
};
