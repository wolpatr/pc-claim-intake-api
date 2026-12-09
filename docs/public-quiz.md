# Public study quiz, timed exam, and live coding

The project's public webpages are the static study quiz, timed exam, and live coding page in
[`quiz/`](../quiz/), published to GitHub Pages:

- Study quiz: **https://wolpatr.github.io/pc-claim-intake-api/**
- Timed exam: **https://wolpatr.github.io/pc-claim-intake-api/exam.html**
- Live coding and debugging (Java): **https://wolpatr.github.io/pc-claim-intake-api/live.html**

Only the quiz pages are published. The interview simulator, the claims API, and any server code
stay off the Pages site. The study quiz and timed exam stay plain HTML/CSS/JS and make no network
requests. None of the pages has a field for a visitor API key.

## Live coding page

`live.html` compiles and runs real Java in the browser with CheerpJ 5.0. The first **Run tests**
click downloads the Java runtime (several MB) from `cjrtnc.leaningtech.com`; the browser caches it
for later runs. The visitor's Java source and the bundled tests stay in the browser. The page has
no analytics, accounts, AI, or API-key field.

The picker offers every coding and debugging exercise from the local simulator, filtered by
difficulty (Beginner through Consultant) and by topic, with each exercise's title and tagline.
Design rounds stay in the simulator. The page restarts the Java worker when you switch exercises,
which releases CheerpJ's WebAssembly memory while still serving the runtime from the browser cache.

The page is a practice tool. The hidden tests ship inside the page and are visible in DevTools.
It scores with the same rubric as the local simulator and offers a download fallback (a ZIP with
the sources, tests, reference, and local `javac`/`java` commands).

CheerpJ is used under its Community licence for this personal, non-commercial learning site, with
the required "Built with CheerpJ" credit. Commercial or company-branded use needs its own licence;
see <https://cheerpj.com/docs/licensing>.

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

The quiz should load at that root, the exam at `/exam.html`, and live coding at
`/live.html`, using the shared `styles.css`, `questions.js`, the live scenario bundle, and
each page's own CSS/JS from the same address. The first live coding run then downloads the
CheerpJ runtime from its CDN. The first deployment can take a minute or two to become reachable.

## Rerun a failed deployment

1. Open **Actions** and select the **Deploy study quiz to GitHub Pages** workflow.
2. Use **Run workflow** (branch `main`) to start a fresh deployment, or open the failed run and
   choose **Re-run all jobs**.
3. If the failure is a Pages setup error, confirm **Settings** → **Pages** → **Source** is
   **GitHub Actions**, then rerun.

Pushing a commit to `main`, or editing the quiz files on `main`, also triggers a new deployment.
