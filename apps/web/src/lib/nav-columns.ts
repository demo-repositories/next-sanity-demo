import { stegaClean } from "next-sanity";

import type { NavColumn, NavDropdownColumn, NavLinkColumn } from "@/types";

export const isDropdownColumn = (
  column: NavColumn
): column is NavDropdownColumn => stegaClean(column.type) === "column";

export const isLinkColumn = (column: NavColumn): column is NavLinkColumn =>
  stegaClean(column.type) === "link";
