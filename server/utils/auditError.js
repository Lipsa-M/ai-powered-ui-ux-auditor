/** An error whose message is safe and useful to show to the visitor. */
class AuditError extends Error {
  constructor(message, status = 422) {
    super(message);
    this.name = 'AuditError';
    this.status = status;
  }
}

module.exports = { AuditError };
