# Zenish UI catalog

Install any item with `npx shadcn@latest add ZenishLLC/zenish-ui/<name>`.

## Actions

- **button**: A button with eight variants, eight sizes and a loading state, plus a matching ButtonLink. Use it for any action a person triggers, from the main call to action to icon buttons.
- **toggle-group**: On and off buttons, alone or in a bar. Use it for formatting tools and view options that can be combined. Not for one choice from a set; use segmented-control.
- **copy-button**: Copies text and confirms with an icon swap and a spoken status. Use it for commands, keys, links and code.
- **split-button**: A main action joined to a menu of close alternatives, plus a button group. Use it for an action with a common default and a few variations.
- **hold-button**: A button that fills while held before it acts. Use it for destructive actions that should not need a dialog. Not for actions that can be undone; act right away and offer Undo.
- **slide-to-confirm**: A handle dragged across a track, with pending and done states. Use it for payments and other commitments, mostly on phones.
- **reactions**: Emoji counts with rolling numbers and a springy picker. Use it for quick responses to messages and posts.
- **theme-toggle**: Light, dark and system, remembered between visits. Use it for letting people choose a theme.
- **like-button**: A heart that pops, with a rolling count. Use it for liking or saving one thing. Not for several kinds of response; use reactions.
- **status-button**: A button that goes from label to progress to result, changing width as it moves. Use it for saving, sending and publishing. Not for actions that open something; use button.
- **gooey-menu**: Actions that pull out of one round button like drops of ink. Use it for two to four quick actions floating over content. Not for long lists; use menu.
- **swipe-actions**: A row that slides aside to show its actions. Use it for archive and delete in lists on phones.

## Forms

- **field**: A label, help text and error message wired to one control. Use it for every labeled input, select or textarea in a form.
- **input**: A text input in three sizes, with a group for icons and trailing controls. Use it for single-line text, email, search and URL entry.
- **select**: A menu for picking one option, with icons and descriptions. Use it for choosing one of about 4 to 15 known options. Not for long lists that need search.
- **checkbox**: A checkbox whose mark draws itself, with label, description and mixed state. Use it for turning independent options on or off inside a form. Not for settings that apply immediately; use switch.
- **switch**: A toggle whose thumb stretches while pressed. Use it for a setting that takes effect right away. Not for options saved with a form; use checkbox.
- **textarea**: A text box that grows with its content up to a limit. Use it for notes, comments and descriptions. Not for a chat box; use prompt-input.
- **radio-group**: One choice from a few, as a list or as selectable cards. Use it for two to six options that deserve to be seen together. Not for long lists; use select.
- **segmented-control**: A compact choice whose highlight glides between options. Use it for two to five short modes, such as Day, Week and Month. Not for switching whole panels; use tabs.
- **slider**: A slider for one value or a range, with live values and marks. Use it for picking an approximate amount. Not for exact amounts; use number-field.
- **number-field**: A number input with steppers, keyboard steps and currency or unit formats. Use it for exact quantities, prices and percentages.
- **otp-input**: Separate boxes for a one-time code, with paste and autofill. Use it for two-factor and email verification codes.
- **password-field**: A password input with a show button and an optional strength meter. Use it for sign-in, sign-up and password changes.
- **combobox**: A searchable picker for one option, or several shown as chips. Use it for choosing from more than about 10 options. Not for short fixed lists; use select.
- **tag-input**: Free text that turns into removable tags, with validation. Use it for labels, email lists and keywords people make up. Not for picking from known options; use combobox.
- **calendar**: A month grid for one day or a range, with full keyboard control and limits. Use it for picking dates inside a page or panel. Not for a compact field; use date-picker.
- **date-picker**: Fields that open a calendar for a date or a range, with presets. Use it for dates in forms and report filters.
- **time-field**: A time you type or nudge with arrow keys, in 12 or 24 hours. Use it for start times, reminders and opening hours.
- **file-upload**: A drop area with type and size checks, progress, retry and remove. Use it for attaching documents and images.
- **rating**: Stars to give a score, or to show an average with partial stars. Use it for reviews and satisfaction scores.
- **inline-edit**: Text that becomes a field where it stands. Use it for renaming titles and editing single values in place. Not for several fields at once; use a form in a dialog.
- **color-picker**: A color area, hue bar, hex field, screen picker and swatches. Use it for choosing a brand, label or theme color.
- **phone-input**: A phone field with a searchable country list that formats as people type. Use it for phone numbers in sign-up and checkout.
- **emoji-picker**: A searchable emoji grid with arrow keys and names. Use it for reactions, status and page icons.
- **signature-pad**: A pad that turns drawing into smooth vector paths, with undo. Use it for signing agreements and deliveries.
- **wheel-picker**: A drum of options that snaps into place. Use it for times, dates and sizes on phones. Not for long lists on desktop; use select.
- **filter-chips**: Toggles that join into one shape when neighbors are on. Use it for quick filters above a list. Not for one choice from a set; use segmented-control.
- **mention-input**: A text box that finds people when you type @ and marks their names. Use it for comments and team messages.
- **scrub-input**: A compact number field whose label is dragged to change it. Use it for size and position in design tools and inspectors. Not for ordinary forms; use number-field.
- **shortcut-recorder**: A field that captures a key combination. Use it for letting people change keyboard shortcuts.
- **expanding-search**: A search icon that opens into a field. Use it for search in a crowded toolbar. Not for pages where search is the main task; use input.
- **range-histogram**: A range slider under the shape of the data. Use it for price and size filters. Not for ranges with no data to show; use slider.

## Navigation

- **tabs**: Tabs with a sliding indicator in segmented, underline and pill styles. Use it for switching between views of the same thing.
- **breadcrumb**: A path back up, with middle levels folded into a menu. Use it for showing where a page sits in a hierarchy.
- **pagination**: Page buttons whose arrows never shift. Use it for moving through numbered pages of results.
- **sidebar**: App navigation that collapses to an icon rail and becomes a drawer on phones. Use it for the main navigation of a web app. Not for marketing sites; use navigation-menu.
- **navigation-menu**: A site header menu whose panel slides and resizes between sections. Use it for the top navigation of a marketing or docs site.
- **stepper**: Numbered steps with done, active and upcoming states. Use it for checkout, setup and other flows with a fixed order.
- **dock**: Icons that swell under the pointer. Use it for a small set of tools or apps in a playful interface. Not for primary navigation with more than about 8 items; use sidebar.
- **tree-view**: Nested items with guides and the full tree keyboard pattern. Use it for files, folders and other deep hierarchies.
- **table-of-contents**: Section links with a marker that follows the reader. Use it for docs and long articles.
- **bottom-nav**: A floating tab bar whose active item widens to show its name. Use it for the main sections of a phone app. Not for desktop; use sidebar.
- **menubar**: A row of menus like a desktop app. Use it for editors and tools with many commands. Not for websites; use navigation-menu.
- **user-menu**: An account button for a sidebar or header, with its menu. Use it for profile, settings and sign out.

## Overlays

- **dialog**: A centered modal with header, body and footer parts. Use it for a short task or decision that needs full attention.
- **menu**: Dropdown and right-click menus with submenus, checkboxes and shortcuts. Use it for a list of actions behind one button or a right click. Not for choosing a form value; use select.
- **tooltip**: A short label on hover and focus. Use it for naming icon buttons and explaining truncated text. Not for content people need to read or click.
- **alert-dialog**: A confirmation that must be answered, with a pending state for async actions. Use it for confirming something hard to undo. Not for routine forms; use dialog.
- **drawer**: A panel from the right, left or bottom that can be swiped away. Use it for editing details without leaving the page, and sheets on phones.
- **popover**: A small anchored panel for settings or a short form. Use it for controls that belong to one button. Not for plain text hints; use tooltip.
- **hover-card**: A preview that appears when someone rests on a link. Use it for previewing a person, page or record behind a link. Not for information found nowhere else.
- **command-palette**: A keyboard-first search over commands, with groups and shortcuts. Use it for fast access to actions and pages in an app.
- **tour**: A spotlight that steps through parts of the page. Use it for introducing a new screen in under five steps. Not for permanent help; use tooltip or docs.
- **confirm-popover**: A small confirmation next to the button that was pressed. Use it for light confirmations, such as removing one row. Not for serious or irreversible actions; use alert-dialog.
- **radial-menu**: Actions in a ring around the pointer on right-click or long press. Use it for three to eight frequent actions on a canvas or picture. Not for long lists; use menu.

## Feedback

- **spinner**: An eight-blade spinner that inherits text color. Use it for short waits with no known progress.
- **toast**: Stacked notifications with tones, actions, promises and swipe to dismiss. Use it for confirming a finished action or reporting a background result. Not for errors tied to one field; use field.
- **alert**: An inline message in five tones with room for one action. Use it for a condition that affects the page the person is on.
- **progress**: A labeled bar with known or unknown progress. Use it for uploads, imports and quotas.
- **skeleton**: Shimmering placeholders for boxes and text. Use it for holding the layout while content loads.
- **empty-state**: An illustration, a reason and one next step. Use it for lists and pages with nothing in them yet.
- **live-island**: A dark pill for one ongoing activity that opens in place. Use it for a call, timer or upload that continues while people work.
- **countdown**: Days to seconds with rolling digits. Use it for launches, sales and deadlines.
- **loader**: Six animated ways to wait that scale with text. Use it for a page, panel or button that is loading. Not for content whose shape is known; use skeleton.
- **notification-stack**: Notifications resting in a pile that fans out, with swipe to dismiss. Use it for grouping several notices from one source. Not for a full history; use notification-center.
- **pull-to-refresh**: A scroll area that reloads when pulled past its top. Use it for feeds and lists on phones.

## Data display

- **card**: A surface in raised, tray and outline styles, with header, footer and inset parts. Use it for grouping one piece of related content.
- **badge**: A small label in seven tones with an optional live dot. Use it for status, category and version labels.
- **avatar**: A picture or tinted initials with presence, plus an overlapping group. Use it for people, teams and workspaces.
- **table**: Table parts with aligned numbers and sideways scrolling. Use it for simple read-only rows. Not for sorting, filtering or selection; use data-table.
- **accordion**: Sections that open and close, as lines or cards. Use it for FAQs and optional details.
- **scroll-area**: A scroll container with a quiet scrollbar and faded edges. Use it for lists that scroll inside a fixed panel.
- **separator**: A hairline, with an optional label. Use it for dividing groups when spacing alone is not enough.
- **kbd**: Keyboard keys that screen readers can name. Use it for showing a shortcut.
- **data-table**: A table with search, sorting, selection, bulk actions, paging and loading rows. Use it for managing a list of records. Not for a few read-only rows; use table.
- **list-item**: A row with media, text and trailing content, as a plain row, link or button. Use it for settings, people, files and search results.
- **stat**: A figure with its change and room for a small chart. Use it for headline numbers on a dashboard.
- **timeline**: Events in order, with icons, tones and attached content. Use it for history, audit logs and activity.
- **carousel**: Slides on native scroll snapping, with dots and arrows. Use it for photos, quotes and cards that do not all need to be seen.
- **sortable-list**: Rows reordered by drag or arrow keys, with spoken updates. Use it for priorities, playlists and field order.
- **image-compare**: Two images under a draggable divider. Use it for before and after views.
- **resizable**: Two panels with a divider for pointer and keyboard. Use it for editors, inspectors and mail layouts.
- **expandable-card**: A card that grows into a dialog and shrinks back to its place. Use it for a gallery of items with short details.
- **lightbox**: A picture grid that opens full screen. Use it for photo galleries and product pictures.
- **json-viewer**: A folding tree of JSON with copy. Use it for API responses, logs and settings.
- **swipe-deck**: Cards thrown left or right, with buttons and undo. Use it for quick yes or no sorting.
- **audio-player**: Playback with seeking, speed and skip. Use it for podcasts, music and recordings. Not for short clips in a chat; use voice-note.
- **qr-code**: A real, scannable code in dots or squares, with room for a mark. Use it for opening a link or joining a network from a phone.
- **video-player**: Playback with quiet controls, captions, buffering and keyboard keys. Use it for product tours, lessons and recordings.
- **cover-flow**: Covers that turn aside around the one in front. Use it for albums, books and posters. Not for comparing details; use a grid.
- **folder**: A folder whose papers lift out on hover. Use it for collections of files or projects. Not for dense file lists; use tree-view.
- **ticket**: A pass with notches cut from its shape and a stub. Use it for events, travel and bookings.
- **payment-card**: A card that mirrors a form and turns over for the security code. Use it for checkout and saved payment methods.
- **device-frame**: A browser window or phone around your content. Use it for screenshots on marketing pages.
- **poll**: A question whose results appear once someone votes. Use it for quick opinions inside a post or page.
- **flip-card**: A card that turns over to show its back. Use it for flashcards and short reveals. Not for information people need to compare.
- **expandable-text**: Long text that folds after a few lines and glides open. Use it for reviews, bios and descriptions.
- **collapsible**: One section that opens and closes. Use it for advanced options and long details. Not for several sections; use accordion.
- **tree-table**: A table whose rows open to show their parts. Use it for budgets, bills of materials and nested totals. Not for flat records; use data-table.
- **link-card**: A link shown with its picture, title and site. Use it for pasted links, related articles and resources. Not for links inside a sentence; use hover-card.
- **masonry**: Uneven cards packed into even columns. Use it for photo boards and mixed notes. Not for rows people compare; use a grid.
- **terminal**: A command line session that types itself out. Use it for showing a command and its result on a docs or launch page. Not for code people read closely; use code-block.

## AI and agents

- **streaming-text**: Reserves space for an answer and announces the finished text once. Use it for token streams in a conversation.
- **message**: Pairs an author and optional avatar with a chat turn. Use it for user prompts and streaming assistant replies.
- **attachment**: Shows a file with metadata, a download link and a remove action. Use it for files attached to a prompt.
- **prompt-input**: An expanding composer with file selection, model and voice slots and a stop action. Use it for sending messages with Shift+Enter for a new line.
- **message-scroller**: Follows growing messages until the reader scrolls away. Use it for long conversations with a jump to latest button.
- **response-feedback**: A reversible helpful or unhelpful vote. Use it for rating a single answer.
- **message-actions**: Copy feedback and named actions with keyboard tooltips. Use it for retrying, sharing or saving a response.
- **suggestion-chips**: Wrapping prompt shortcuts with optional icons. Use it for starting a conversation or suggesting follow-up questions.
- **chat-history**: Searchable threads grouped by recency with a current marker. Use it for returning to earlier conversations.
- **inline-citations**: Numbered links with source previews on focus. Use it for citing evidence inside a sentence.
- **source-cards**: Linked excerpts with publisher names. Use it for showing evidence behind a response.
- **answer-card**: A concise answer with citations and sources. Use it for grounded answers to research questions.
- **code-block**: Tabbed snippets with lazy highlighting, line numbers and copy. Use it for sharing runnable examples.
- **diff-view**: Aligned before and after lines with a unified view toggle. Use it for reviewing generated patches.
- **change-summary**: Totals additions and deletions across files. Use it for opening a file from a patch summary.
- **thinking-indicator**: A quiet activity signal with an optional elapsed time. Use it for waiting for the first response.
- **tool-call**: Expandable input and result with four execution states. Use it for inspecting a tool invocation or diagnosing a failure.
- **reasoning-steps**: A connected sequence of expandable summaries. Use it for explaining how a conclusion was reached.
- **web-search**: Search query with live status and linked result snippets. Use it for following a web research task.
- **computer-use**: A live viewport with a normalized pointer and action caption. Use it for monitoring browser automation.
- **image-generation**: Stable image frame with progress and download. Use it for following an image render through completion.
- **task-list**: Checkable tasks with a completion count. Use it for working through an editable checklist.
- **agent-progress**: Segmented progress with a current task and elapsed time. Use it for tracking work across discrete stages.
- **activity-log**: Chronological events with actor, timestamp and outcome. Use it for auditing a run.
- **approval-card**: A proposed action with explicit approve and reject callbacks. Use it for pausing a run for consent.
- **permission-request**: Scoped access with one-time and session choices. Use it for requesting a tool permission.
- **plan-card**: A numbered proposal with a revision path. Use it for agreeing on a plan before a run.
- **question-card**: A single-choice question with an explicit confirmation. Use it for resolving ambiguity before work continues.
- **decision-inbox**: Pending requests with requester and age. Use it for triaging decisions across runs.
- **autonomy-dial**: Discrete levels with a plain-language policy. Use it for choosing when a run should ask first.
- **run-controls**: Pause, resume and stop actions with elapsed time. Use it for controlling an active run.
- **handoff-request**: An agent asks for a person to take over. Use it for manual steps that block automation.
- **confidence-meter**: A segmented estimate with supporting evidence. Use it for communicating uncertainty in a prediction.
- **agent-avatar**: Deterministic radial marks with working and sleeping states. Use it for recognizing agents without profile pictures.
- **agent-status**: Compact state labels with colored indicators. Use it for scanning run health.
- **agent-card**: Agent identity, current task and run metrics. Use it for checking one worker at a glance.
- **agent-roster**: Selectable workers with live status and assignment. Use it for switching between agents.
- **trace-waterfall**: Selectable spans aligned on a time axis. Use it for finding slow calls in a trace.
- **flame-graph**: Nested spans stacked by depth. Use it for profiling parent and child calls.
- **agent-swimlanes**: Timed work grouped by agent. Use it for spotting overlapping assignments.
- **agent-tree**: Nested disclosures with live worker states. Use it for following delegated work.
- **agent-graph**: Connected workers on a normalized canvas with accessible relationships. Use it for exploring a delegation network.
- **agent-handoff**: A transfer between two workers with a payload summary. Use it for showing who takes the next step.
- **run-timeline**: Ordered milestones with duration and active marker. Use it for reading a run from start to finish.
- **checkpoints**: Named snapshots with a restore callback. Use it for returning to an earlier run state.
- **branch-explorer**: Selectable branches with divergence counts and latest changes. Use it for comparing parallel attempts.
- **merge-queue**: Ordered changes with check gates and a merge action. Use it for integrating agent branches in sequence.
- **scheduled-runs**: Recurring tasks with independent enable switches. Use it for managing unattended runs.
- **model-picker**: A keyboard-accessible chooser with capabilities and cost hints. Use it for switching the model for a conversation.
- **effort-slider**: Stepped reasoning levels with tradeoffs. Use it for balancing latency and depth.
- **model-comparison**: Model outputs with latency, cost and an explicit choice. Use it for choosing between candidate responses.
- **context-meter**: Compact circular token counter. Use it for showing remaining room beside a composer.
- **context-window**: Stacked token allocation with a numeric legend. Use it for finding what occupies the context window.
- **token-budget**: Input and output totals against a run limit. Use it for tracking remaining tokens and overruns.
- **cost-breakdown**: Itemized spend with proportional bars and currency formatting. Use it for explaining the total cost of a run.
- **rate-limits**: Usage bars and reset times for multiple quotas. Use it for anticipating throttling.
- **provider-keys**: Masked key references with a management callback. Use it for opening provider settings without passing secrets.
- **mcp-servers**: Server connections with tool counts and status. Use it for managing context providers.
- **guardrail-funnel**: Progressively narrowing stage counts with drop totals. Use it for inspecting how many requests clear each policy.
- **eval-results**: Pass counts with individual scores and thresholds. Use it for checking model quality before release.
- **memory-panel**: Saved preferences with individual removal. Use it for managing what an assistant remembers.
- **prompt-library**: Searchable saved prompts with a reuse action. Use it for starting a task from a template.
- **prompt-history**: Version tabs with a full prompt preview and restore action. Use it for comparing earlier instructions.
- **knowledge-sources**: Selectable documents with indexing state. Use it for choosing which sources an answer may use.
- **voice-orb**: Layered contours driven by voice amplitude. Use it for indicating listening and speaking states.
- **voice-input**: Live amplitude samples with cancel and finish controls. Use it for capturing a dictated prompt.
- **voice-note**: Audio playback with a seek slider and transcript. Use it for reviewing a recorded message.
- **voice-session**: Live voice status with mute and end controls. Use it for holding a hands-free conversation.
- **weather-card**: Current conditions with an hourly forecast. Use it for answering local weather questions.
- **stock-card**: A price series with signed change and range selection. Use it for summarizing market movements.
- **product-results**: Product links with thumbnails, prices and distinctions. Use it for presenting a shopping shortlist.
- **email-draft**: Editable recipient, subject and body with an explicit send action. Use it for reviewing a generated email before sending.
- **comparison-answer**: A side-by-side feature table with a recommendation. Use it for answering a choice between alternatives.
- **ai-edit**: Selection-based rewrite previews with accept and reject controls. Use it for editing a passage without replacing the surrounding text.
- **workflow-canvas**: A pannable canvas of nodes people can move, connect and watch run. Use it for building automations and agent flows. Not for a fixed picture of a flow; use agent-graph.

## Charts

- **area-chart**: Filled trend chart with gradient, solid, hatched, dotted and lined fills plus stacked and percent modes. Use it for cumulative trends, volume over time and channel composition. Not for comparing many overlapping unstacked series where lines stay clearer (use line-chart).
- **line-chart**: Multi-series trend chart supporting smooth, linear and step curves, dots, glow and dashed comparison lines. Use it for tracking continuous metrics over time and comparing against a baseline. Not for discrete category comparisons (use bar-chart).
- **bar-chart**: Grouped, stacked, percent and horizontal bars with solid, hatched, duotone, gradient and block fills. Use it for comparing discrete categories or part-to-whole totals per bucket. Not for dense continuous time series with dozens of points (use area-chart or line-chart).
- **composed-chart**: Combines bars, areas and lines on one shared unit scale. Use it for showing actuals alongside a forecast or moving average in the same unit. Not for unrelated metrics with different units (split into separate charts).
- **donut-chart**: Padded, rounded donut or pie segments with a dynamic center readout and interactive legend. Use it for showing a small set of shares that sum to a clear whole. Not for more than six categories or precise ranking (use bar-list).
- **radial-chart**: Concentric radial progress arcs with recessed tracks and interactive center readout. Use it for comparing three to five goal or attainment percentages in a compact frame. Not for more than five metrics or absolute quantities without a clear ceiling.
- **radar-chart**: Polygon or circular multi-axis profile chart for comparing entities across shared dimensions. Use it for comparing two or three items across four to eight normalized scores. Not for time series or skewed scales (use line-chart or bar-chart).
- **scatter-chart**: XY plot with optional bubble sizing, series grouping and dual-axis crosshair inspection. Use it for finding correlations, clusters and outliers across two or three numeric variables. Not for ordered time progressions (use connected-scatter or line-chart).
- **sparkline**: Compact inline area, line or bar trend chart for KPI rows and tables. Use it for embedding a quick directional trend next to a headline metric without axes. Not for reading exact values across time (use line-chart or area-chart).
- **gauge**: Precision arc meter with scale ticks, target threshold notch and tabular readout. Use it for showing one bounded score or utilization percentage against a clear limit. Not for comparing many metrics side by side (use radial-chart or bar-list).
- **sankey-chart**: Multi-stage flow diagram connecting proportional nodes with smooth ribbons. Use it for showing how traffic, energy or budget splits and merges across stages. Not for simple single-step drop-offs (use funnel-chart).
- **treemap**: Squarified proportional tiles with tinted surfaces, accent edges and tooltips. Use it for comparing many parts of a whole when relative area matters more than exact rank. Not for precise comparison of close values (use bar-list or bar-chart).
- **sunburst**: Concentric hierarchical ring chart with interactive path readout in the center. Use it for exploring two- or three-level nested proportions such as bundle or disk usage. Not for flat categories (use donut-chart).
- **funnel-chart**: Tapered stage-by-stage conversion chart with counts, totals and step drop-off. Use it for tracking sequential conversion steps from awareness to activation. Not for branching paths (use sankey-chart).
- **waffle-chart**: Ten-by-ten unit grid that makes percentage shares immediately countable. Use it for presenting two to four percentage shares where unit counts feel intuitive. Not for more than five categories or continuous values (use bar-chart).
- **waterfall-chart**: Cumulative bridge chart distinguishing increases, decreases and anchored totals. Use it for explaining how positive and negative movements sum from a starting to ending balance. Not for independent category totals (use bar-chart).
- **chord-diagram**: Circular flow matrix linking group arcs with proportional ribbons. Use it for showing bidirectional transfers or traffic between three to six groups. Not for strictly directional multi-step funnels (use sankey-chart).
- **split-bar**: Single proportional horizontal bar paired with a tabular breakdown list. Use it for showing a compact budget, storage or quota split with exact percentages. Not for comparing shares across multiple time periods (use bar-chart with percent layout).
- **bar-list**: Ranked horizontal rows with tinted fill tracks behind crisp labels and counts. Use it for top-N leaderboards such as pages, referrers, queries or customers. Not for negative values or multi-series groups (use bar-chart).
- **heatmap-chart**: Matrix grid shaded across a sequential color ramp with interactive cell tooltips. Use it for spotting intensity patterns across two categorical axes such as day and hour. Not for single calendar timelines (use calendar-heatmap).
- **calendar-heatmap**: Weekly contribution grid organized by month and weekday with five intensity levels. Use it for visualizing daily activity cadence across weeks or months. Not for hourly or non-calendar matrices (use heatmap-chart).
- **dot-histogram**: Stacked unit dot plot highlighting distribution shape and peak buckets. Use it for showing small-to-medium sample distributions where discrete counts feel tangible. Not for thousands of continuous points (use ridgeline-chart or bar-chart).
- **beeswarm**: Collision-resolved swarm plot positioning every observation along a numeric scale. Use it for showing both distribution shape and individual outliers without hiding points. Not for very large datasets over a few hundred points (use ridgeline-chart).
- **ridgeline-chart**: Overlapping density curves stacked vertically to compare distributions across groups. Use it for comparing how several groups peak and shift along one shared axis. Not for reading exact stacked totals (use area-chart).
- **slope-chart**: Two-period comparison connecting start and end values with anti-collision labels. Use it for highlighting rank and magnitude shifts between two snapshots such as before and after. Not for three or more time periods (use bump-chart or line-chart).
- **bump-chart**: Smooth rank trajectory chart tracking leaderboard order across multiple periods. Use it for showing how relative rankings change over time without magnitude noise. Not for exact value trends where scale differences matter (use line-chart).
- **race-bar-chart**: Animated time-stepping horizontal bar chart with play/pause and timeline scrubber. Use it for narrating how leaders overtake one another across periods. Not for static comparison where all periods must be visible at once (use bump-chart).
- **streamgraph**: Symmetrically centered stacked area chart showing organic flow across categories. Use it for revealing broad seasonal shifts and relative ebb and flow across several categories. Not for reading exact baselines or small values (use area-chart).
- **horizon-chart**: Multi-band folded area rows for compact comparison of positive and negative series. Use it for scanning many dense time series stacked vertically in limited height. Not for single series with standard axes (use area-chart).
- **connected-scatter**: Ordered XY trajectory connecting sequential time points to show coupled evolution. Use it for tracing how two related metrics move together across quarters or releases. Not for unordered observations (use scatter-chart).
- **small-multiples**: Synchronized grid of mini area charts sharing one scale and linked hover crosshair. Use it for comparing four to nine series cleanly without visual clutter. Not for overlaying two closely related series directly (use line-chart).
- **cohort-chart**: Retention matrix triangle with soft tint shading and tabular percentage cells. Use it for tracking user or workspace retention across successive signup cohorts. Not for generic two-axis intensity matrices (use heatmap-chart).
- **brush-chart**: Focus-and-context time series chart with a draggable overview zoom window. Use it for exploring long timelines where users need to pan and zoom into detail. Not for short static ranges under a dozen points (use area-chart).
- **realtime-chart**: Canvas-backed live streaming telemetry chart with pause/resume and reduced-motion support. Use it for high-frequency live streams like ingress bandwidth, CPU load or event rates. Not for historical reporting where tooltip inspection matters (use line-chart).
- **uptime-bars**: Daily availability status strip with incident tooltips and rolling uptime percentage. Use it for status pages and service health summaries over 30 to 90 days. Not for continuous numeric latency series (use line-chart).
- **activity-rings**: Concentric goal progress rings paired with a tabular target readout. Use it for tracking two to four daily or sprint goals against explicit targets. Not for comparing shares of a single whole (use donut-chart).
- **range-area-chart**: Forecast fan chart combining observed actuals, median line and confidence bands. Use it for communicating uncertainty intervals, forecasts or min-max envelopes over time. Not for stacked composition totals (use area-chart).
- **candlestick-chart**: Financial OHLC candle chart with bullish/bearish coloring and crosshair inspection. Use it for displaying open, high, low and close price action per trading session. Not for single closing-price trends (use line-chart or area-chart).
- **order-book**: Cumulative bid and ask market depth chart with mid-price divider and spread readout. Use it for showing resting liquidity and imbalance on either side of an asset's price. Not for historical trade volume by price (use volume-profile).
- **volume-profile**: Horizontal price-bucketed buy/sell volume histogram marking Point of Control and value area. Use it for identifying high-liquidity price levels and support/resistance zones. Not for time-indexed volume bars (use bar-chart).
- **isometric-bar-chart**: Three-dimensional isometric prisms shaded with theme-token light, mid and deep faces. Use it for headline editorial or presentation metrics with four to seven discrete categories. Not for high-precision comparisons or negative values (use bar-chart).
- **dither-chart**: Ordered Bayer-dithered column chart with tactile halftone pixel density. Use it for distinctive print-inspired dashboards and brand-forward metric cards. Not for dense multi-series comparisons (use bar-chart or area-chart).
- **dot-globe**: Canvas-rendered orthographic dotted world globe with drag rotation, hubs and geodesic arcs. Use it for showcasing global edge networks, distributed traffic or regional presence. Not for precise regional comparisons where all continents must be visible at once (use dot-map).
- **network-graph**: Deterministic node-link topology graph with ego-network hover and keyboard highlighting. Use it for mapping service dependencies, entity links or small cluster topologies. Not for strict directional pipelines with flow magnitudes (use sankey-chart).
- **dot-map**: Schematic SVG world dot grid with glowing regional markers and hover inspection. Use it for displaying global locations, points of presence or regional activity in one view. Not for choropleth country shading or street-level mapping.
- **gantt-chart**: Tasks on a time line with progress, owners and dependencies. Use it for project plans and schedules. Not for a single list of dates; use timeline.

## Motion and text

- **text-reveal**: Text that arrives word by word or letter by letter, once, in view. Use it for one headline per page. Not for body text or anything people need right away.
- **text-shimmer**: A light that passes across muted text. Use it for labels for work in progress, such as Thinking. Not for headings and static labels.
- **text-morph**: Text whose shared letters slide to their new place. Use it for button and status labels that change. Not for long sentences.
- **text-scramble**: Letters that settle from random glyphs. Use it for codes, IDs and playful labels in monospace. Not for body text.
- **typewriter**: Words typed and replaced in a slot that never changes width. Use it for a rotating word in a headline.
- **number-ticker**: Digits that roll to a new value in any number format. Use it for live counts, totals and prices. Not for values that change several times a second.
- **marquee**: A looping row that pauses on hover and focus. Use it for logos and short quotes. Not for content people must read.
- **confetti**: A burst of paper from a button or point. Use it for a rare moment worth celebrating. Not for routine success; use toast.
- **tilt-card**: A surface that leans toward the pointer with a soft glare. Use it for a single hero object, such as a pass or a card. Not for lists of cards.
- **spotlight-card**: A card whose edge lights up near the pointer. Use it for feature grids on marketing pages. Not for dense product screens; use card.
- **border-beam**: A light that travels around an edge. Use it for showing that a card or input is working. Not for decoration on idle surfaces.
- **magnetic**: A wrapper that pulls its child toward the pointer. Use it for one standout button on a landing page. Not for controls inside forms and toolbars.
- **dot-field**: A dot grid that parts around the pointer. Use it for the background of a hero or empty canvas.
- **icon-swap**: One icon turning into another in place. Use it for toggles such as play and pause.
- **auto-height**: A box that glides to the height of its content. Use it for forms and panels whose content changes.
- **scroll-progress**: A line that fills as the page scrolls. Use it for long articles.
- **split-flap**: Letters that flip like a departure board. Use it for arrivals, scores and short status text. Not for sentences.
- **card-stack**: Cards resting in a pile that slide out when picked. Use it for passes, cards and tickets. Not for long lists.
- **orbit**: Items circling a center while staying upright. Use it for showing what connects to a product. Not for navigation.
- **beam**: A line between two elements with light moving along it. Use it for diagrams of how systems connect.
- **spoiler**: Words hidden under dust that scatters when pressed. Use it for answers, plot twists and surprises. Not for private data; do not send it to the page at all.
- **shader-gradient**: Slow ribbons of color drawn on the GPU. Use it for the backdrop of one hero or cover. Not for behind body text.
- **sound**: Twelve quiet interface sounds with a remembered mute. Use it for optional feedback for key moments. Not for every click; people will turn it off.
- **progressive-blur**: Blur that builds up toward one edge. Use it for the end of a scrolling list or text over a picture.
- **image-trail**: Pictures that fall behind the pointer as it moves. Use it for a portfolio or launch page moment. Not for product screens.
- **halftone**: A picture rebuilt from dots in the text color. Use it for portraits and covers with a print feel. Not for pictures people need to see in detail.
- **prize-wheel**: A wheel that spins to a result your server picked. Use it for giveaways and playful rewards. Not for anything involving money without legal review.

## Dashboards and agent screens

- **dashboard-overview**: A business home with key figures, revenue by period, top products and recent orders. Use it for the first page of a store or SaaS admin.
- **analytics-dashboard**: Metrics that double as tabs for one large chart, with ranked lists below. Use it for website and product analytics.
- **finance-dashboard**: Balance, cash flow, budgets and searchable transactions. Use it for banking, bookkeeping and spend tools.
- **usage-dashboard**: Spend against a limit, tokens by model and cost by project. Use it for showing teams what their model usage costs.
- **status-page**: Overall health, uptime per service and an incident history. Use it for telling customers whether a service is working.
- **chat-app**: Chat history, a conversation with tool calls and sources, and a composer that streams a reply. Use it for the main screen of an AI assistant.
- **agent-console**: A team of agents with live progress, a trace of each run and approvals to answer. Use it for supervising several agents at once.

## App screens

- **sign-in**: Centered sign-in card with passkey, SSO, email validation and remember state. Use it for signing in to an existing account.
- **sign-in-split**: A sign-in form alongside a full-height illustrated route panel and metrics. Use it for a branded workspace entrance.
- **sign-up**: Registration card with passkey, SSO, password strength meter and overview rail. Use it for creating an account with a name and email address.
- **forgot-password**: Centered password recovery form with neutral confirmation and resend action. Use it for requesting a password reset link.
- **verify-email**: Six-digit code verification with paste support, resend and email change. Use it for confirming an email address.
- **two-factor-setup**: Example QR preview, copyable setup key, six-digit challenge and recovery codes. Use it for enrolling an authenticator app.
- **workspace-switcher**: Searchable organization list with roles, plans, invites and workspace creation. Use it for switching between team accounts.
- **onboarding-checklist**: Grouped setup guide with live progress, time estimates and inline actions. Use it for tracking the first tasks in a new workspace.
- **onboarding-flow**: Three-step workspace setup with slug preview, region, templates and review. Use it for reviewing a new workspace before confirming.
- **import-wizard**: CSV column mapping, inline error fixes, duplicate handling and record preview. Use it for importing structured contacts from a spreadsheet.
- **settings-page**: Side navigation, profile photo, locale, notification matrix, miniature theme previews and unsaved save bar. Use it for editing personal and workspace settings.
- **notification-preferences**: Channel routing matrix, email digest cadence and quiet hours schedule. Use it for choosing how and when updates reach you.
- **roles-permissions**: Editable role capability matrix with grouped scopes and custom role creation. Use it for configuring workspace capabilities.
- **team-members**: Seat meter, searchable member directory, multi-email invite dialog and pending actions. Use it for managing team access and invitations.
- **security-sessions**: Signed-in device inventory, bulk sign-out and recent authentication log. Use it for reviewing active sessions and sign-in history.
- **danger-zone**: Archive export, ownership transfer, traffic pause and name-confirmed workspace deletion. Use it for managing irreversible workspace operations.
- **api-keys**: Scoped credential manager with environment filter, rotation, one-time secret reveal and revocation. Use it for managing named server API credentials.
- **webhooks**: Signed HTTPS endpoints with event subscriptions, test sends and recent delivery logs. Use it for managing outbound event destinations.
- **domain-setup**: Custom domain cards, copyable CNAME/TXT/CAA records, DNS verification and HSTS toggle. Use it for connecting a custom hostname.
- **billing-overview**: Plan card, usage meters, payment method, spend chart, invoices and plan switcher dialog. Use it for reviewing workspace costs and plan tiers.
- **project-list**: Filterable project directory with table and card views, progress bars and creation dialog. Use it for tracking active client engagements.
- **task-detail**: Editable title and description, subtasks progress, attachments, activity feed and properties rail. Use it for tracking an issue or production assignment.
- **activity-feed**: Date-grouped event timeline with category, search and teammate filters. Use it for reviewing recent workspace activity.
- **kanban-board**: Four-column sprint board with pointer drag slots, keyboard moves, WIP limits, filters and inline creation. Use it for organizing tasks across workflow stages.
- **inbox**: Three-pane mail client with folders, search, bulk actions, attachments, replies and j/k navigation. Use it for triaging incoming conversations.
- **comment-thread**: Threaded comments with nested replies, reactions, resolve toggle and @mentions. Use it for discussing a design or document.
- **support-chat**: Floating support chat window and launcher bubble with quick topics and retry state. Use it for answering customer support requests.
- **notification-center**: Date-grouped alerts with unread filters and inline approval actions. Use it for catching up on workspace updates.
- **file-manager**: List and grid drive with folders, breadcrumb, multi-select, upload and details rail. Use it for organizing project files and versions.
- **week-calendar**: Hourly time grid with side-by-side overlaps, all-day row, now line, popovers and phone day view. Use it for planning weekly team schedules.
- **booking-picker**: Host summary, duration and time zone selectors, calendar slots, confirm step and success state. Use it for scheduling meetings and consultations.
- **customer-profile**: Account KPIs, stakeholder directory, itemized orders, internal notes and timeline. Use it for reviewing a B2B client relationship.
- **search-results**: Faceted workspace search with category counts, author filters and highlighted matches. Use it for searching across docs, issues, threads and files.
- **product-page**: Multi-view product gallery, finish and size options, stock, delivery strip and details accordion. Use it for showcasing a physical product with variants.
- **product-grid**: Illustrated storefront with category and price facets, active chips, sorting and quick add. Use it for browsing a catalog of goods.
- **cart-drawer**: Slide-over bag with free-shipping meter, quantity controls, promo code and live totals. Use it for reviewing a shopping bag before checkout.
- **order-summary**: Itemized order confirmation with shipping details, discounts, tax and total paid. Use it for confirming purchase items and totals.
- **invoice**: Print-ready document invoice with studio header, line items, retainer credit and payment instructions. Use it for issuing a printable client invoice.
- **checkout**: Multi-section checkout with address, delivery speed, demo payment fields and sticky order summary. Use it for completing an online or net-terms order.
- **order-tracking**: Drawn parcel route map, copyable tracking reference, delivery timeline and package contents. Use it for following a shipment from dispatch to delivery.
- **seat-map**: Zoned venue chart with stage arc, accessible seats, arrow-key navigation and ticket summary. Use it for choosing event or theatre seats.
- **review-list**: Rating breakdown bars, star and photo filters, sorting, customer photos and helpful votes. Use it for reading verified customer feedback.

## Marketing sections

- **hero-split**: An illustrated introduction with a single action. Use it for launching a creative service.
- **hero-centered**: A type-led opening with a secondary link. Use it for introducing a product with a tour.
- **hero-product**: An interactive production queue beneath a launch message. Use it for showing a workflow before sign-up.
- **logo-cloud**: A responsive strip of typographic wordmarks. Use it for crediting partners and sponsors.
- **feature-grid**: Six spotlight panels with compact illustrations. Use it for explaining product capabilities.
- **feature-bento**: An asymmetric group of feature previews. Use it for giving one capability more space.
- **feature-tabs**: Tabbed workflow examples with a sample record. Use it for walking through related tools.
- **how-it-works**: A numbered sequence with concrete examples. Use it for outlining a short process.
- **pricing-table**: Plans with switchable monthly and annual totals. Use it for selecting a subscription tier.
- **pricing-calculator**: A seat estimate with annual and monthly billing. Use it for quoting a per-editor subscription.
- **plan-comparison**: A compact feature matrix with labeled rows and columns. Use it for comparing three subscription levels.
- **faq-section**: An expandable list of customer questions. Use it for answering purchase and delivery questions.
- **stats-band**: A ruled strip of publication figures. Use it for reporting a season’s output.
- **testimonial-wall**: A responsive collection of attributed quotes. Use it for sharing customer stories.
- **testimonial-spotlight**: A large pull quote paired with a print illustration. Use it for highlighting one customer’s experience.
- **cta-section**: A compact call to action with supporting text. Use it for closing a product or campaign page.
- **site-header**: A compact navigation bar with a mobile menu. Use it for linking primary pages and a sign-in route.
- **site-footer**: Grouped site links and a company signature. Use it for closing a site with product and policy links.
- **announcement-bar**: A dismissible notice with a destination link. Use it for announcing events and releases.
- **cookie-consent**: Consent choices with optional analytics. Use it for collecting a visitor’s cookie preference.
- **not-found**: An illustrated missing-page message with a return path. Use it for recovering from outdated links.
- **newsletter-signup**: An email subscription form with a confirmation state. Use it for collecting newsletter subscriptions.
- **contact-section**: A contact form with a project brief and inline validation. Use it for collecting project inquiries.
- **waitlist**: An illustrated early access form with a confirmation message. Use it for collecting addresses before launch.
- **blog-index**: A filterable journal with summaries and section labels. Use it for browsing a publication by topic.
- **article-page**: A long-form reading layout with an illustrated plate. Use it for publishing a workshop guide.
- **changelog**: A release timeline with version numbers and dates. Use it for publishing product updates.
- **team-section**: An editorial team introduction and roster. Use it for introducing a small studio.
- **careers-list**: Job openings with location and schedule details. Use it for recruiting for a team.
- **integrations-grid**: Searchable app connections with independent switches. Use it for connecting tools to a workspace.
