const { City, Locality } = require('../models');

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

module.exports = { getCitiesWithLocalities };
