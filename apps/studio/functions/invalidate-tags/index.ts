import { syncTagInvalidateEventHandler } from "@sanity/functions";
import { Logger } from "@workspace/logger";

const logger = new Logger("InvalidateTags");

const REVALIDATE_URL = `${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate-sync-tags`;

// Leaves time to call `done` within the function's default 10 second limit
const REVALIDATE_TIMEOUT_MS = 5000;

async function revalidateSite(syncTags: string[]) {
  try {
    const res = await fetch(REVALIDATE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.SANITY_REVALIDATE_SECRET}`,
      },
      body: JSON.stringify({ syncTags }),
      signal: AbortSignal.timeout(REVALIDATE_TIMEOUT_MS),
    });
    if (!res.ok) {
      logger.error(`Site failed to revalidate tags, HTTP ${res.status}`);
      return;
    }
    logger.info(`Revalidated ${syncTags.length} tags, HTTP ${res.status}`);
  } catch (error) {
    logger.error("Could not reach the site to revalidate tags", error);
  }
}

export const handler = syncTagInvalidateEventHandler(
  async ({ event, done }) => {
    const { syncTags } = event.data;

    await revalidateSite(syncTags);

    // Always call `done`, even if revalidation failed: until then Sanity holds
    // this update back from clients that wait for the function.
    try {
      const response = await done(syncTags);
      if (!response.ok) {
        logger.error(`Sanity rejected completion, HTTP ${response.status}`);
        return;
      }
      logger.info(
        `Invalidation complete, Sanity responded with HTTP ${response.status}`
      );
    } catch (error) {
      logger.error("Could not notify Sanity of completion", error);
    }
  }
);
