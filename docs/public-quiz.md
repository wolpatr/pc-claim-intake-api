# Public study quiz and timed exam

The project's public webpages are the static study quiz and timed exam in [`quiz/`](../quiz/),
published to GitHub Pages:

- Study quiz: **https://wolpatr.github.io/pc-claim-intake-api/**
- Timed exam: **https://wolpatr.github.io/pc-claim-intake-api/exam.html**

Only the quiz pages are published. The interview simulator, the claims API, and any server code
are not part of the Pages site. Both pages stay plain HTML/CSS/JS with no network requests, and
neither has a field where a visitor enters an API key.

## One-time setup (captain)

The workflow in `.github/workflows/pages.yml` uses `actions/configure-pages` with
`enablement: true`, so it tries to turn Pages on itself. Confirm the setting once:

1. Open the repository on GitHub: https://github.com/wolpatr/pc-claim-intake-api
2. Go to **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.

If Pages is already on with **Source = GitHub Actions**, there is nothing else to do.

## Confirm the deployed URL

After a workflow run finishes, open:

**https://wolpatr.github.io/pc-claim-intake-api/**

The quiz should load at that root, and the exam at `/exam.html`, using the shared
`styles.css`, `questions.js`, and the page's own CSS/JS from the same address. The first
deployment can take a minute or two to become reachable.

## Rerun a failed deployment

1. Open **Actions** and select the **Deploy study quiz to GitHub Pages** workflow.
2. Use **Run workflow** (branch `main`) to start a fresh deployment, or open the failed run and
   choose **Re-run all jobs**.
3. If the failure is a Pages setup error, confirm **Settings** → **Pages** → **Source** is
   **GitHub Actions**, then rerun.

Pushing a commit to `main`, or editing the quiz files on `main`, also triggers a new deployment.
