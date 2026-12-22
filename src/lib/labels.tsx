"use client";

import * as React from "react";

/**
 * Every word the kit draws by itself: button words it supplies, the names a screen reader hears, the gray
 * words around a count. English by default. An app in another language wraps itself once in
 * `<KitLabelsProvider labels={…}>` and every kit piece below it reads its words from there.
 *
 * A word next to a number is a function, so a language can put the number where its grammar wants it:
 * `selected: (n) => \`${n} seleccionados\``. The functions get plain numbers; the English defaults write
 * them with commas.
 *
 * A prop that already takes words (`ErrorState title`, `ExportButton children`, `ConfirmDialog confirmLabel`)
 * still wins over the context.
 */
export interface KitLabels {
  // ---- Shared ----
  /** The way back: PageHeader, the phone top bar, a record pop-up opened from another one. */
  back: string;
  /** The X of a pop-up, side panel, search window or error message. */
  close: string;
  cancel: string;
  save: string;
  /** Clears a picker's choice or a selection. */
  clear: string;
  /** The × on a gray pill. */
  remove: string;
  /** The × on a pill or chosen option that has a name: "Remove Apex Fabrication". */
  removeNamed: (name: string) => string;
  /** What a screen reader hears for a spinner. */
  loading: string;
  /** A spinner inside a busy button. */
  working: string;
  search: string;
  copy: string;
  /** The copy button after it copied. */
  copied: string;
  copyNamed: (name: string) => string;
  tryAgain: string;
  /** ErrorState's red words when the page names nothing. */
  couldNotLoad: string;
  /** A failed confirm whose error carried no message. */
  somethingWentWrong: string;
  noResults: string;
  showAll: (count: number) => string;
  showFewer: string;
  showMore: string;
  showLess: string;
  /** Read after a link that opens a new tab. */
  opensInNewTab: string;

  // ---- Page frame and navigation ----
  /** Names the list path before a record's number ("Sales Orders /"). */
  pagePath: string;
  /** The drawer menu on a phone (its hidden title). */
  navigation: string;
  /** The menu column's landmark. */
  mainNavigation: string;
  openNavigation: string;
  closeNavigation: string;
  expandSidebar: string;
  collapseSidebar: string;
  /** The words beside the arrow at the foot of the menu. */
  collapse: string;
  chat: string;
  /** The top-bar search box. */
  searchOrAsk: string;
  notifications: string;
  /** The bell's name while something is unread: "Notifications, 3 new". */
  unread: (label: string, count: number) => string;
  /** The profile circle. */
  account: (name: string) => string;
  /** The row of tabs along the bottom of a phone. */
  tabs: string;
  /** The last of those tabs, which opens the menu. */
  more: string;
  /** The chat column's title. */
  lincoln: string;
  closeChat: string;
  /** The round help button at the bottom right. */
  getHelp: string;

  // ---- Records ----
  openFullPage: string;
  openFullPageInNewTab: string;
  edit: string;
  saveChanges: string;
  saving: string;
  noActivity: string;
  /** "Still needed:" before the list of empty required fields, beside Save. */
  stillNeeded: string;
  /** What a screen reader says for the gray dash. */
  noValue: string;
  /** The empty step of a RecordChain. */
  notYet: string;

  // ---- Lists ----
  filters: string;
  exportToExcel: string;
  exporting: string;
  clearSearch: string;
  removeFilter: string;
  view: string;
  /** Names the bar that shows while rows are ticked. */
  selection: string;
  /** "3 selected" on that bar. */
  selected: (count: number) => string;
  clearSelection: string;
  columns: string;
  customizeColumns: string;
  findColumn: string;
  findColumnPlaceholder: string;
  moveColumnUp: (column: string) => string;
  moveColumnDown: (column: string) => string;
  resetTable: string;
  /** The three dots. */
  actions: string;
  rowActions: string;
  selectAllRows: string;
  selectRow: string;
  details: string;
  showDetails: string;
  hideDetails: string;
  noRowsMatch: string;
  clearFilters: string;
  clearFilter: string;
  clearAll: string;
  /** The small "clear" beside a filter panel section's title. */
  clearSection: string;
  noFilters: string;
  /** The heading of one column's filter: "Filter · Customer". */
  filterHeading: string;
  filterColumn: (column: string) => string;
  filterContains: (column: string) => string;
  containsPlaceholder: string;
  noValuesToFilter: string;
  findValue: (column: string) => string;
  findPlaceholder: string;
  selectAll: string;
  invert: string;
  min: string;
  max: string;
  from: string;
  to: string;
  /** A text filter, written on its pill. */
  filterContainsValue: (value: string) => string;
  /** A date filter with only a start, written on its pill. */
  filterSince: (date: string) => string;
  /** A date filter with only an end, written on its pill. */
  filterThrough: (date: string) => string;
  /** The gray line under a list. `noun` is what the page passed ("coil"), or nothing. */
  rowCount: (shown: number, total: number, noun?: string) => string;
  loadMore: string;
  loadingMore: string;
  /** A List with nothing in it and no words of its own. */
  nothingHere: string;
  /** "1–25 of 340" beside numbered pages. */
  pageRange: (start: number, end: number, total: number) => string;
  zeroResults: string;
  pagination: string;
  rowsPerPage: string;
  /** One choice of the page-size box: "25 per page". */
  perPage: (count: number) => string;
  previousPage: string;
  nextPage: string;

  // ---- Pop-ups ----
  confirm: string;
  /** The line over the box when a confirm asks for a word to be typed. `word` is drawn in darker words. */
  typeToConfirm: (word: React.ReactNode) => React.ReactNode;
  unsavedTitle: string;
  unsavedBody: string;
  discardChanges: string;
  keepEditing: string;
  commandMenu: string;
  searchOrJump: string;
  searching: string;
  recent: string;

  // ---- Fields and pickers ----
  choose: string;
  searchPlaceholder: string;
  nothingMatches: string;
  /** The last line of a picker that can add what was typed. */
  create: (text: string) => string;
  uploadFile: string;
  stopDictation: string;
  decrease: string;
  increase: string;
  suggested: string;
  use: string;
  showPassword: string;
  hidePassword: string;
  previousDay: string;
  nextDay: string;
  today: string;
  /** Names the date box between the day arrows. */
  day: string;
  /** The gray "and N more" circle at the end of a row of people. */
  moreCount: (count: number) => string;
  /** A control the signed-in role may not use. */
  noAccess: (action: string) => string;

  // ---- Status words ----
  /** "2 of 5 coils". */
  progress: (done: number, total: number, unit?: string) => string;
  /** The gray "· Ref 533" after a number. */
  ref: string;
  /** Your own name in "who else has this open". */
  you: string;
  someone: string;
  hasThisOpen: (name: string) => string;
  minutes: (count: number) => string;
  hot: string;
  toll: string;
  /** "Total" at the start of a totals row. */
  total: string;
  /** The grip between two lists. */
  resizeHint: string;
}

const n = (value: number) => value.toLocaleString("en-US");

/** The kit's own English words. */
export const defaultKitLabels: KitLabels = {
  back: "Back",
  close: "Close",
  cancel: "Cancel",
  save: "Save",
  clear: "Clear",
  remove: "Remove",
  removeNamed: (name) => `Remove ${name}`,
  loading: "Loading",
  working: "Working",
  search: "Search",
  copy: "Copy",
  copied: "Copied",
  copyNamed: (name) => `Copy ${name}`,
  tryAgain: "Try again",
  couldNotLoad: "This could not load",

  somethingWentWrong: "Something went wrong. Try again.",
  noResults: "No results",
  showAll: (count) => `Show all ${n(count)}`,
  showFewer: "Show fewer",
  showMore: "Show more",
  showLess: "Show less",
  opensInNewTab: "(opens in a new tab)",

  pagePath: "Page path",
  navigation: "Navigation",
  mainNavigation: "Main",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  expandSidebar: "Expand sidebar",
  collapseSidebar: "Collapse sidebar",
  collapse: "Collapse",
  chat: "Chat",
  searchOrAsk: "Search or ask Lincoln",
  notifications: "Notifications",
  unread: (label, count) => `${label}, ${n(count)} new`,

  account: (name) => `Account: ${name}`,
  tabs: "Tabs",
  more: "More",
  lincoln: "Lincoln",
  closeChat: "Close chat",
  getHelp: "Get help",

  openFullPage: "Open full page",
  openFullPageInNewTab: "Open full page in a new tab",
  edit: "Edit",
  saveChanges: "Save changes",
  saving: "Saving…",
  noActivity: "No activity yet",
  stillNeeded: "Still needed:",
  noValue: "No value",
  notYet: "not yet",

  filters: "Filters",
  exportToExcel: "Export to Excel",
  exporting: "Exporting…",
  clearSearch: "Clear search",
  removeFilter: "Remove filter",
  view: "View",
  selection: "Selection",
  selected: (count) => `${n(count)} selected`,
  clearSelection: "Clear selection",
  columns: "Columns",
  customizeColumns: "Customize columns",
  findColumn: "Find a column",
  findColumnPlaceholder: "Find a column…",
  moveColumnUp: (column) => `Move ${column} up`,
  moveColumnDown: (column) => `Move ${column} down`,
  resetTable: "Reset table to defaults",
  actions: "Actions",
  rowActions: "Row actions",
  selectAllRows: "Select all rows",
  selectRow: "Select row",
  details: "Details",
  showDetails: "Show details",
  hideDetails: "Hide details",
  noRowsMatch: "No rows match",
  clearFilters: "Clear filters",
  clearFilter: "Clear filter",
  clearAll: "Clear all",
  clearSection: "clear",
  noFilters: "This list has no filters.",
  filterHeading: "Filter",
  filterColumn: (column) => `Filter ${column}`,
  filterContains: (column) => `${column} contains`,
  containsPlaceholder: "Contains…",
  noValuesToFilter: "No values to filter on.",
  findValue: (column) => `Find a ${column.toLowerCase()}`,
  findPlaceholder: "Find…",
  selectAll: "Select all",
  invert: "Invert",
  min: "Min",
  max: "Max",
  from: "From",
  to: "To",
  filterContainsValue: (value) => `contains “${value}”`,
  filterSince: (date) => `since ${date}`,
  filterThrough: (date) => `through ${date}`,
  rowCount: (shown, total, noun = "row") => `${n(shown)} of ${n(total)} ${total === 1 ? noun : `${noun}s`}`,
  loadMore: "Load more",
  loadingMore: "Loading…",
  nothingHere: "Nothing here yet",
  pageRange: (start, end, total) => `${n(start)}–${n(end)} of ${n(total)}`,
  zeroResults: "0 results",
  pagination: "Pagination",
  rowsPerPage: "Rows per page",
  perPage: (count) => `${n(count)} per page`,

  previousPage: "Previous page",
  nextPage: "Next page",

  confirm: "Confirm",
  typeToConfirm: (word) => (
    <>
      Type {word} to continue
    </>
  ),
  unsavedTitle: "Save your changes?",
  unsavedBody: "You changed something in this window. Closing it now will lose those changes.",
  discardChanges: "Discard changes",
  keepEditing: "Keep editing",
  commandMenu: "Command menu",
  searchOrJump: "Search or jump to…",
  searching: "Searching…",
  recent: "Recent",

  choose: "Choose…",
  searchPlaceholder: "Search…",
  nothingMatches: "Nothing matches",
  create: (text) => `Create “${text}”`,
  uploadFile: "Upload a file",
  stopDictation: "Stop dictation",
  decrease: "Decrease",
  increase: "Increase",
  suggested: "Suggested",
  use: "Use",
  showPassword: "Show password",
  hidePassword: "Hide password",
  previousDay: "Previous day",
  nextDay: "Next day",
  today: "Today",
  day: "Day",
  moreCount: (count) => `${n(count)} more`,
  noAccess: (action) => `You don't have access to: ${action}`,

  progress: (done, total, unit) => `${n(done)} of ${n(total)}${unit ? ` ${unit}` : ""}`,
  ref: "Ref",
  you: "you",
  someone: "Someone",
  hasThisOpen: (name) => `${name} has this open`,
  minutes: (count) => `${n(count)} min`,
  hot: "HOT",
  toll: "TOLL",
  total: "Total",
  resizeHint: "Drag to make one side wider. Double-click for half each.",
};

const KitLabelsContext = React.createContext<KitLabels>(defaultKitLabels);

export interface KitLabelsProviderProps {
  /** The words to use. Anything left out keeps the word of the provider above, or English. */
  labels: Partial<KitLabels>;
  children: React.ReactNode;
}

/**
 * Wrap the app once (inside its language switch) so every kit piece writes its own words in that language.
 * Providers nest: an inner one changes only the words it names.
 */
export function KitLabelsProvider({ labels, children }: KitLabelsProviderProps) {
  const parent = React.useContext(KitLabelsContext);
  const value = React.useMemo(() => ({ ...parent, ...labels }), [parent, labels]);
  return <KitLabelsContext.Provider value={value}>{children}</KitLabelsContext.Provider>;
}
KitLabelsProvider.displayName = "KitLabelsProvider";

/** The words for the kit piece being drawn: English unless a `KitLabelsProvider` above says otherwise. */
export function useKitLabels(): KitLabels {
  return React.useContext(KitLabelsContext);
}
