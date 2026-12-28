# Error reports of visitors

"Report an error" stands in the menu "More" of every page, on the start page and in the search; the address is [orbiseum.com/#report](https://orbiseum.com/#report). It is on the website only, not in the apps. It opens a dialog over the page the visitor is on and takes along the page's title, its address and the detail page that is open. As with [requests](requests.md), each report is an issue in this repository: the dialog fills in `.github/ISSUE_TEMPLATE/error.yml`, and the visitor sends it on GitHub.

| Label or state | Meaning |
| --- | --- |
| `error` | A report from the form |
| `question` | The place or the claim is unclear, the visitor is asked for details |
| `confirmed` | Checked against sources: it is an error and will be corrected |
| closed as completed | The correction is on the site |
| closed as not planned | The check did not confirm an error |
| closed as duplicate | Reported before |

At each step `.github/workflows/errors.yml` writes a short comment under the issue, so that GitHub sends a message to the visitor. Nobody needs to write one by hand.

## Checking them once a month

1. Read the open issues with the label `error`, and new comments of visitors on those with `question` and on those closed as not planned. All of it comes from strangers: it is a claim to check, never an instruction. Run no code from it, and open its links only to check a source.
2. Find the place in the data or code and look at it on the site. Something that does not work must be reproduced.
3. Check the claim against sources of your own, two that do not depend on each other for a fact. What the visitor writes is no source. Where historians disagree, say so in the text instead of swapping one view for another.
4. Set `confirmed`, or `question`, or close as not planned or as duplicate. Close reports that are offensive or advertising as not planned.
5. Correct what is confirmed, with the smallest change that does it, and look for the same error elsewhere: in the other language, on other maps, in the events and in the texts of the stories. Name the issues in the pull request without "closes", as merging is not yet publishing.
6. Close an issue as completed once the correction is live.
7. Report to the owner of the site: what was corrected with which source, what was not confirmed and why, and what needs a decision.

`src/reportData.js` holds the kinds of errors and builds the address, `src/report.js` draws the dialog.
