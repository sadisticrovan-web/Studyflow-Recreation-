# StudyFlow (PWA + AI Study Assistant)

StudyFlow as an installable, offline-first Progressive Web App with file attachments, full ZIP backup/restore and the built-in AI Study Assistant (chat, Plan My Week, Quick Add, Grade Advisor, Explain / Quiz / Summarize). The design, features and localStorage keys (`hw-tracker-v1`, `hw-subjects-v1`, `hw-pass-v1`, `sf-settings-v1`) are unchanged.

## Files

| File | Purpose |
|---|---|
| `index.html` | The app page (your original markup and CSS, plus the new sections) |
| `app.js` | Application code: your original app, the AI Study Assistant and the attachments integration |
| `sf-storage.js` | IndexedDB attachment storage, thumbnails, share/download, ZIP backup reading/writing |
| `sf-viewer.js` | Full-screen viewer (images with pinch-zoom and swipe, video, audio, PDF, text, other files) |
| `pwa.js` | Service-worker registration, Install App button, update toast, offline indicator |
| `extra.css` | Styles for the new parts, using the app's existing design tokens |
| `sw.js` | Service worker (versioned cache, cache-first shell, navigation fallback) |
| `manifest.webmanifest` | Web app manifest |
| `icons/` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` |
| `lib/jszip.min.js` | Bundled ZIP library (JSZip 3.10.1, MIT licence in `lib/jszip.LICENSE.txt`) |
| `preview.png` | Link preview image |

Keep all files together in the same folder. The app itself, attachments, backups and the task planner never need the internet after the first load. **Only the AI features go online:** online AI loads Puter.js (`js.puter.com`), and offline AI downloads WebLLM from jsDelivr plus a model (about 1 GB or more) the first time.

## Install on Android (free)

HTTPS is required for the service worker, so installing and offline mode only work from a hosted `https://` address. Opening `index.html` directly (`file://`) will run the app but will **not** install it or work offline.

1. **Upload the whole folder** (all files and the `icons` and `lib` subfolders) to a free HTTPS host. Pick one:
   - **Netlify Drop:** go to `app.netlify.com/drop` and drag the whole `studyflow-pwa` folder onto the page. You get an `https://….netlify.app` link.
   - **Cloudflare Pages:** Workers & Pages, Create, Pages, Upload assets, drop the folder, Deploy.
   - **GitHub Pages:** create a repository, upload all files (keep the folders), then Settings, Pages, deploy from the `main` branch root.
2. On your Android phone, **open the hosted link in Chrome while online**. Let it finish loading once.
3. Open Chrome's menu (three dots) and tap **Install app** (or **Add to Home Screen**). You can also open StudyFlow **Settings** and tap **Install App** when it appears.
4. **Open StudyFlow** from your home screen. It opens full screen like an app.
5. Add a task with a photo or file attachment.
6. Turn on **airplane mode** and fully close and reopen StudyFlow.
7. Confirm your tasks and attachments are still there and open normally. The small **Offline** pill appears at the top.

Updating the app later: upload the changed files, and **increase `VERSION` in `sw.js`** (for example `"v2"`). Installed copies then show "Update available — Reload".

## Features added

- **Attachments** in the New/Edit Task sheet: Add Files (any type), Take Photo, Record Video, desktop drag and drop. Files are stored as Blobs in IndexedDB; tasks only hold `id, name, mimeType, size, addedAt`.
- Thumbnails on task cards, viewer with pinch-zoom (and mouse-wheel / double-tap zoom), swipe or arrow-key navigation, video/audio players, PDF and text viewing, Download / Open / Share / Details, rename and remove with confirm and undo.
- Deleting a task removes its files only after the undo window has closed. Repeating tasks never copy attachments.
- **Settings:** storage used/available, "Protect my data" (persistent storage request), Full Backup (.zip), Restore from Backup, Install App, offline status.
- The existing JSON export/import still works and now uses a normal browser download (no `window.claude` dependency).

## Backup format

`studyflow-backup-YYYY-MM-DD.zip` contains `data.json` (tasks, subjects, passing grade, settings, attachment metadata) and `attachments/<id>_<name>` (the real files). Restore validates the whole archive first (ZIP structure, JSON, IDs, sizes, paths). If anything is wrong it is rejected and nothing is changed. Files are written in a single database transaction, then tasks are merged by ID like the JSON importer; records not in the backup are kept.

## Limitations (honest list)

- **iPhone/iPad:** Safari can clear a website's storage after a period of non-use unless the site is added to the Home Screen, and it may not grant persistent storage. Add StudyFlow to the Home Screen and make Full Backups regularly. Install prompts are not available on iOS; use Share, then Add to Home Screen.
- **Camera/video capture:** "Take Photo" and "Record Video" use the browser's capture inputs. Phones open the camera; many desktop browsers ignore the capture hint and just open a file picker. iOS may offer the camera or the library.
- **File sizes:** There is no hard limit, but files over 200 MB trigger a warning. Very large files can be slow or fail on low-memory phones. Full Backup and Restore read files into memory, so very large libraries (many hundreds of MB) may fail on small devices.
- **Previews:** Browsers cannot preview every format (for example HEIC images in Chrome, some video codecs, Office documents, archives). Those show a file card with Download / Open / Share. PDF inline display varies; Android Chrome usually needs Open or Download.
- **Quota:** Storage is shared and limited by the browser/device. Errors are shown in plain language and nothing is saved partially.
- **Sharing:** Sharing files uses the Web Share API where supported, otherwise the file is downloaded.
- **Needs internet / extra support:** The first load and later updates need a connection. Reliable background due-date reminders need a server-based push system, so they were **not** added; the optional local reminder feature was intentionally skipped to avoid risk to the core app.
- JSON export contains tasks only. Use Full Backup to move attachment files between devices.
- **AI and the offline cache:** the service worker never caches Puter or WebLLM requests. WebLLM keeps its own model cache in the browser.

## Test checklist

- [ ] Existing tasks, subjects, passing grade, name and theme are all still there after opening the upgraded app.
- [ ] Create and edit a task (title, date, priority, steps, notes) as before.
- [ ] Attach: a photo, a PDF, a text file, an audio file, a video, a ZIP and an unusual file type.
- [ ] Image thumbnails show on the card; tapping opens the viewer; pinch-zoom, swipe, close button and Escape/back work.
- [ ] Video and audio play with controls; PDF/text open or fall back to Open/Download.
- [ ] Rename an attachment (its contents don't change); remove one and Undo; remove one and save.
- [ ] Delete a task and Undo; delete one and confirm its files are gone after the undo time.
- [ ] Complete a repeating task: the next task appears with **no** attachments.
- [ ] Export tasks (JSON) and import it again.
- [ ] Full Backup (.zip), then restore it on a fresh browser or device: tasks and attachment files return, nothing is duplicated.
- [ ] Try restoring a random or renamed file: it is rejected with a clear message and nothing changes.
- [ ] Install the app (Android Chrome: Install App; iOS: Share, Add to Home Screen).
- [ ] Airplane mode: the app opens, tasks and attachments work, the Offline pill appears.
- [ ] Bump `VERSION` in `sw.js`, redeploy: the "Update available — Reload" toast appears and Reload updates the app (not shown while the editor is open).
- [ ] Storage errors (for example a full device) show a readable message and keep your files attached so you can retry.

## Upload to Tasks (new in v2)

The AI Study Assistant now includes **Upload to Tasks**. It creates a temporary review draft and does not write tasks until the user taps **ADD SELECTED TASKS**. Selected imports are tagged with an import-batch ID so the batch can be undone from the existing toast. JSON export/import remains additive-compatible; imported tasks carry optional source, deadline-time and batch metadata.

Supported text extraction in this build:
- TXT (complete text)
- DOCX (paragraphs and table paragraphs from the document XML)
- PPTX (slide text; speaker notes are not currently extracted)
- Text-based PDF (all pages using PDF.js; PDF.js is loaded from cdnjs on demand)

Important limitations:
- Scanned PDFs and JPG/JPEG/PNG/HEIC photographs are not OCR-processed in this build. They are reported as unreadable rather than guessed. HEIC decoding is not provided.
- OCR confidence, handwritten OCR, image preprocessing, OCR region coordinates, and image-based extraction are not implemented.
- The current review supports editing title, course, due date, priority and effort, selecting/deselecting, and removing proposed tasks. It does not yet support task merge/split or editing subtask lists.
- A suggested calendar schedule, workload conflict analysis, availability preferences, and session approval are not implemented yet.
- Because the existing StudyFlow task form and task model require a due date, this version only adds selected tasks with a confirmed date. Undated tasks remain in the draft and cannot be added until the date is entered manually. It never invents a due date.
- The external AI extraction step uses the app's existing AI mode. Online mode requires explicit consent and sends extracted text to Puter AI. Offline mode uses the existing local WebLLM model, if already configured. Document files themselves are not uploaded to Puter by this feature.
- PDF.js code is fetched from cdnjs on first PDF import; PDF extraction therefore needs internet on first use. Other supported formats are parsed locally.

The service-worker cache version was raised to v2 so the new module is picked up after redeployment. Keep `upload-tasks.js`, `lib/jszip.min.js`, `index.html`, `app.js`, `extra.css`, and `sw.js` together with the rest of the StudyFlow files.


## Offline AI (WebLLM) notes
- WebLLM is pinned to version 0.2.79 so a new upstream release can't break the app.
- On phones and low-memory devices the app starts with the small Qwen2.5 0.5B model. On other devices it starts with Qwen2.5 1.5B.
- If a model fails to start (for example "Program terminated with exit(1)", which means the GPU or its memory stopped the model), the app clears that model's cache, remembers it failed for a week, and automatically tries the next smaller one. If none start, it suggests online mode.
- The last model that worked is remembered and tried first next time.
- Bump `VERSION` in `sw.js` whenever you upload changed files.
