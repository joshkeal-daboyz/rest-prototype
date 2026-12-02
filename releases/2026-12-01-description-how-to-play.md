# Release record: description-how-to-play (1 Dec 2026)

Josh, 1 Dec 2026, in chat: "create a readme describing how to play the game and add it to the game description on the itch.io page".

Plan pass. Nothing on itch.io was changed.

## Items

- **U1 Upload:** not part of this run.
- **H1 Rows:** not part of this run.
- **D items:** none.
- **P1 Description:** below.
- **L1 Devlog:** not part of this run.
- **L2 Publish the devlog:** not part of this run.

## Josh's answers (1 Dec 2026, on a card, passed by the main session)

- P1 Description: "Approve"
- U1, H1, L1, L2: not part of this run (nothing done).

## What I read

Edit page https://itch.io/game/edit/5460087, the Description field only (`game[description]`, a textarea behind a Redactor rich editor, 689 characters). The editor's toolbar has HTML, Format, Bold, Italic, Strikethrough, Spoiler, Lists, Table, Link, Align, Video, Collapsible section and Add image. The source guide is `D:\rest-prototype\HOW-TO-PLAY.md`. Visibility, password and other settings were not touched or read for change.

## P1: Description (old and new)

### Old (exact, as on the page)

```html
<p>Rest: Circuits is a playtest prototype of the power-routing minigame from Rest. The city's feed is failing and there isn't enough power to go round. Throw breakers and switches, and spend your few spare parts on repairs, to get power to the buildings the priests want lit.</p>
<p>How to play: click a breaker or switch to throw it. Click a fault to repair it with the right part. Hover over anything to see what it is. Scroll to zoom and use the arrow keys to pan.</p>
<p>There are 25 stages. Each one builds on what the earlier ones taught you, so play them in order.</p>
<p>This is an early prototype for class playtesting. Please tell me where you got stuck and what felt unfair.</p>
```

### What changes

- Kept: the pitch paragraph, "There are 25 stages. Each one builds on what the earlier ones taught you, so play them in order.", and the playtest-feedback request (moved to the end under a heading).
- Replaced: the one-paragraph "How to play" (its "Hover over anything" line no longer matches the game) with the guide's content, tables turned into lists.
- Dropped from the guide: the "enter the password" step, and any repo links (there were none to drop). The guide's feedback line is merged with Josh's own request.
- Nothing in the new text is a link, image or table, so it needs only Format (headings) and Lists.

### New (the HTML to enter)

```html
<p>Rest: Circuits is a playtest prototype of the power-routing minigame from Rest. The city's feed is failing and there isn't enough power to go round. Throw breakers and switches, and spend your few spare parts on repairs, to get power to the buildings the priests want lit.</p>
<h2>How to play</h2>
<p>The city is dark. Its power source is failing and can't carry everything at once. In each stage the priests want certain buildings lit. Route the little power there is to them, mend what's broken on the way, and choose what stays dark.</p>
<h3>Starting</h3>
<ol>
<li>Click <strong>Run game</strong>. A desktop browser (Chrome, Edge or Firefox) works best. Phones and tablets work too.</li>
<li>Pick <strong>01 · First light</strong> on the stage select. A short guide walks you through the first stage. Click <strong>Next</strong> to read on, or <strong>Skip</strong>.</li>
<li>There are 25 stages. Each one builds on what the earlier ones taught you, so play them in order. Each one opens when you win the one before it. Your progress is saved in this browser.</li>
</ol>
<h3>The goal</h3>
<p>The buildings to light are marked on the map and listed in the HUD. Light all of them at once to win the stage.</p>
<h3>What's on the map</h3>
<p>The first time you meet each thing, a small bubble says what it is.</p>
<ul>
<li><strong>Power source:</strong> all the power starts here. Its meter shows the load now and the most it can carry. Go over and everything goes dark. Keep the load under the limit.</li>
<li><strong>Breaker:</strong> turns its line on or off. Click it.</li>
<li><strong>Switch:</strong> sends the power down one line or the other. Click it to change lines.</li>
<li><strong>Building:</strong> adds its load to the line when it's lit. Light the ones the priests want. Leave the rest dark if you have to.</li>
<li><strong>Fuse box:</strong> blows if too much load goes through it, and nothing gets past a blown fuse. Click a blown fuse to fit a new fuse.</li>
<li><strong>Broken cable:</strong> power doesn't cross it. Click it to mend it with a wire.</li>
<li><strong>Dead bulb:</strong> a lamp that won't light. Click it to fit a bulb.</li>
<li><strong>Junction:</strong> the power splits here. A dead one needs two wires. Click a dead junction to mend it.</li>
<li><strong>Battery:</strong> charges while power reaches it. Click it to let the stored power out.</li>
<li><strong>Relay:</strong> moves only while power reaches it. Get power to it to make it move.</li>
<li><strong>Spring switch:</strong> falls back when its power goes. Keep it powered to hold it.</li>
<li><strong>Timed breaker:</strong> its clock opens and closes it, not you. Plan around its timing.</li>
</ul>
<p>Next to a breaker or switch, a number shows how much the load would go up or down if you clicked it. Look before you click.</p>
<h3>Parts</h3>
<p>Your parts (bulbs, fuses and wires) are shown in the parts panel with how many of each you have. Every mend uses one up, and there are never enough to mend everything. Spend them on the lines that reach the buildings you need.</p>
<h3>Undo and Reset</h3>
<p><strong>Undo</strong> (top right) takes back your last move. <strong>Reset</strong> starts the stage again.</p>
<h3>Moving the camera</h3>
<p><strong>Mouse and keyboard</strong></p>
<ul>
<li>Throw, mend: left-click.</li>
<li>Pan: right-drag, or the arrow keys.</li>
<li>Zoom: mouse wheel, trackpad pinch, or + / -.</li>
<li>See the whole map: F.</li>
<li>Back to the opening view: Home, or double right-click.</li>
</ul>
<p><strong>Touch</strong></p>
<ul>
<li>Throw, mend: tap.</li>
<li>Pan: drag with one finger.</li>
<li>Zoom: pinch with two fingers.</li>
</ul>
<h3>Tips</h3>
<ul>
<li>Check the load first. Find what the power source can carry and what each target building needs. Then decide what has to go dark.</li>
<li>A switch is often better than a breaker: it doesn't turn a line off, it moves the power onto another one.</li>
<li>Watch the fuse boxes. A line can be within the source's limit and still blow a fuse along the way.</li>
<li>Later stages build on earlier ones and spread across several districts. If you get stuck, press F and look at the whole map.</li>
</ul>
<h3>Feedback</h3>
<p>This is an early prototype for class playtesting. Please tell me where you got stuck and what felt unfair, whether a stage was too easy, too hard or unclear, or if something didn't work. Leave a comment on this page.</p>
```

## How the apply pass would enter and check it

Entering (only after Josh approves P1 in his words, which are copied into this record first):

1. Open the edit page in a new tab. Field: **Description** (`game[description]`), the Redactor rich editor. Enter it as **HTML**, not by typing into the rich view: click the editor's **HTML** toolbar button to open the source view, set that source box to the "New" HTML above with `form_input` (or select-all and replace), then click the **HTML** button again to return to the rich view so Redactor syncs it to the textarea.
2. Before saving, check by query that the textarea value contains 2 or more `<h3>`, one `<h2>`, and the strings "There are 25 stages" and "got stuck", with no `<table>`.
3. **Save** (once). The apply pass changes nothing else on the page and never touches Visibility & access or the password.

Checking after Save:

1. Reload the edit page and re-read `game[description]`: same headings, the "25 stages" and feedback text present, the old "Hover over anything" line gone.
2. Open https://uronacid.itch.io/rest-circuts (Josh is signed in as owner) and read it with `get_page_text`: the new sections show in order, and no raw tags show. Confirm there is no Download section, and that the page is still Restricted (the edit page's visibility and password fields read the same as before, read only).
3. Check the console with `read_console_messages` for errors.
4. Record each result here with Edit.

## Apply results (1 Dec 2026)

- Entered via the HTML source view (form_input on the source box), then back to rich view. The hidden textarea did not sync on view switch alone; a real keystroke (End, space, Backspace) in the editor synced it. Pre-save check: 1 h2, 8 h3, "There are 25 stages" and "got stuck" present, no table, "Hover over anything" gone (4434 chars).
- One stray click opened the "More" menu; no effect. Saved with the red Save button. A reload of the edit page confirmed the saved description: same counts, old text gone.
- Visibility and password read only after Save: Restricted, password ticked, unchanged.
- Public page: headings in order How to play, Starting, The goal, What's on the map, Parts, Undo and Reset, Moving the camera, Tips, Feedback; no raw tags; no Download section (0 upload widgets); "Hover over anything" gone. Console: no errors.
- Heading size look not judged (no screenshot of the public page taken).
- Tab closed. U1, H1, L1, L2 not touched.

Display note: itch.io may render the `h2`/`h3` sizes larger than expected; if it looks too heavy, the apply pass would report that rather than restyle.
