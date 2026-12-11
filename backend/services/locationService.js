const { City, Locality } = require('../models');
const { DEFAULT_CITY_SLUG } = require('../utils/constants');

// Returns all Maharashtra cities with their localities, ordered for display.
const getCitiesWithLocalities = async () => {
  return City.findAll({
    attributes: ['id', 'name', 'slug', 'state', 'isDefault', 'displayOrder'],
    include: [
      {
        model: Locality,
        as: 'localities',
        attributes: ['id', 'name', 'cityId'],
      },
    ],
    order: [
      ['displayOrder', 'ASC'],
      [{ model: Locality, as: 'localities' }, 'name', 'ASC'],
    ],
  });
};

// Turns a ?city= value (slug or numeric id) into a City row.
// Returns null for empty values or "all" (meaning: no city filter).
// Returns undefined when a value was given but no such city exists.
const resolveCity = async (rawCity) => {
  if (rawCity === undefined || rawCity === null) return null;
  const value = String(rawCity).trim();
  if (!value || value === 'all') return null;

  const city = /^\d+$/.test(value)
    ? await City.findByPk(Number(value))
    : await City.findOne({ where: { slug: value } });

  return city || undefined;
};

const getDefaultCity = async () => {
  return (await City.findOne({ where: { isDefault: true } })) || City.findOne({ where: { slug: DEFAULT_CITY_SLUG } });
};

module.exports = { getCitiesWithLocalities, resolveCity, getDefaultCity };
