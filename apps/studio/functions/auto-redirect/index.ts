import { createClient } from "@sanity/client";
import { documentEventHandler } from "@sanity/functions";
import { Logger } from "@workspace/logger";

const logger = new Logger("AutoRedirect");

// Kept local so the function doesn't depend on studio code
const API_VERSION = "2025-05-08";

type SlugChange = {
  beforeSlug?: string | null;
  slug?: string | null;
};

type ExistingRedirects = {
  hasRedirect: boolean;
  staleIds: string[];
};

export const handler = documentEventHandler<SlugChange>(
  async ({ context, event }) => {
    const { beforeSlug, slug } = event.data;

    if (!(slug && beforeSlug)) {
      logger.info("No slug or beforeSlug provided");
      return;
    }
    if (slug === beforeSlug) {
      logger.info("Slug did not change");
      return;
    }

    const client = createClient({
      ...context.clientOptions,
      useCdn: false,
      apiVersion: API_VERSION,
    });

    try {
      // A redirect away from the new slug would hide the page that now lives
      // there, e.g. after renaming /a to /b and back to /a.
      const { hasRedirect, staleIds } = await client.fetch<ExistingRedirects>(
        `{
          "hasRedirect": defined(*[_type == "redirect" && source.current == $beforeSlug][0]._id),
          "staleIds": *[_type == "redirect" && source.current == $slug]._id
        }`,
        { beforeSlug, slug }
      );

      if (hasRedirect && staleIds.length === 0) {
        logger.info(`Redirect already exists for source ${beforeSlug}`);
        return;
      }

      const transaction = client.transaction();
      for (const id of staleIds) {
        transaction.delete(id);
      }
      if (!hasRedirect) {
        transaction.create({
          _type: "redirect",
          status: "active",
          source: { _type: "slug", current: beforeSlug },
          destination: { _type: "slug", current: slug },
          permanent: "true",
        });
      }

      // Local test runs validate the changes without saving them
      const dryRun = Boolean(context.local);
      await transaction.commit({ dryRun });

      const prefix = dryRun ? "[dry run] " : "";
      if (staleIds.length > 0) {
        logger.info(
          `${prefix}Removed ${staleIds.length} redirect(s) from ${slug}`
        );
      }
      if (!hasRedirect) {
        logger.info(
          `${prefix}Redirect from ${beforeSlug} to ${slug} was created`
        );
      }
    } catch (error) {
      logger.error("Failed to update redirects", error);
    }
  }
);
