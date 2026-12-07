// Values shared by models, validators and services so they are defined once.
module.exports = {
  APP_NAME: 'Skill Exchange Platform',

  ROLES: ['USER', 'ADMIN'],
  USER_STATUSES: ['ACTIVE', 'SUSPENDED'],

  EXPERIENCE_LEVELS: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'],
  TEACHING_FORMATS: ['ONLINE', 'IN_PERSON', 'BOTH'],
  LISTING_STATUSES: ['ACTIVE', 'INACTIVE', 'REMOVED'],

  // Simple availability slots used by profiles and listings (also used for matching)
  AVAILABILITY_SLOTS: ['WEEKDAY_MORNINGS', 'WEEKDAY_EVENINGS', 'WEEKEND_MORNINGS', 'WEEKEND_EVENINGS'],

  EXCHANGE_STATUSES: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED', 'IN_PROGRESS', 'COMPLETED'],
  SESSION_STATUSES: ['SCHEDULED', 'COMPLETED', 'CANCELLED'],

  REVIEW_STATUSES: ['VISIBLE', 'HIDDEN'],
  REPORT_STATUSES: ['OPEN', 'RESOLVED', 'DISMISSED'],

  DEFAULT_CITY_SLUG: 'wardha',
};
