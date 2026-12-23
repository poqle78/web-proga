/**
 * @typedef {object} Student
 * @property {number} isu
 * @property {string} name
 * @property {string} group
 * @property {number} dormitory
 * @property {number} room
 * @property {string} check_in ISO date (yyyy-MM-dd)
 * @property {boolean} is_foreigner
 * @property {string | null} notes
 */

/**
 * @typedef {object} StudentPage
 * @property {Student[]} items
 * @property {number} page
 * @property {number} size
 * @property {number} totalElements
 * @property {number} totalPages
 * @property {boolean} hasNext
 */

export const STUDENTS_PAGE_SIZE = 15;
