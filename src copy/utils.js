const crypto = require('crypto');
function makeOrderId() {
  const date = new Date();
  const day = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `UM-${day}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}
function asyncHandler(fn) { return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next); }
module.exports = { makeOrderId, asyncHandler };
