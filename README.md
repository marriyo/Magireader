# Magi Reader
**A free, open-source EPUB reader for Windows by Magi Solutions.**

Copyright © 2026 Magi Solutions. Licensed under the MIT License. See [LICENSE](LICENSE).

## Current starter release
This repository is a runnable application foundation, not yet a production-certified release. It includes:
- React + TypeScript desktop UI hosted by Tauri 2
- EPUB import and rendering with EPUB.js
- Local library and preferences saved in browser storage
- Reader themes, font selection, size and line-height controls
- Chapter navigation and table of contents
- Context-menu dictionary lookup with a small sample offline word list
- Text-to-speech through the Windows WebView speech synthesis engine
- Reading progress display

## Requirements
- Windows 10 or 11, 64-bit
- Node.js LTS and npm
- Rust stable toolchain
- Microsoft C++ Build Tools (Desktop development with C++)
- WebView2 Runtime (normally present on Windows 11)

## Run in development
1. Install Node.js LTS from https://nodejs.org/
2. Install Rust from https://www.rust-lang.org/tools/install
3. Install Microsoft C++ Build Tools.
4. Open PowerShell in this folder.
5. Run:
   ```powershell
   npm install
   npm run tauri:dev
   ```

## Build Windows installers
```powershell
npm install
npm run tauri:build
```
Tauri places generated installers under `src-tauri/target/release/bundle/`.

## Important limitations in this starter
- Library book files are currently stored as Data URLs in localStorage. This is convenient for a prototype but is not suitable for a large permanent library. The next engineering step is to move EPUB binaries and metadata to app-data storage and SQLite.
- The included dictionary is only a tiny demonstration dataset, not a comprehensive dictionary. Add a properly licensed offline dictionary database before public distribution.
- Browser speech synthesis depends on voices installed and exposed by Windows/WebView2. Voice availability and pronunciation vary by system language and installed voices.
- TTS reads the current chapter text as a single utterance. Sentence-level synchronization and robust long-chapter chunking are planned enhancements.
- EPUB parsing metadata is not yet extracted into author/cover fields; imported titles initially use the filename.
- Annotation persistence, reliable CFI bookmarks, backup/restore and accessibility testing are still required for a production release.
- The Google Fonts import is optional for development; replace it with local system fonts for fully offline UI rendering.

## Security and privacy
Books are processed locally by the app. Do not add analytics, cloud sync, or online dictionary services without explicit product decisions and a clear privacy notice. Validate EPUB files and keep dependencies updated.

## License
MIT. Review third-party dependency and dictionary dataset licenses separately.

## Build a Windows installer automatically with GitHub Actions

This project includes `.github/workflows/windows-build.yml`.

1. Create a new GitHub repository for Magi Reader.
2. Extract this ZIP and push the contents of the `MagiReader` folder to that repository.
3. Open the repository's **Actions** tab.
4. Select **Build Magi Reader for Windows**.
5. Click **Run workflow** and wait for the Windows job to finish.
6. Open the completed workflow run and download the `Magi-Reader-Windows-Installer` artifact.

The workflow builds on a Windows GitHub-hosted runner and uploads the generated NSIS `.exe`. This is a build artifact, not a code-signed public release. Code signing and clean-machine testing are still recommended before distributing it.
"# Magireader" 
"# Magireader" 
