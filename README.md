# Play Review Screenshot

A local Chrome Manifest V3 extension that copies a clean Google Play Console review to the clipboard as a PNG. Reviews keep their original language. The interface is in Russian.

**No servers, telemetry, runtime dependencies, or remote code.** Independent community project, not affiliated with or endorsed by Google.

## Use

1. Download the extension ZIP from [Releases](https://github.com/vpacifist/play-review-screenshot/releases) and extract it to a permanent folder.
2. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the extracted folder containing `manifest.json`.
3. Reload Google Play Console Reviews, including any individual review tabs.
4. Click **Скриншот отзыва** in the Console header. If several reviews are present, click the one you want. If one review is present, capture starts immediately.
5. After **Скопировано**, paste with **Ctrl+V** on Windows or **Cmd+V** on macOS.

The extension temporarily moves the original review DOM node to a white capture layer and hides every branch except author, date, stars, and original review text. It takes one screenshot crop and restores the original DOM position, inline styles, and scroll positions, including on failure. It does not stitch image fragments or redraw the text.

**Chrome Web Store:** submission is being prepared; no store listing is available yet. Do not confuse a GitHub release with a reviewed store installation.

## Privacy and permissions

See [PRIVACY.md](PRIVACY.md). Review content, including author names, is processed locally. The extension does not send it to the developer or other servers. The OS clipboard and applications where you paste are outside the extension's control.

| Permission | Reason |
| --- | --- |
| `clipboardWrite` | Write the resulting PNG to the clipboard. Clipboard contents are never read. |
| `<all_urls>` host access | Required by Chrome's `captureVisibleTab` for the existing in-page header-button flow without first invoking a browser action. Content scripts match only `https://play.google.com/console/*`; the worker rejects requests outside that origin/path and from inactive tabs. |

The host permission is broad. Chrome offers `activeTab` as an alternative, but that requires a browser-level extension invocation; clicking a button injected into a web page does not itself grant it. This project preserves the in-Console button flow. Store acceptance of that justification is not guaranteed.

## Limits

- The Play Console DOM can change. Selectors were derived from a supplied DOM structure and verified by local tests; this is not an official Google API.
- If the translation panel exists but the original is missing or empty, open “Show original” and retry. Switching tabs during capture cancels the operation.
- Long reviews must fit in the viewport after cleanup; zoom out if requested.
- Keep the tab active and avoid resizing or navigating during capture.
- The `?` button shows local diagnostics without review text or author names.
- Tests simulate layout and clipboard APIs; real Chrome/macOS clipboard and visual checks are still required for releases.

For detailed Russian instructions, see [УСТАНОВКА.md](УСТАНОВКА.md).

## Development and releases

Requirements: Node.js 24 LTS (or a compatible newer Node) and Python 3. No build step is needed to load the extension from source.

```sh
npm ci
npm test
python scripts/build.py
```

The build produces `dist/play-review-screenshot-VERSION.zip` using an explicit file allowlist. Tests and npm packages are development-only and are not shipped. The test fixture contains generic synthetic text and a reduced review structure, not real reviews or account details.

Each release is a Git tag matching `manifest.json` (`v0.2.4`, for example). GitHub Actions validates tests, packages the extension and publishes a release for a pushed version tag. Store submission remains separate; see [store/SUBMISSION.md](store/SUBMISSION.md).

## Contributing

Bug reports and pull requests are welcome. Never upload real Console DOM dumps, customer names, credentials, private URLs, or account screenshots to public issues. Use synthetic text and redact diagnostics. See [SECURITY.md](SECURITY.md) for private vulnerability reporting.

## License

[MIT](LICENSE), copyright 2026 vpacifist. The license covers this project's code and assets, not Google trademarks, Play Console, or third-party review content.
