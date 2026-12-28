/** Turn the usual Atlas connection failures into one line that says what to fix. */
export function explainMongoError(err: unknown): string {
  const text =
    err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  if (/bad auth|authentication failed/i.test(text))
    return "Atlas rejected the username or password in MONGODB_URI. Check Database Access, and URL-encode special characters in the password (@ : / ? # %).";
  if (/ENOTFOUND|querySrv/i.test(text))
    return "The cluster host in MONGODB_URI doesn't exist. Copy the URI again from Atlas → Connect → Drivers.";
  if (
    /Server selection timed out|ReplicaSetNoPrimary|whitelist|IP.*access list/i.test(
      text,
    )
  )
    return "Couldn't reach Atlas in time. Usually Network Access doesn't allow this server's IP: add 0.0.0.0/0 for Render.";
  return "Couldn't connect to MongoDB.";
}
