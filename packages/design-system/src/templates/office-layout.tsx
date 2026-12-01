/*
 * The former name of the app layout (`app-layout`), kept so that its consumers move to
 * the new names in their own change. New code imports `app-layout`.
 */

import {
  AppLayout,
  AppLayoutContent,
  AppLayoutNav,
  AppLayoutNavItem,
  AppLayoutNavList,
  AppLayoutNavTitle,
} from '@portflow/design-system/templates/app-layout'

/** @deprecated Use AppLayout, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayout = AppLayout

/** @deprecated Use AppLayoutNav, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayoutNav = AppLayoutNav

/** @deprecated Use AppLayoutNavTitle, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayoutNavTitle = AppLayoutNavTitle

/** @deprecated Use AppLayoutNavList, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayoutNavList = AppLayoutNavList

/** @deprecated Use AppLayoutNavItem, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayoutNavItem = AppLayoutNavItem

/** @deprecated Use AppLayoutContent, from `@portflow/design-system/templates/app-layout`. */
export const OfficeLayoutContent = AppLayoutContent
