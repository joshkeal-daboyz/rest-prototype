# Publishing a release to itch.io

How a build reaches the class page, as read from Josh's itch.io dashboard on 29 Nov 2026 (read-only; nothing was changed). The `itch-release` agent follows this; if a page no longer matches it, the agent stops and says what changed.

## The page

| What | Where |
|---|---|
| Account | `uronacid` |
| Project | REST: Circuits, project id `5460087` |
| Public page | https://uronacid.itch.io/rest-circuts (the slug is spelled `circuts`) |
| Edit page | https://itch.io/game/edit/5460087 |
| Devlog list | https://itch.io/dashboard/game/5460087/devlog |
| New devlog | https://itch.io/dashboard/game/5460087/new-devlog |

### Fixed settings (never changed by an agent)

- **Visibility & access: Restricted**, with **"Also allow a password to view page"** ticked (`game[published]=restricted`, `game[require_password]=on`). This is what Josh's Synty licence ruling requires: the zip holds the models, so the page stays behind the password (16 and 26 Nov 2026, ticket 083). Any change here, including going Public, needs Josh's word in chat **and** a placeholder-only build. The password is never read, typed or written down by an agent.
- **Kind of project: HTML**, the zip marked **"This file will be played in the browser"**.
- **Pricing: No payments**. Payment isn't set up on the account.

### Settings found on 29 Nov 2026 (an agent may propose a change to these; Josh approves each one)

- Release status: In development.
- Embed: Embed in page, manually set size, **Fullscreen button** on. Mobile friendly, autostart and scrollbars off.
- AI disclosure: Yes, with Text & Dialog and Code ticked.
- Community: comments (`topic`).
- Tags: 3d, logic, low-poly, post-apocalyptic, prototype (max 10).
- Description: a short pitch, how to play, "There are 25 stages", and a request for playtest feedback. Keep the stage count in step with the build.
- Uploads (29 Nov 2026, after the 1a0c2eb release): `rest-circuts-html5.zip` (butler channel html5, played in the browser, top row), and the old `rest-circuits-0.1.0-0bb7471.zip`, hidden.

## The steps

1. **Build.** `npm run build:itch` on `main` (ticket 083) writes `D:\rest-itch\rest-circuits-<version>-<sha>.zip`. Josh (or another session) builds it. The agent uses the zip it is given, or the one for `origin/main`'s tip, and checks that the sha is on `origin/main`. It doesn't build, and it never checks out or pulls, since the local checkout is often behind.
2. **Upload.** itch.io allows 1 GB a file, but Claude in Chrome's file upload is capped at **10 MB a call**, and the zip is about 18 MB.
   - **By butler (the usual route).** itch.io's official uploader, v15.32.0, signed by itch corp., installed on 29 Nov 2026 at `C:\Users\Josh\Tools\butler\` and on Josh's user PATH (Josh: "Download and install", on a card). Josh runs `butler login` once himself; an agent never handles its key. The agent runs `butler push <zip> uronacid/rest-circuts:html5 --userversion <version>-<sha>`. Each push replaces the build on the `html5` row (upload #20942461, which butler names `rest-circuts-html5.zip`), so no new row appears. Wait for `butler status` to show the build processed before checking the page.
   - **By the website, if butler isn't logged in** (Josh, 29 Nov 2026: "for now just work through the website and the chrome addin to select the file for me").
   - **Zip under 10 MB:** the agent attaches it to the edit page's hidden file input with `file_upload`.
   - **Zip 10 MB or more:** the agent copies the zip's path to the clipboard and clicks **Upload files**, which opens the Windows file picker. Josh pastes the path (Ctrl+V) into the name box and clicks Open. That's two keystrokes and a click.
   - Either way, the agent waits for the row to finish uploading, ticks "This file will be played in the browser" on it, and saves.
3. **Hide old uploads (every release).** itch.io plays only **one** browser file: the top row ticked "played in the browser". Saving the page unticks the rest, and **any zip that isn't played and isn't hidden is offered as a download** on the public page, Synty models and all. This happened for a few minutes on 29 Nov 2026, with 0 downloads. So after every upload: **Move up** the new row to the top, tick **"Hide this file and prevent it from being downloaded"** on every other zip, **Save**, then check that the public page has no Download section. Hiding keeps the old file (Josh, 29 Nov 2026: "Can we leave the old version up until itch to use the new version?").
4. **Delete old uploads (only if Josh asks).** Each row's **Delete file** button. This is permanent. The permission layer refused an agent's delete click on 29 Nov 2026. If it refuses, Josh deletes the row himself or approves the prompt; nobody works around it. A confirm dialog may also freeze Chrome until Josh clicks OK. The **"..."** buttons by a row's name open a backup Download dialog: close it, download nothing.
5. **Profile edits.** On the edit page, change only the fields Josh approved, then **Save** and re-read the page to check. For the Description (a Redactor editor), set the HTML in its source view, switch back to the rich view, then type a key and delete it in the editor: without a real keystroke the hidden `game[description]` textarea keeps the old text (1 Dec 2026).
6. **Devlog.** New devlog. itch.io attaches the newest upload and build to the draft as downloads: remove them (the zip holds the Synty models). Then fill in the title, a type (General Update for a normal release, Major Update for a big one), the body in the rich editor (the form posts HTML in `post[body]`), tags, comments on. **"Published" is unticked by default**: the agent saves the post unpublished, gives Josh its edit link, and ticks Published only once he says so.
7. **Check, after step 3 and again at the end.** Open the public page (Josh is signed in as owner, so it opens without the password). There must be no Download section. Click **Run game** (the frame only loads then) and check that its path is `/html/<upload id>-<build id>/index.html`, with the **new** build id from `butler status` (the upload id doesn't change on the butler route, so the build id is what proves the new version is live). If it still shows the old build id after three reloads, the agent stops before posting the devlog. Read the browser console for errors.

## What went wrong on the first release (29 Nov 2026)

- **Both zips were ticked to play, and the old one was on top**, so the page kept serving the old build after the push.
- **Moving the new row up and saving unticked the old row**, which became a public download for a few minutes (0 downloads). Fixed with "Hide this file".
- **The devlog draft came with the upload and build attached** as downloads. The agent removed them.
- **The permission layer refused the delete click.** Josh chose to hide the old build instead.
- **Page queries that returned raw HTML were blocked** by the extension ("Cookie/query string data"). Return booleans and ids instead.
- **The local checkout was behind `origin/main`.** Work from `origin/main`.
- **Python isn't installed.** Records are edited with the Edit tool.
- **The plan pass read only some of the settings.** It now reads them all, and says which it read.

## Release records

Each run writes `releases/YYYY-MM-DD-<version>-<sha>.md`: the zip, every proposed change, Josh's answer to each (in his words), what was done, and the devlog's link. The next release's devlog covers `git log <last record's sha>..<new sha>`. Drafts of devlog text live in `devlogs/`.
