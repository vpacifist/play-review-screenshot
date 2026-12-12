# Privacy policy

Effective date: December 12, 2026. Project: **Play Review Screenshot**, maintained by [vpacifist](https://github.com/vpacifist).

## Data handled locally

The extension reads the structure and contents of Google Play Console review pages to identify a review, its author name, date, star rating, and original review text. On your request, it temporarily changes the review's layout and captures the visible tab. It crops the screenshot to the cleaned review and writes that PNG to your operating system's clipboard.

Screenshots may contain personal information, including author names and anything included in a review. The visible-tab image is processed in memory; only the selected, cleaned card is written to the clipboard. No screenshot is automatically saved to a file.

The background worker uses the sender URL and active tab/window identifiers to authorize capture. These identifiers and URLs are not transmitted to us or recorded as browsing history. The extension does not read passwords, cookies, authentication tokens, or existing clipboard contents.

## No transmission or monetization

The extension has no backend, analytics, advertising, tracking, remote executable code, or third-party runtime libraries. It does not transmit review data, screenshots, usage data, or diagnostics to the developer, Google, or any other server. It does not sell, rent, share, or use this information for advertising, credit decisions, or model training. The developer cannot access review data through the extension.

All processing is limited to the user-requested screenshot feature. The extension's use of user data complies with the Chrome Web Store User Data Policy, including its Limited Use requirements.

## Retention and your control

Review content is used transiently in memory during identification and capture. The extension stores no persistent review database, account information, or browsing log. Diagnostics contain the version, review count, viewport dimensions, output dimensions, and last error; they stay in the page/session and browser console.

The PNG remains in your clipboard until replaced or cleared. Clipboard history, cross-device clipboard sync, screenshot tools, and applications where you paste may retain or transmit it according to your OS and application settings. We do not control those systems. Clear the clipboard/history through your OS if necessary.

Uninstalling the extension stops its activity. It cannot delete copies you have pasted into other applications. The ordinary Play Console page, Chrome, Chrome Web Store, and GitHub operate under their own privacy policies; their behavior is not covered by this extension's no-transmission statement.

## Permissions

`clipboardWrite` permits writing the requested PNG. `<all_urls>` host access is required by Chrome's screenshot API for capture initiated through the in-page button without first activating a browser extension action. The content script is configured only for `https://play.google.com/console/*`. The worker validates the sender and requires its tab to be active before and after capture.

## Contact and changes

For general questions, open an issue at [the project repository](https://github.com/vpacifist/play-review-screenshot/issues). Do not include real reviews, names, account pages, or other sensitive material in public issues. For security concerns, use [GitHub private vulnerability reporting](https://github.com/vpacifist/play-review-screenshot/security/advisories/new) when enabled, or contact the maintainer through their public GitHub profile.

Policy updates will be recorded in the public Git history. Check this document before installing an updated version.
