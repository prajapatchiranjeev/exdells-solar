export async function staffCounts<T>(
  authenticate: () => Promise<boolean>,
  authorize: () => Promise<boolean>,
  readCounts: () => Promise<T>,
) {
  if (!await authenticate() || !await authorize()) throw new Error('Staff access required.');
  return readCounts();
}
