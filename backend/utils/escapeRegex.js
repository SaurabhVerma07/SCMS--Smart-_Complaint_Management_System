/**
 * Escapes special RegExp characters in user-supplied search strings
 * to prevent regex injection or invalid RegExp syntax crashes.
 */
const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = escapeRegex;
