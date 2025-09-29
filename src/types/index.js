// Type definitions as JSDoc comments for better IDE support

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {string} [avatar]
 */

/**
 * @typedef {Object} Destination
 * @property {string} id
 * @property {string} name
 * @property {string} country
 * @property {string} description
 * @property {string} image
 * @property {number} rating
 * @property {string} price_range
 * @property {string} best_time
 * @property {string[]} popular_activities
 */

/**
 * @typedef {Object} Trip
 * @property {string} id
 * @property {string} user_id
 * @property {string} title
 * @property {string} destination
 * @property {string} start_date
 * @property {string} end_date
 * @property {number} budget
 * @property {'planning'|'booked'|'completed'} status
 * @property {ItineraryItem[]} itinerary
 * @property {Expense[]} expenses
 * @property {string} created_at
 */

/**
 * @typedef {Object} ItineraryItem
 * @property {string} id
 * @property {string} trip_id
 * @property {number} day
 * @property {string} title
 * @property {string} description
 * @property {string} time
 * @property {'flight'|'hotel'|'activity'|'transport'|'dining'} type
 * @property {number} cost
 * @property {string} location
 * @property {boolean} booked
 */

/**
 * @typedef {Object} Flight
 * @property {string} id
 * @property {string} airline
 * @property {string} departure
 * @property {string} arrival
 * @property {string} departure_time
 * @property {string} arrival_time
 * @property {number} price
 * @property {string} duration
 */

/**
 * @typedef {Object} Hotel
 * @property {string} id
 * @property {string} name
 * @property {string} location
 * @property {number} rating
 * @property {number} price
 * @property {string} image
 * @property {string[]} amenities
 */

export {};