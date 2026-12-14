/** Only explicitly authored messages may be printed by maintenance CLIs.
 * Driver exceptions can contain SQL, connection details and private values. */
export class MigrationSafetyError extends Error {}
