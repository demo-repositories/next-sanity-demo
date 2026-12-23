import type { StegaBranded, StegaString } from "@sanity/client/stega";
import type { FilterByType, Get } from "@sanity/codegen";
import type {
  QueryBlogIndexPageBlogsResult,
  QueryBlogIndexPageDataResult,
  QueryBlogSlugPageDataResult,
  QueryFooterDataResult,
  QueryGlobalSeoSettingsResult,
  QueryHomePageDataResult,
  QueryImageTypeResult,
  QueryNavbarDataResult,
} from "@workspace/sanity/types";

// Strings in draft mode can carry hidden stega characters, so results are branded.
// Use `stegaClean` before comparing them or passing them to logic.
type BlogIndexPageBlogs = StegaBranded<QueryBlogIndexPageBlogsResult>;
export type BlogIndexPageData = StegaBranded<QueryBlogIndexPageDataResult>;
type BlogSlugPageData = StegaBranded<QueryBlogSlugPageDataResult>;
export type FooterData = StegaBranded<QueryFooterDataResult>;
export type GlobalSeoSettings = StegaBranded<QueryGlobalSeoSettingsResult>;
type HomePageData = StegaBranded<QueryHomePageDataResult>;
type ImageType = StegaBranded<QueryImageTypeResult>;
type NavbarData = StegaBranded<QueryNavbarDataResult>;

export type PageBuilderBlock = Get<HomePageData, "pageBuilder", number>;

export type PageBuilderBlockTypes = NonNullable<PageBuilderBlock>["_type"];

export type PagebuilderType<T extends PageBuilderBlockTypes> = FilterByType<
  NonNullable<PageBuilderBlock>,
  T
>;

export type SanityButtonProps = Get<PagebuilderType<"hero">, "buttons", number>;

export type SanityImageProps = NonNullable<ImageType>;

export type SanityRichTextProps = Get<BlogSlugPageData, "richText">;

export type SanityRichTextBlock = FilterByType<
  NonNullable<NonNullable<SanityRichTextProps>[number]>,
  "block"
>;

export type Blog = Get<BlogIndexPageBlogs, number>;

export type Maybe<T> = T | null | undefined;

// Navigation types
export type NavigationData = {
  navbarData: NavbarData;
  settingsData: GlobalSeoSettings;
};

export type NavColumn = Get<NavbarData, "columns", number>;

export type NavDropdownColumn = Extract<
  NavColumn,
  { type: StegaString<"column"> }
>;

export type NavLinkColumn = Extract<NavColumn, { type: StegaString<"link"> }>;

export type ColumnLink = Get<NavDropdownColumn, "links", number>;

export type MenuLinkProps = {
  name: string;
  href: string;
  description?: string;
  icon?: string | null;
  onClick?: () => void;
};
