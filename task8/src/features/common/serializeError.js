// Redux state and actions must be serializable, so errors are turned into plain objects.
export function toPayload(error) {
  return {
    message: (error && error.message) || "Unexpected error",
    status: error && error.status != null ? error.status : null,
    offline: Boolean(error && error.offline),
  };
}

export const STALE_TIME_MS = 30_000; // data younger than this is not requested again
