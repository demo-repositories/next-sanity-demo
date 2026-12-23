import { syncTagInvalidateEventHandler } from "@sanity/functions";
import { Logger } from "@workspace/logger";

const logger = new Logger("InvalidateTags");

const REVALIDATE_URL = `${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate-sync-tags`;

export const handler = syncTagInvalidateEventHandler(
  async ({ event, done }) => {
    const { syncTags } = event.data;

    const res = await fetch(REVALIDATE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.SANITY_REVALIDATE_SECRET}`,
      },
      body: JSON.stringify({ syncTags }),
    });
    logger.info(`Revalidated ${syncTags.length} tags, HTTP ${res.status}`);

    // Releases the held-back live events to subscribed clients
    const response = await done(syncTags);
    logger.info(
      `Invalidation complete, Sanity responded with HTTP ${response.status}`
    );
  }
);
