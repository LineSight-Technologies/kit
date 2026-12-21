# ERP design decisions — Dec 20, 2026

Ferzam picked one look for every piece of the LineSight ERP on Dec 20, 2026, from a review page that drew each
piece in every version the ERP on `dev` has today, side by side, with the pages that use each version. This kit
is built to those picks; ERP pages move onto the kit afterwards, area by area.

- `2026-12-20-erp-picks.json` — every decision as data: the question, the options, what was picked, what was
  suggested, and Ferzam's note where he left one.
- `build-notes/<area>.md` — how each area of the kit was changed to match, decision by decision.

| | Count |
|---|---|
| Questions answered (drawn options) | 130 |
| Settled by Ferzam's standing rules | 95 |
| Follow another question | 50 |
| Nothing to pick (code names only) | 7 |

## House rules

- **The kit is the source** (`LineSight-Technologies/kit`, shown on Carbon → Design). ERP pages are updated to use it.
- **Chosen = black.** A ticked box, a chosen tab, a chosen strip segment and the main button are black.
- **Floor screens use the desk pieces in a floor size**: 48px controls, 16px text, 20px icons; 56px for big step and confirm buttons.
- **Dark mode stays.** Every piece works in it.
- **Statuses are plain muted words.** Colored tags only for HOT and TOLL (Nov 17: "use chips and badges very sparsely").
- **Amber = you may go past it. Red = hard stop** (Dec 4).
- **No success toasts.** The page shows what an action did.
- **No record side panel.** A record number opens a pop-up with "Open full page" (Dec 4). Side panels only for Lincoln chat and scheduling.
- **Required fields:** red star after the label, red outline on an empty box, "Still needed: …" next to Save.
- **The sales order page is the reference record page**: named groups, group name at the left, four fields across, edited in place.

## What each color means

| Color | Means |
|---|---|
| Green | Only a passed check or a match (fits, balanced, cert on file, credit OK) |
| Amber | Look at this; you may go past it. A late date turns amber; a paused job reads amber with how long |
| Red | Hard stop. One exception: the HOT tag |
| Plum | The TOLL tag only |
| Blue | Nothing: Open, Planned, Quoted, Allocated read in gray |
| LineSight orange | Links, the box you type in, counts waiting for you |
| Black | Chosen |
| Area color | Only the header band (13%) and the menu dot |

## Foundations

| Piece | Decision |
|---|---|
| Red and amber: already decided by Ferzam's rules | Nothing to pick here: these follow Ferzam's rules (red = hard stop, amber = you can override). |
| What green means | **Only a passed check or a match**. Fits, balanced, cert on file, credit OK. |
| What blue means | **Nothing: these read as plain words**. Open, Planned, Quoted and Allocated in the same gray as every other status. |
| Toll (customer-owned steel) | **A small plum TOLL tag, the only plum left**. One small tag after the customer name, on every page that shows toll steel. |
| HOT (run this soon) | **Red, the one exception to red = hard stop**. Filled red tag with a flame, as today. |
| A late or overdue date | **The date turns amber**. Only the date changes color. |
| A paused line or job | **Amber (as Run Jobs today)**. Amber words with how long it has been paused. |
| What LineSight orange is for | **Links, the box you type in, and counts waiting for you**. Record links, the outline of the box you are typing in, and the number on the bell or a tab. |
| Color names in the code (nothing to pick) | Nothing to pick here. |
| Where an area’s color shows | **The header band and the menu dot only**. The area color tints the band behind every page title and marks the area in the menu; nothing else on a page uses it. |
| How strong the header band’s color is | **One strength, 13%**. Every area at 13%, the strength logistics uses now. |
| Colors typed as codes (nothing to pick) | Nothing to pick here. |
| The grays for less important text | **Two grays**. The two grays used most today: darker gray for words you still read (the line under a title, statuses); medium gray for labels, column headings, hints and times. |
| How big text is | **Eight sizes**. The eight sizes used most today, each with one job: 11, 12, 13, 14, 16, 18, 24 and 28px. |
| How heavy text is | **Three weights**. Regular for text, medium for values and tab names, semibold for titles, buttons, totals and tags. |
| How numbers line up in columns | **Normal font, every digit the same width**. The most used today: numbers look like the rest of the text, but each digit takes the same space, so columns line up. |
| How round the corners are | **Four corner sizes: 4, 6, 8px and round**. 4px on small tags and checkboxes, 6px on buttons and text boxes, 8px on every box, pop-up and the header band, round for counts and dots. |
| Shadows under boxes, menus and pop-ups | **Three LineSight shadows**. The three shared shadows: a faint one under boxes and buttons, a lifted one under menus, a deep one under pop-ups. |
| Lines around and between things | Every line is 1px in the warm beige line color, the most used today (about 950 uses), around boxes, between groups and between rows; text boxes keep their slightly darker gray outline; orange marks the box you are typing in, and red and amber follow Ferzam's rules. |
| How big icons are | **Four sizes: 14, 16, 20 and 24px**. 14px beside small text, 16px standard, 20px on floor buttons, 24px on scanner buttons and above an empty list. |
| How thick the lines of an icon are | Every icon keeps the standard 2px line it comes with (1,860 uses). |
| Icon colors (nothing to pick) | Nothing to pick here. |
| How numbers, money and percents are written | **Cents on records, whole dollars on dashboards**. The most used today: commas in every number, cents on orders and invoices, whole dollars on dashboard and stat-tile totals, percents with one decimal. |
| How dates and times are written | **Short month, always with the year**. The most used today: Dec 22, 2026. |
| How steel sizes are written | **Straight inch mark "**. The most used today: the mark you type on a keyboard, as every shared size and spec line writes it. |
| The word written after a weight | **lbs**. The most used today: 647 of 713 weights say lbs. |
| A field or cell with no value | **A gray dash**. A long dash in medium gray, so a blank sits back next to real values, as the Owes us column on the Customers list shows it. |

## Every piece, area by area

A bold entry is a question Ferzam answered; the rest follow his rules or another question.

### Page frame and navigation

| Piece | Decision |
| --- | --- |
| A page's title area | **One-row band**. The same tint in one short row: a 22px title, buttons pushed right, no stripes. *Ferzam's note: “one row band. currently the band is so large and takes up too much space”* |
| A record's header: number, status and buttons | Ferzam's reference sales order page decides it, and 15 record pages already use it: the list name and the record number large, its status beside it, a gray line under it with the customer and the key facts, and the buttons at the right. *Ferzam's note: “create a seperate artifact to design this sales order header. include the most dense version possible, so that we can work off the edge case. i'll need to examples of fields that go here, and the text that usually surrounds them”* |
| Going back to where you came from | **Small gray '← Sales orders' above the title**. The most used today. *Ferzam's note: “replace sales order with "Back"  sales order is misleading because you can land on a sales order record from a page that isn't the sales order page, and then if you click that button you don't go back to sales order page. that is the intended behavior, the button just needs to be renamed.”* |
| Which list a page belongs to (the path before the title) | **'Sales Orders /' before the number**. The most used today. |
| How wide a page runs | **Centered 1024px column**. The most used today. |
| Bars and columns that stay in view while scrolling | Follows “Action bars for ticked rows” |
| The main menu on desk screens | Only one version: the beige menu column at the left, 208px wide or a 56px strip of icons when folded, pages grouped by area, the current page in bold on a light gray tint. |
| The bar across the top of every desk page | Only one version: the 64px bar across the top that stays while the page scrolls, with the search box at the left and 'New order from email', the bell and the profile circle at the right. |
| Getting around on a phone or tablet | One phone layout in three parts, each with one version: the white top bar (back, menu, section name, search, bell, profile), four tabs and More along the bottom of phones, and the menu that slides in from the left. |
| Search and 'Find a page' boxes | **One box: the top-bar search**. The menu starts with Home. |
| Notifications bell | One bell at two sizes, each matching the buttons beside it: a 36px circle on desk next to the round profile circle, and a 44px square on phones next to the other 44px buttons in the phone bar, where it is tapped. |
| Profile menu | One version: the 36px black circle with the person's initials and its menu (language, light or dark, account, sign out). |
| Lincoln chat and other assistant openers | **'Chat' in the menu opens a column beside the page**. The most used today. |
| The remote-help button | One version on every signed-in screen: the 44px round life-buoy button at the bottom right, big enough to tap on a tablet. *Ferzam's note: “need to redesign where this goes, because sometimes it covers buttons or other important info”* |

### Sections, cards, tabs and record layouts

| Piece | Decision |
| --- | --- |
| How a record page is laid out | Ferzam's rule decides it: every record page uses the sales order layout, one column whose first white card holds the record's fields in named groups, four across and edited in place, with the other cards and History below. |
| A white content card | **The whole card turns pale amber**. Amber outline, pale amber fill and dark amber words. |
| The title of a white card | Follows “Headings: page, section, card and group titles” |
| The top row of a white card | Every card starts the same way: its title at the top left, its one button or link at the right of the same line, then an 8px gap before the content, the gap about three in four cards use today. |
| An outlined box inside a card or pop-up | **Beige outline, no fill**. 8px corners and a thin beige outline; the box takes the color of whatever it sits on. |
| A page section without a card | **A thin line above each section**. A thin beige line across the page, then the heading and the content. |
| Headings: page, section, card and group titles | **Four sizes**. Page title, section, card, and the gray group name. |
| A small label above a block | **Gray bold words, no capitals**. 13px gray bold words in normal letters: the group-name style of the sales order page (68 places), used for these labels too. |
| Lines between sections and rows | **Two lines: thin beige, and a heavier one above totals**. The thin beige line everywhere, and a 2px near-black line where a printed form has one. |
| A section that folds open and closed | **White card with an arrow header**. A white card whose header row has a gray arrow, an 18px title and a gray summary that stays when folded. |
| Long notes shown short, with "Show more" | Long notes show their first three lines with small orange 'Show more' under them, as in 43 places today (invoice notes, receipts, the record pop-up). |
| Two lists side by side you can resize | Kept as it is: the only version, on Plan Runs, with the orders beside the coils and a handle between them to widen either list (double-click puts it back to half and half). |
| A record's facts: each label with its value | Ferzam's rule decides it: facts read as on the sales order page, in named groups with the group name at the left and the fields four across, each a 13px gray label over its 14px value, with a dash when empty. |
| A row of tabs that switches the view | Every row of tabs is the shared underline tabs, the most used (30 rows on 25 pages): 14px gray words, the chosen tab bold with a 2px line under it, black (House rules: chosen = black). |
| How many records sit behind a tab | Follows “How many things wait behind a tab, button or icon” |
| Headline numbers | **Label over a big number, thin line at the left**. A 13px gray label over a large bold number, a thin gray line down the left, no box. *Ferzam's note: “these should never have the small text underneath like "542,700 lbs"”* |
| Headline numbers above a list | Follows “Headline numbers” |
| The frame of a main list page | Follows “A page's title area” |
| The "Needs attention" list | The Dashboard version: the standard white card titled 'Needs attention', each row a dot, a title with its count and one gray line, opening to the records. |
| Cost and margin of one record | Kept as it is: the only version, on the sales order, shipment, coil and invoice pages. |
| Files attached to a record | Kept as it is: the only version, on 17 record pages. |
| Change history at the bottom of a record | Kept as the one History card at the bottom of 13 record pages. |
| Who gets an automatic e-mail | Kept as the one small form in Settings > Integrations that sets who gets each automatic e-mail. |
| "What's new" release notes | Kept as it is: the only version, a pop-up shown once after an update, with the release notes and a 'Got it' button. |
| A list or section with nothing in it | **Plain gray words**. The list says it in the middle of the empty table; a section says it in one gray line. |
| Something is still loading | **Shimmering beige bars**. Light beige bars, shaped like the rows that are coming, with a soft shimmer passing over them. |
| A list or section that failed to load | **Red words and Try again**. 'This list could not load' in red with a Try again button; a section says the same in one red line. |
| Something the person is not allowed to do or see | Follows “A control your role can't use” |

### Status, tags, badges and small markers

| Piece | Decision |
| --- | --- |
| A record's status in a list row, line or card | Ferzam's rule (Nov 17) settles this: a status reads as plain gray words at the size of the rest of the row, with no pill. |
| A record's own status at the top of its page | **A Status field with the other facts**. Nothing after the number; Status is the first field of the order's top group, name above the value like every other field. |
| A status named inside a sentence | Only one answer fits Ferzam's rule: inside a sentence a status is a lowercase word like any other ('WO-07006 is in progress'), as it already is in 8 places on 18 pages. |
| A status as a choice in a filter or drop-down | Only one sensible answer: a filter or drop-down lists each status in the same words the list shows ('In production', not 'IN PRODUCTION'), so what you tick is what you see in the rows. |
| A flag that says act now, or that something is late or blocked | **Only HOT is a tag; the others are short colored words**. HOT keeps its filled red tag. |
| A flag stating a fact about a record (toll, hold, pulled, repackage) | **Words in a Notes column; only TOLL is a tag**. Facts read as gray words with dots between them; credit hold and not pulled are amber, because someone may need to act. |
| What kind of record a row is (type, source, role) | **Words in a Kind column**. A Kind column reads Invoice, Credit memo or Deposit in plain words; nothing next to the number. |
| Whether a coil fits, or a check passed | **Colored words with a tick, a triangle or an ×**. Green tick and words when it fits or passes; amber triangle when it doesn't match but you may still choose it; red × when it fails and blocks the work. |
| A small word that qualifies a number | Nothing to pick: the only version is already plain words, a small amber word under the amount ('minimum') on the toll layout preview. |
| Another number for the same thing, or a link to another record | Settled by use and the color picks: another number for the same thing reads as gray words after LineSight's number, ' · Ref 533' (170 uses on 59 pages). |
| A filter in use, shown so it can be removed | **Gray pill with an ×**. A light gray pill: the column name in bold, the value, and an × to remove it. |
| How many things wait behind a tab, button or icon | **Brackets for how many; orange only for what waits for you**. 'Open (12)' and 'Filters (2)' in the label's own words. |
| A note that more items are hidden | Settled by use: 'Show all 14' opens the rest of a list and 'Show fewer' closes it again, in small gray words (23 uses on 21 pages). |
| How far along something is ('3 of 5') | **Green when complete, amber when short**. The same words turn green when every coil is in and amber while some are missing. |
| How many rows a list shows | Settled by use: the gray line under every shared list stays ('12 of 40 rows', 84 uses on 42 pages). |
| A small colored dot that marks a state | **Only the number turns amber**. No dot; the number itself turns amber, the way a late date does. |
| An icon that stands for a state | **Three icons, one per color**. Green tick for a passed check, amber triangle for look at this, red no-entry sign for a hard stop. |
| Telling people something is new | Settled by use and Ferzam's rule (Nov 17): the 'What's new' pop-up stays the only way the ERP tells people what changed. |
| A keyboard shortcut hint | Nothing to pick: a shortcut shows as a small gray key at the right of the top-bar search, '⌘K' on a Mac and 'Ctrl K' on Windows (today it shows ⌘ everywhere). |
| Who else has this open | **Amber words with a people icon**. 'Sam has this open · 4 min' in amber words with a small people icon; your own coil reads 'you' in gray. *Ferzam's note: “"Who else has this open" as a whole will need to be redesigned”* |
| A step number in a circle | **Black circle with a white number**. The most used today: work order builder steps and load stops. |
| An amount that went up or down (+$120) | **Blue chip when less, amber when more**. A pale chip, no outline: light blue when the amount goes down, amber when it goes up. |
| A control your role can't use | Settled by how each screen is used: on desk pages a locked button looks faded, and pointing at it shows a small black lock and 'You don't have access to: …' (566 uses on 76 pages). |
| A record attached to a Lincoln chat | Follows “A filter in use, shown so it can be removed” |
| The result of a check (books balance, credit, customer or stock match) | Follows “Whether a coil fits, or a check passed” |
| A quantity with its words in a pill ('3 coils', 'Coil 2 of 4') | Ferzam's rule (Nov 17) settles this: a count with its words ('3 coils', '3 setups', '3 BOLs', '24% margin') reads as plain gray words, not a pill. |
| A suggested value you can accept with one tap | **A line of gray words with an orange Use**. No pill: the suggestion in small gray words and 'Use' in orange, the color of things you can act on. |

### Tables and lists

| Piece | Decision |
| --- | --- |
| How a main list sits on the page | Nothing to pick: the main lists (Sales Orders, Purchase Orders, Inventory and the rest) share one table. |
| How tall the rows of a list are | Nothing to pick: every main list uses the same rows, 14px words about 48px apart. |
| The bar above a list: search, filters, columns | Nothing to pick: every main list has the same bar. |
| Sorting a list by a column | **Small arrow on the sorted column only**. Click a column name to sort; a small arrow appears next to that one name. |
| Filtering a list by one column | Nothing to pick: there is one version. *Ferzam's note: “sometimes this funnel is on the left of the field name and sometimes it is on the right. should that be standardized?”* |
| Filters panel beside a list | Nothing to pick: the Filters button opens the same panel on every list, at the left, with one section per column you can filter (the Heats and Work Orders pages choose their own sections). |
| The filters that are on, shown above a list | Follows “A filter in use, shown so it can be removed” |
| Choosing and arranging a list’s columns | Nothing to pick: the Columns button opens the same menu on every list. |
| A list on a phone | Nothing to pick: on a phone every main list turns each row into a card, so it reads without scrolling sideways: the first column in bold, the second under it, the rest as small label-and-value pairs, and an arrow when the card opens something. |
| Ticking rows in a list | Nothing to pick: lists that act on several rows at once get a column of tick boxes at the left. |
| Rows that open to show more | **An arrow in its own column at the left**. A narrow first column with a small arrow on every row that can open; the arrow turns down when open. |
| Tables built inside a page | **Small gray column names, thin lines**. 12px gray column names, a thin beige line under each row, text lined up with the card edge. |
| Totals at the bottom of a table | **Light gray band with a small gray "Total"**. The totals sit on the same light gray band as a main list’s column names, under a slightly thicker line; "Total" in small gray. |
| Heading rows that group a table's rows | **Small gray words, no band**. 11px bold gray words with a little space above; no band or line of its own. |
| What a list does when there are many rows | **More rows load as you scroll**. Near the bottom the next rows load by themselves, with gray placeholder rows while they come; "200 of 4,512 rows" and a Load more button underneath. |
| What an empty table says | Follows “A list or section with nothing in it” |
| What a table shows while it loads | Follows “Something is still loading” |
| Column names that stay while rows scroll | **They stay at the top on their gray band**. The row of column names stays pinned at the top of the list while the rows move under it. |
| Downloading a list to Excel | Nothing to pick: there is one button, a small white "Export to Excel" with a download icon in the bar above the list, left of Columns, with a spinner while it works. |
| Picking one row in a pop-up | **Click the row**. The whole row is the button: it turns faint orange when you point at it, and a click picks it and closes the pop-up. |
| Lists of records that are not tables | **Thin lines between rows, no box**. One record per line with a thin beige line between them and nothing around the list. |
| Problems that need attention | Nothing to pick: there is one version, on the Dashboard and the Today page. |
| A record number in a table that opens the record | Follows “A record number that opens the record” |
| A small second line under a cell’s value | **12px gray**. 12px words in the middle gray. *Ferzam's note: “small second lines look terrible. use these as sparsely as possible.”* |
| What an empty cell shows | Follows “A field or cell with no value” |
| How numbers sit in a column | **On the right, digits under each other**. Numbers end at the right edge and every digit is the same width, so ones sit under ones and the decimal points line up. |
| Where the unit of a number is written | **With every number in a table; in the label of a box**. Each cell reads "24,180 lbs" or "$0.4235/lb"; a box you type into says its unit in its label, "Weight (lbs)". |
| Money in a cell | Follows “How numbers, money and percents are written” |
| Weight in a cell | Follows “The word written after a weight” |
| Dates in a cell | Follows “How dates and times are written” |
| A row's status in a table | Follows “A record's status in a list row, line or card” |
| Buttons inside a row | **White button with a thin outline**. A small white button with a thin gray outline and bold 12px words. |
| Typing a value inside a row | Nothing to pick: these are two jobs. |

### Buttons, links and menus

| Piece | Decision |
| --- | --- |
| The standard button: which kinds | **Five kinds: black, white, no box, red, amber**. Black for the main action, white with a border for every other action, no box for quiet ones, red to void or delete, amber to go past a warning. |
| How tall a button is | **Four heights: 32, 36, 44 and 56px**. Small for table bars, rows and cards; regular for pages and pop-ups; large for the work order builder and dock footers; 56px for floor screens and the scanner. |
| Buttons repainted in other colors | Follows “The standard button: which kinds” |
| Buttons that show only an icon | **Gray icon in a 32px square, no border**. A 16px gray icon; a light gray square shows when pointed at. |
| The X that closes, clears or removes | Nothing to pick: one X per job, as most screens have today. |
| Copying text to paste elsewhere | **White square with only a copy icon**. 36px white bordered square beside the field; the icon turns into a check for a moment. |
| Adding a line or item inside a form | **Small white button with a plus**. 32px white bordered button with a plus and plain words: "Add line", "Add a pickup". |
| Starting a new record | **Black, regular height**. Solid black 36px button with a plus at the top right of the list: "New sales order", "New work order". |
| Removing a line from a list | **Gray, turns red when pointed at**. A gray trash can in a 32px square with no border; it turns red on the line you point at. |
| Cancel or Close that only backs out | **White with a border**. White button with a thin border saying "Cancel" or "Close". |
| Delete, cancel, void, remove or undo | **Plain, like the buttons beside it**. "Void invoice" is a white button like Email and Print, and a normal line in a menu; the warning comes in the "Are you sure?" step after it. |
| A record number that opens the record | **Orange, always underlined**. Orange words with a faint orange line under them that darkens when pointed at; a click opens the record’s pop-up with "Open full page". |
| Words that take you somewhere | **Orange words, underlined when pointed at**. Orange words with a line only when pointed at. |
| Going from a pop-up to the full page | Ferzam's Dec 4 rule decides it: a record number opens a pop-up, and every record pop-up has "Open full page" in its header with the small new-tab icon beside it, as today. |
| Links that leave the app, open a file or start an e-mail | **Orange words with an arrow-out icon**. Orange words with a small arrow out of a box; opens in a new tab or your mail program. |
| Buttons that open a menu | **Three dots on both**. A white square with three dots on the record and three dots in a row on each line. |
| Lines inside a menu | **Icon and words**. A 16px gray icon before the words; a lock takes the icon’s place on a line your role cannot use. |
| Attachments, scan paperwork and dictation | Follows “Adding files” |
| Export to Excel and download | Nothing to pick: the table’s built-in "Export to Excel", a small white button with a download icon already on 43 pages, becomes the one look for every export and download, and each says what you get ("Export to Excel", "Download PDF"). |
| Search, ask Lincoln, voice and help | Follows “Search and 'Find a page' boxes” |
| Where a page puts its main buttons | **Page buttons by the title, list buttons above the table**. Buttons for the whole page sit right of the title; buttons that act on the list (Print list, Export to Excel, Columns) sit in the row above it, beside the search box. |
| Action bars for ticked rows | **White card at the bottom of the screen**. A white card with a shadow that stays at the bottom while the list scrolls: what is ticked on the left, buttons on the right. |
| How buttons line up at the bottom of a pop-up | Follows “The button row at the bottom of a pop-up” |
| The main button of a pop-up | Follows “Color of the yes button in a confirm” |
| A button while it is working | **A spinner and "Saving…"**. A spinning circle and the words "Saving…", as Scan paperwork and Email documents do. |
| A button you cannot press right now | Nothing to pick: every standard button already fades to 40% when it cannot be pressed yet, and the hand-built ones that fade anywhere from 30% to 70% move to the same 40%. |
| Keyboard shortcut hints | Follows “A keyboard shortcut hint” |

### Fields, pickers and forms

| Piece | Decision |
| --- | --- |
| A one-line box you type into | **Three heights: desk, inside tables, floor**. The most used today: 36px on desk forms and pop-ups (651 uses), 32px inside table rows (94), 48px on floor screens. |
| How a typed number looks inside its box | **Right in table rows, left on forms**. In a table of lines the typed weights and prices line up on the right with the amounts and the total. |
| A box for finding rows in a list | **A magnifier in every search box, at the three box heights**. The list toolbar search (56 uses, the most used today) everywhere: 36px on lists, 32px inside small pop-ups, 48px on floor screens. |
| A box for several lines of text | **Two heights: notes and e-mails**. The most used today. |
| Pick one value from a short, fixed list | **The LineSight dropdown everywhere**. The most used today (127 uses at all sizes). |
| Pick one item from a long list by typing | **In a search line at the top of the open list**. The most used today (103 uses). |
| Pick a steel grade | **Two picks: product type, then grade**. A product type picker, then a grade picker that lists only that type’s grades. |
| Pick a product type | A product type is picked from the company’s own list with the shared searchable picker, as on the PO page today. |
| Pick a finish | A finish is picked from the company’s finish list with the shared searchable picker; on order lines "ANY" comes first, for a customer who accepts any finish. |
| Type a gauge (thickness) | Every gauge box catches a gauge number typed where inches belong (14 instead of 0.0747). |
| Pick a rack or storage location | One location picker everywhere: racks grouped by area, rack codes in bold, a red outline when the rack is unknown (a hard stop: the coil cannot be put away there). |
| Pick a carrier (trucking company) | Follows “Pick where an order ships to” |
| Pick where a purchase ships from | Follows “Pick where an order ships to” |
| Pick where an order ships to | One way to pick an address and add a missing one: the shared searchable picker lists the customer’s ship-tos with street and town on each line, and its last line, "+ Add ship-to…", opens a small pop-up that adds one and uses it. |
| Pick a customer | Follows “Pick one item from a long list by typing” |
| Pick a vendor | Follows “Pick one item from a long list by typing” |
| Pick a customer part number | Follows “Pick one item from a long list by typing” |
| Reserve incoming steel for a customer | Holding steel for a customer is one row everywhere it fits (PO lines, coils, Access import): what it is held for, the customer, the order or part, and why. |
| Decide what happens to a staged shipment | One picker: for each staged shipment, a box with two choice cards, the same in its own pop-up and inside the unwind order pop-up. |
| Ask if a number was typed in the wrong unit | Nothing to pick: it already follows Ferzam's Dec 4 rule (amber = you may go past). |
| Say whether a piece is a coil or a sheet bundle | **A dropdown (as today)**. The shared dropdown showing "Coil"; open it to switch to "Sheet bundle". |
| Where the unit of a number is shown | Follows “Where the unit of a number is written” |
| Date and time boxes | Every date, date-and-time, time and month box is the shared box with the browser’s own calendar, at the box heights picked under "A one-line box you type into". |
| Step through days | Follows “Stepping through days on a floor report” |
| Checkboxes | **Two sizes: 16px desk, 32px floor**. The most used today (142 uses on 72 pages): a 16px box, solid black with a white tick. |
| Round pick-one buttons | **Black**. The same black as a ticked box, a picked card and the chosen part of a strip. |
| Pick-one cards | **Black border and ring, beige fill**. The most used today (8 uses on 10 pages): staged shipment choice, cancel PO, unwind order. |
| Segmented controls | **Joined strip, chosen part black**. Options in one bordered strip; the chosen one is black. |
| On/off settings | **A tick box with the setting and a gray line under it**. The most used today (3 pages): the run options in the work order builder. |
| Plus/minus steppers | **Beige pill, 36px tall**. A light beige pill with minus and plus buttons 28 by 36px and a bold "× 4" between them. |
| Toggle chips inside forms | **Tick boxes with words**. The shared 16px tick box beside each name, in columns. |
| Sliders | The LineSight slider on the Quoting page: a thin beige track with a round orange knob, the same on every device. |
| Adding files | **The Scan paperwork and Upload a file buttons (as today)**. The most used today (10 uses on 23 pages): Receiving, new PO, toll receive, shipments. |
| Speaking into fields | Nothing to pick. |
| Field labels | **Three sizes: 14px desk, 12px in rows, 16px floor**. The most used today: 14px near-black above desk boxes (513 uses), 12px over the boxes of an order line row (110), 16px on floor screens. |
| Required-field marking | **The three marks from Ferzam's rule only**. A red star after the label, a red outline on an empty required box, and "Still needed: …" beside Save. |
| Hint text by a field | Two kinds of hint, one look each. |
| Errors on a field | A value that must be fixed before saving gets a red outline and a 12px red sentence under the box that says what is wrong (Ferzam's rule: red is a hard stop). |
| Form layouts | Ferzam's reference, the sales order page: named groups with the name at the left and fields four across, on create pages and record pages, for editing and for reading (two across on an upright tablet, one on a phone). |
| How a record is edited | Ferzam's rule: Edit turns the groups into boxes right where they are, with "Still needed", Cancel and Save changes at the section heading, as on the sales order page. |
| Editing a value where it is shown | **A dotted underline**. The most used today (8 uses on 8 pages): the value has a dotted underline; a click turns it into a small box. |
| Where Save sits on a form | **A white card that floats at the bottom**. The bar stays in view while the page scrolls and can carry the order total. |
| Picking several values | The column filter checklist in every list’s Filters (43 pages) is how a person picks several values. |

### Pop-ups, notices and messages

| Piece | Decision |
| --- | --- |
| How wide a pop-up window is | **Four widths**. One width per job: a short question, an ordinary form, a wide form or a record, a table. |
| What scrolls in a long pop-up | **Title and buttons stay, the middle scrolls**. The title stays at the top and the buttons at the bottom, each with a thin line; only the fields between them scroll. |
| The button row at the bottom of a pop-up | **Bottom right, Cancel then the main button**. The most used today. |
| The heading at the top of a pop-up | **Heading font, 18px bold**. The most used today. |
| How a pop-up closes, and whether typed work is protected | One sensible answer, already on 241 pop-ups: the X in the corner, Escape and Cancel close a pop-up at once when nothing in it changed, and ask first when something did. |
| Asking before unsaved work is thrown away | **'Save your changes?' with Save in it**. The most used today. |
| Asking "are you sure?" before an action | **Like every other pop-up: blurred page, X in the corner**. The same pop-up as any form, only short, with a question as its title. |
| Color of the yes button in a confirm | **Red to delete or cancel, amber to go past a warning**. Red only on Delete, Void and Cancel; amber on Go ahead past a warning; every other yes is the normal black main button. |
| Small panel that opens next to a button | **Compact, 13px words**. The most used today. |
| Explanation that shows when pointing at something | **Small white bubble**. The most used today. |
| A record opened from its number | Ferzam's rule (Dec 4): a record number opens a pop-up with 'Open full page'. |
| Panel that slides in beside the page | Ferzam's rule (Dec 4): side panels only for Lincoln chat and the scheduling screens. |
| View that covers the whole screen | Each of these covers the screen because its job needs all of it: the scanner's sheets and camera, the work order builder's enlarged coil and order lists, and the old-school inventory sheet; the scanner ones are asked under Floor screens. |
| Search and ask window | Only one version: the search window that opens from the top-bar box or Cmd-K, near the top of the screen over a lightly dimmed page, full screen on phones. |
| Pointing out a button after following a link | Only one version: when a link leads to a particular button, the page scrolls to it and an orange glow pulses around it three times. |
| What shows while something prints | Two cases, one version each: a print button that stays on screen shows the progress on itself ('Printing 4 of 6…', then Printed, or Retry if it failed). |
| Message that pops in at the corner | Ferzam's rule: no success pop-ups; the page itself shows what an action did. |
| Colored box with a message on a page | **Thin border, words only**. The most used today. |
| One colored line of text, no box | Two jobs, one version each: a short amber line with a warning triangle for something a person may go past (Ferzam's amber rule; mostly the work order builder), and the small counter under a text field ('27/30') that turns red when the text is too long to be saved, a hard stop. |
| Message written on the page after an action | **A green line with a check**. '✓ Route saved' in green next to the button. |
| Message that takes the place of the whole page | The three whole-page messages (a screen that broke, a page you cannot open, a blocked sign-in) share one layout: a centered heading, one gray line saying what to do, and one or two buttons. |

### Floor screens and the scanner

| Piece | Decision |
| --- | --- |
| Choosing which line or station you work at | **Chips in a gray track (as today)**. The most used today, on Slitter Schedules and the machine board. |
| A two- or three-way switch on a floor screen | Follows “Segmented controls” |
| The big button that moves a job to its next step (Run Jobs) | **Black, with amber Resume and green Complete (as today)**. Start and Run setup are black, Resume is solid amber and Complete is solid green. |
| Back and confirm buttons at the bottom of a floor pop-up | Follows “Color of the yes button in a confirm” |
| Other large buttons inside floor screens | Follows “How tall a button is” |
| Stepping through days on a floor report | One row everywhere you step through days (Daily Production, Truck schedule): a back arrow, the date box, a forward arrow and Today, all 48px tall so a finger hits them on a tablet. |
| Picking one or several things from big rows or tiles | Two shapes. |
| One-tap preset values | Follows “Segmented controls” |
| Typing a weight, count or measurement on the floor | **48px box, unit in the label**. A 48px box with 18px digits and the unit written in the label above. |
| Typing words on a floor screen | Follows “A one-line box you type into” |
| Choosing from a list on a floor screen | Follows “Pick one value from a short, fixed list” |
| Big text read from across the floor | **Three sizes: 36, 24 and 20px**. The job number at 36px, questions and card titles at 24px, line names and other facts at 20px bold. |
| A count or weight shown on its own on a floor screen | Follows “Headline numbers” |
| The top of a floor screen | **One slim row**. Run Jobs and Slitter Schedules today. |
| Cards, boxes and list rows on floor screens | Follows “A white content card” |
| Where a job stands: step strip, day timeline and run log | Four parts with four jobs, all kept: the step strip, the bar that keeps the next step in reach while you scroll, the day's timeline and the run log. |
| One job in the day timeline (Run Jobs) | One card for every job in the day timeline, with its state written in plain words at the right (Ferzam's Nov 17 rule): Done 9:40 AM, On the line, Paused in amber, Canceled. |
| Changing the order jobs run in | **Press and hold, then drag**. Slitter Schedules today. |
| What the knives are set to: setups, cut lines and breaks | **Bold words, no tags**. Break at 36" OD and Pull off uncoiler are written as bold black words. |
| A picture of the coil and where the knives cut it | **Coil picture with a line under each row**. Run Jobs today. |
| Notices inside a floor screen | Follows “Colored box with a message on a page” |
| A note the operator opens to read | Both fold-open notes (what the customer says, packaging instructions) take one look: a 56px bar you tap to open, in gray (blue means nothing). |
| A pop-up opened on a floor screen | Follows “How wide a pop-up window is” |
| Tables on floor screens | Follows “Tables built inside a page” |
| How long something has been going on | Written as plain words that count up every minute: "waiting 25 min" on Transfers, "Paused · 14 min" on Run Jobs, which today only changes when the page reloads. |
| Small flags on a job (HOT, PVC, Setup now, Toll and others) | Follows “A flag that says act now, or that something is late or blocked” |
| The frame every scanner screen sits in | One frame for every scanner screen, as today: the top bar (44px back arrow, 18px title, waiting pill, network dot, profile) over one column at most 512px wide. |
| Titles on scanner screens, sheets and prompts | Three heading levels: 18px in the top bar, 20px for a sheet or prompt (the 24px full-screen sheet title drops to it), 16px for a section of a list. |
| A thumb-sized button on the scanner | Follows “The standard button: which kinds” |
| An icon-only button on the scanner | Follows “Buttons that show only an icon” |
| Typing a number or a note on the scanner | One scanner box, as today: 56px tall with 18px text, a step taller than the 48px floor box, because it is used one-handed on a phone. |
| Picking from a list on the scanner | Scanning the rack label stays the first way to pick a location. |
| The small caption over a field or a fact | Follows “Field labels” |
| One fact about the scanned thing | Follows “A record's facts: each label with its value” |
| What a scan turned out to be | One result card for every scan: the tag number large, the two facts the floor looks for (weight, location) in 20px bold, the rest in 14px, and the status as a muted word instead of a colored pill (Ferzam's Nov 17 rule). |
| Asking whether a tag's location should change | **Now and Going to, then a black button**. The Move screen today, the most used today (tied: each of the three is on one screen). |
| A tag-number chip or status on the scanner | Tag numbers on a skid keep the light gray chip, one size (14px). |
| One item in a list the floor works through | Each item is its own white card at least 56px tall, with a gap between cards, as on the scanner today ("Lists of records that are not tables" keeps big tap rows for floor screens). |
| A message the floor must read on the scanner | Follows “Colored box with a message on a page” |
| Telling the floor a scan worked | **The buzz and the green row only**. The phone buzzes once and the scanned row turns pale green with the count going up. |
| Something over the scanner screen (sheet, prompt, confirm) | Two sizes: the full-screen sheet for longer tasks (Scrap, Photo again) and the white card in the middle, screen dimmed, for a short yes or no. |
| Scanning with the phone camera | **Orange aiming box, white Done**. The black camera screen keeps its orange aiming box; Done at the bottom becomes the white scanner button with black words. |
| Photographs on the scanner | The Photograph the tag button with square thumbnails three across, in three states: sent, waiting to be sent (an amber Waiting strip), and not loading. |
| Whether the scanner is online and what it still holds | **Amber dot, solid amber send bar**. The network dot turns solid amber with a crossed-out cloud; the 3 waiting pill and the Tap to send bar stay solid amber. |
| The tiles on the scanner's first screen | **One big tile, three small tiles across**. Today's layout, so the most used today: a large black Take inventory tile, then Move, Lookup and Take pictures as three white tiles side by side. |
| Which rack is being counted and how far along | The only version, kept: the rack code in 30px bold on the left, found of total in 24px on the right, and the whole count's progress in small gray text. |
| Typing a weight or piece count on the scanner | Built from the scanner's shared pieces, as on the bring-it-back form: a caption with the unit (Weight (lbs)), the 56px box and the full-width black button. |
| Waiting for the scanner to load something | Follows “Something is still loading” |
| An action the person's role may not do | Follows “A control your role can't use” |
| An underlined word inside a scanner message | Follows “Words that take you somewhere” |
| A short line explaining an action on the scanner | One plain 14px gray sentence near the button. |

### Printed paperwork

| Piece | Decision |
| --- | --- |
| Printed paperwork (each kind of sheet) | Each sheet stays as it is, outside the kit: paper never turns dark, and each sheet has its own job (coil tags, BOL, packing list, invoice and the rest). |
| A print button that shows how the print went | One print button that shows how the print went on itself: it counts while printing, then reads Printed, or Retry when it failed, so nobody wonders whether a slow printer is a dead one. |
| A print action that does not show how the print went | A print button on a page becomes the print button above, so it too shows how the print went. |
| A print now? prompt or tag picker | Three jobs, one version each: picking which cut tags to print (56px rows and buttons), the scanner's print sheet that rises from the bottom, and the tablet's printer message. |

## Ferzam's notes

- **Where the kit lives** — “i want a PR that updates the carbon design kit with our choices here and updates all ERP pages based on the choices here”
- **A page's title area** — “one row band. currently the band is so large and takes up too much space”
- **A record's header: number, status and buttons** — “create a seperate artifact to design this sales order header. include the most dense version possible, so that we can work off the edge case. i'll need to examples of fields that go here, and the text that usually surrounds them”
- **Going back to where you came from** — “replace sales order with "Back" 
sales order is misleading because you can land on a sales order record from a page that isn't the sales order page, and then if you click that button you don't go back to sales order page. that is the intended behavior, the button just needs to be renamed.”
- **The remote-help button** — “need to redesign where this goes, because sometimes it covers buttons or other important info”
- **Headline numbers** — “these should never have the small text underneath like "542,700 lbs"”
- **Who else has this open** — “"Who else has this open" as a whole will need to be redesigned”
- **Filtering a list by one column** — “sometimes this funnel is on the left of the field name and sometimes it is on the right. should that be standardized?”
- **A small second line under a cell’s value** — “small second lines look terrible. use these as sparsely as possible.”

## Picks that go against another pick (built as picked)

| Pick | Goes against |
|---|---|
| An amount that went up or down: blue chip when less, amber when more (`DeltaChip`) | Blue means nothing |
| Result line after an action: green with a check (`ResultLine`); the Run Jobs Complete button: solid green | Green = only a passed check or a match |
| A record's own status as a Status field (`StatusText`) | The record header puts the status beside the number; the header is being redesigned separately |

## Settled while building

- The page-title band's title is 24px (`text-2xl`): the drawn 22px is not one of the eight sizes.
- Form field labels are 14px (the "Field labels" pick); 13px stays for column headings and a record's gray fact labels.
- The chosen line in an open dropdown is soft black (chosen = black), not the pale orange in the drawing.
- Floor pop-up titles are 24px: there is no 20px size.
- The column filter funnel sits to the right of the column name, after the sort arrow, on every list (Ferzam asked for it to be standardized).
- Floor and scanner buttons are 56px (the button-height pick); floor text boxes are 48px.
- Rows in a table use the shared beige line color, slightly warmer than the lines some ERP tables draw today.
