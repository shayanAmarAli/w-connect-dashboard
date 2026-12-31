// A Server Action that can't reach the server (offline, a dropped connection) rejects in the browser, and inside a
// transition that rejection replaces the page with the error state, losing what the user typed. reach() turns it into the
// same { error } result the actions return for a failed request, so the form shows it and keeps its values.
export const NO_CONNECTION = "Couldn't reach the server. Check your connection and try again.";

export const reach = <T,>(call: Promise<T>, error = NO_CONNECTION): Promise<T | { error: string }> =>
  call.catch((e: unknown) => {
    // A redirect or notFound from the action (e.g. after a withdrawal or a KYC submit) is navigation, not a failure.
    if (e && typeof e === "object" && "digest" in e && String(e.digest).startsWith("NEXT_")) throw e;
    return { error };
  });
