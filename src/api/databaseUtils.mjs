/**
 * Executes a database operation with repository-standard error logging.
 *
 * @template T
 * @param {string} operationName
 * @param {() => T} operation
 * @returns {T}
 */
export function withDatabaseError(operationName, operation) {
  try {
    return operation();
  } catch (error) {
    console.error(`Failed to ${operationName}:`, error);
    throw error;
  }
}
