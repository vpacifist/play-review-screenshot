# Chrome Web Store submission

Status: draft created in the developer dashboard; not submitted or approved. Use the current ZIP from GitHub Releases (or `python scripts/build.py`). Do not upload the repository archive, tests, DOM dumps, or `node_modules`.

## Listing draft

Name: **Play Review Screenshot**

Summary:

Copy a clean Google Play Console review as a PNG, keeping its author, date, stars and original Russian text. Fully local.

Description:

Play Review Screenshot adds a screenshot button to Google Play Console Reviews. Click it, select a review, and paste the resulting PNG into your preferred application. On an individual review page, one click starts capture.

The extension keeps the console's original text and star rendering. It temporarily hides device/app metadata, translation, actions, replies and review history, takes a single screenshot crop, and restores the page. Original text containing Cyrillic is supported; the interface is in Russian. Very long reviews may require zooming out.

Everything runs locally. No accounts beyond your existing Play Console access, no analytics, no servers, no remote code, and no data sent to the developer. The output contains author names and review text; share it responsibly. The OS clipboard and applications where you paste are governed by their own settings.

Open-source under MIT. Independent community project, not affiliated with or endorsed by Google.

## Links

- Homepage: https://github.com/vpacifist/play-review-screenshot
- Support: https://github.com/vpacifist/play-review-screenshot/issues
- Privacy: https://github.com/vpacifist/play-review-screenshot/blob/main/PRIVACY.md

## Privacy tab

Single purpose: Create and copy a clean PNG of a user-selected Google Play Console review locally.

`clipboardWrite` justification: Write the user-requested PNG to the OS clipboard. The extension does not read clipboard contents.

Host permission justification: The existing feature is initiated through a button injected into Google Play Console. Chrome's captureVisibleTab API requires either <all_urls> or activeTab; an injected page button does not grant activeTab. The content script only matches https://play.google.com/console/*, and the worker validates the sender and active tab. Broad host access is not used to run content scripts on other sites. No page data is transmitted. Reviewers may still request a narrower permission design; approval is not guaranteed.

Remote code: No. All executable code is included in the package. fetch() is used only to decode a local screenshot data URL, not to load external code or data.

Data handling: Review author names and website content are accessed and processed locally to create the requested PNG. Do not equate "no server collection" with "no data handling". Apply the dashboard's current definitions honestly: identify website content and personal identifiers where the form includes locally handled data. No data is sold, used for advertising, unrelated purposes, lending, or creditworthiness. No diagnostics are uploaded. Privacy declarations must match PRIVACY.md and actual behavior.

## Reviewer instructions

The functional target requires a Google Play Console account with access to app reviews. Do not provide your production credentials or real account data to reviewers. Explain this access requirement in Test instructions and provide a redacted demonstration or a dedicated authorized test environment if requested. No extension-specific sign-in exists. GitHub tests use synthetic review text and mock screenshot/clipboard APIs and are not a substitute for a live demonstration.

## Assets and remaining account steps

- Icon: `icons/icon-128.png` (original artwork; no Google logo).
- `store/screenshot-demo-1280x800.png` is a clearly labeled illustration of the result using synthetic review data, not a live Console screenshot or a real review. Replace or supplement it with a real, redacted in-use screenshot if reviewers request one. Never use reviewer names from the development chat.
- Small promotional image: `store/promo-440x280.png`. Both store graphics are original artwork with SVG source, not Google branding.
- Confirm the publisher identity/contact and any required verification in your registered developer account.
- Upload the runtime ZIP, fill the listing/privacy/test instructions, preview the public information, and submit for review.

Official references:

- https://developer.chrome.com/docs/webstore/publish
- https://developer.chrome.com/docs/webstore/images
- https://developer.chrome.com/docs/webstore/cws-dashboard-privacy
- https://developer.chrome.com/docs/webstore/program-policies/permissions
- https://developer.chrome.com/docs/webstore/program-policies/user-data-faq

## Future releases

1. Change code and tests in a branch; record changes in CHANGELOG.md.
2. Bump manifest.json and package.json to the same new version; update the diagnostic version.
3. Run npm ci, npm test and python scripts/build.py; verify real Chrome capture.
4. Commit, push, then push a matching vX.Y.Z tag. Actions will test and publish a GitHub Release with ZIP and SHA256.
5. Upload that release ZIP to the existing store item. GitHub publishing does not update Chrome Web Store automatically.
