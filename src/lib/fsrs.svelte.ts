/**
 * Batches completed by the current session but not yet in the layout's
 * completedBatches. Added on top of it so the header moves the moment the
 * last rating of a batch succeeds.
 */
export const fsrsPendingBatches = $state({ count: 0 });
