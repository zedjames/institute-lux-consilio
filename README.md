# Institute Lux Consilio

**Foundational Science & Discovery.**

Public website and canonical research-library metadata for Institute Lux Consilio.

The scholarly archive is organized by questions and research programs. It carries original DOI and historical publication provenance.

## Source of truth

Edit `assets/data/research.js` for program, publication, and note records, and update the matching export `research/catalog.json` in the same commit. Automated repository checks verify that these two representations agree and that records have unique identifiers.

The FFB website focuses on measurement technology and commercial applications. Membrane Health focuses on its app. Both link here for foundational research.

## Publishing

During migration, GitHub Pages uses the existing branch source. After activation, the validated `main` revision is deployed through the controlled GitHub Actions workflow. The canonical site domain is `https://instituteluxconsilio.org/`, configured through the root `CNAME` file. `www.instituteluxconsilio.org` redirects to the apex once both DNS records are live. The original GitHub Pages project address is retained as the deployment origin.

## Protected production branch and publication admission

The production branch is `main`. Human-directed work and automated publication
changes enter it through reviewed squash merges. The Zenodo version synchronizer
and exact-byte PDF mirror prepare candidates from main, verify the complete
site, and submit new run-scoped branches under `auto-publications/zenodo/` or
`auto-publications/pdf-mirror/`. They never push to main or force-push. A shared
writer concurrency group serializes the workflows; each lane allows one open
candidate at a time. An existing candidate is left untouched for review.
If main advances during generation, the job fails safely; rerun against current main.
After a stale candidate is closed, the next scheduled or manual run can regenerate
it. The exact-byte mirror also retries daily at 09:30 UTC.

Initial setup (repository administrator, before merging the workflow migration):
in Settings → Actions → General → Workflow permissions, enable **Allow GitHub
Actions to create and approve pull requests**. The workflows request only
contents and pull-requests write permissions in the main-branch writer jobs;
the code never approves or merges pull requests. PR preview jobs have read-only
permissions. The built-in Actions token creates PRs whose CI runs require
explicit approval by a repository writer; use **Approve workflows to run** on
the candidate, then review the diff and squash merge after checks pass. No
long-lived token or branch-rule bypass is required. This is deliberately a
review-gated initial rollout; fully unattended validation/merging would require
a separate scoped GitHub App and explicit policy approval.

Before requiring pull requests and status checks on main, dispatch both source
workflows from main with `preview_only: true`, then exercise a real changed
candidate and confirm the approval, archive validation and merge/deployment path.
Require the always-run `verify` job from **Validate public scholarly archive**,
and keep required approving reviews at zero for the current collaboration
model. Do not require path-filtered checks on every PR. Keep non-fast-forward
updates and deletions blocked, linear history enabled and the bypass list empty.
A preview runs generation and validation but creates no ref or pull request.
It does not test write permissions. If there are no changes, no PR is created.

Partial Zenodo failures remain visible in the source workflow and PR description.
Review any quarantine before merging verified changes; the separate live Zenodo
PR probe remains strict. The regular archive validation checks the actual
candidate. Series ZIPs continue publishing from the merged catalog on main and
the existing daily schedule; this migration does not change their stable URLs.
If PR creation fails after a branch was pushed, the branch is retained for
inspection and can be deleted after confirming that no PR exists; later runs use
new branch names. Never resolve generated metadata conflicts with a forced push.

## Scholarly publication pages and search discovery

Each audited catalog paper has a stable, directly crawlable `publication-<id>.html` page,
except the existing manually maintained full-text Health records `publication-hfd4.html`,
`publication-hfd5.html`, and `publication-hfd6.html`. Publication pages contain
DOI-linked citations, research summaries, series navigation, and PDF or external
DOI links without claiming that ILC owns or republished the original manuscripts.

Run `node scripts/build-publication-pages.mjs` after updating the paired
`research/catalog.json` and `assets/data/research.js` metadata. The generator
updates all derived publication HTML, `publications.html`'s pre-rendered archive,
and `sitemap.xml`. The verification command `node scripts/verify-site.mjs`
ensures the checked-in outputs match the canonical catalog. The daily Zenodo
version sync performs generation before verification and proposes the outputs
atomically with new DOI/PDF information in a publication pull request. Avoid hand-editing generated records.

Google Scholar handles discovery independently: these structured landing pages
and verified links improve crawlability but do not guarantee Scholar inclusion.

## External PDF links on new Zenodo versions

For historical records whose full-text PDF is still linked from FFB or another
external host, a newly published Zenodo version replaces that link with the
**checksum-verified PDF of the new Zenodo version**. The DOI, date, browser
catalog, permanent publication page, and archive links update together.
Already-mirrored local Health PDFs retain their existing manifest/checksum
verification path. This avoids a citation to a new paper version pointing
readers to an older externally hosted manuscript. The scheduled workflow
also supports manual dispatch in GitHub Actions when a same-day update is needed.

## Static research-program landing pages

Research-program pages other than the bespoke Health overview are now rendered
into HTML from the audited catalog. In particular, the Navier–Stokes page lists
all four published papers without waiting for JavaScript or a possibly stale
browser-cached `research.js`. Run `node scripts/build-program-pages.mjs` after
updating the catalog; the Zenodo workflow automatically runs it and stages
`research-*.html` with the paper-record changes. The repository validation
checks that every generated program page matches its source catalog.

## Standing Concordia institutional disclosure

The permanent public disclosure for the Institute's private Concordia scientific
research repository is `https://instituteluxconsilio.org/concordia/`.
The page is maintained at `concordia/index.html` (ILC-CRD-001; initial version
1.0, October 15, 2026). The canonical URL is permanent: future revisions
update the dated document and its revision history without changing this route.
The `scripts/build-publication-pages.mjs` sitemap generator includes the URL,
so daily Zenodo publication syncs cannot remove it. Manuscript-specific Lean,
mathlib, source-commit, and declaration provenance belongs in each publication,
not in the institution-wide disclosure.

## Crawlable homepage and research discovery

The homepage and research overview include catalog-derived static program indexes,
so all series are visible even when the browser holds older research assets or
JavaScript cannot execute. The homepage also pre-renders the four most recent
papers. Run `node scripts/build-site-discovery.mjs` after catalog changes; the
Zenodo workflow runs the same generator, and site verification rejects stale
published navigation. The shared browser script leaves these generated lists
untouched while continuing to handle interactive publication filters and other
non-static sections.

## Static-first publishing invariant

Important public content (homepage, Research programs/questions/themes, publication
index, series pages and paper records) must be present in delivered HTML without
JavaScript. Browser scripts can enhance search and navigation but cannot replace
scientific listings with cached catalog data. Search filters hide/show existing
HTML cards; full-text links and citation identities remain server-published.
CI enforces output consistency with the canonical research catalog, and the
Zenodo sync regenerates all derived HTML. New programs or papers must pass
static-content verification before deployment. This avoids the recurring
stale-browser-JavaScript disappearance of recently published research.

## DOI-family validation and partial progress

Kinetic Paper I is published as version DOI `10.5281/zenodo.23405912`
under concept DOI `10.5281/zenodo.23405911`. The earlier two IDs
had been reversed in the catalog and prevented every Zenodo sync run.
Use `python3 scripts/audit-zenodo-families.py` for read-only Zenodo
metadata inspection. On scheduled or push runs, a failed publication family
is quarantined while other independently checksum-verified updates proceed.
The Action reports failure after submitting any valid changes for review, never claiming
that a skipped manuscript was successfully updated. PR preflights stay strict.
Each paper's displayed version is derived from published Zenodo metadata
when that field is present, not from filename guesses.

## Concordia institutional research environment

The canonical Concordia institutional disclosure remains `/concordia/` and
identifies ILC-CRD-001. It links to the dated source inventory at
`/concordia/inventory/` and the governed research Runtime explanation at
`/concordia/runtime/`. Both are static HTML and indexable without JavaScript.

The public inventory source is the sanitized snapshot metadata JSON at
`concordia/inventory/snapshots.json`. The private 2026-10-17 Markdown source
record was not copied into the public repository. Its Git source pin, user-
supplied SHA-256 and scoped lexical totals are published without suggesting
that a full Lean build was run for that historical census. The November 28, 2026 snapshot is separately pinned to its research-branch commit, with identical local main Lean tree and an institution-reported successful full-repository build. No new private-report digest or independent build log was supplied. Update the inventory page, formal-program
metrics and snapshot JSON together; the integrity checker asserts the exact
current snapshot figures. Future reports may extend historical snapshots.

## Institutional AI and research continuity disclosure

The Institute's standing AI interpretation and scientific research continuity policy
is published at `/ai-scientific-continuity.html` (ILC-AI-001, v1.0,
October 20, 2026). It is independently readable, with document control,
canonical URL, revision history, and structured metadata. It is linked from
Governance, Methods, Concordia overview, and Concordia Runtime. It governs the
evidentiary distinction between AI interpretations and established research and
affirms human scientific accountability. Its publication-specific AI-use
disclosure commitment applies prospectively; existing papers retain their
own actual disclosure histories.

Preserve the canonical URL across future revisions, include the route in
`scripts/build-publication-pages.mjs` and the generated sitemap, and keep the
shared header navigation classified under About in
`scripts/build-main-navigation.mjs`. Site verification pins the
standing document and its entry points.

## Concordia updates and beta interest (Buttondown)

Concordia overview and Runtime include one static HTML Buttondown signup
form each, posting directly to `https://buttondown.com/api/emails/embed-subscribe/institute-lux-consilio`.
The form works without JavaScript and sends no subscriber data to the GitHub
Pages repository. The optional checkbox submits the `sub_tag_1wmcktkxm58d2sdeaj4z1cfvkf`
tag, so newsletter updates can remain distinct from a request to be considered
for the planned closed beta. **Buttondown tagging requires a plan with tags
(Basic or above)**; activate/verify the feature in Buttondown before relying
on segmented beta-interest subscriptions. Do not advertise beta admission as
automatic. The hosted newsletter URL is
`https://buttondown.com/institute-lux-consilio` and is linked as fallback.

Runtime status copy is Alpha Testing with a **target**, not guarantee, of an
invitation-only closed beta in Q2 2027. Changing the schedule means updating
both forms, the Runtime status line and the Collaboration reference together;
`scripts/verify-site.mjs` guards the shared assertions.
The beta-interest tag ID is pinned to the existing Buttondown tag, not its potentially changing display name. An embedded `name=tag` checkbox sends that ID only when opted in; ensure the created tag is the intended beta-interest tag before publishing.

## Canonical institutional navigation

The primary header is authored once by `scripts/build-main-navigation.mjs`:
**Research · Publications · Concordia · Methods · About · Collaborate · Support**.
This is pre-rendered HTML rather than dynamically injected browser JavaScript.
Run `node scripts/build-main-navigation.mjs` after adding a new public page;
publication records also import this renderer in their static page generator.
The Zenodo regeneration workflow runs the canonical navigation builder after
all other page generators, and the scholarly integrity check asserts identical
navigation and correct `aria-current` state on every published HTML page,
including all three nested Concordia routes. The historical unpublished
preview file is intentionally excluded. The header collapses to the
existing accessible menu on smaller screens.

## Philanthropic support

The permanent `/support/` and `/support/concordia/` pages are generated by `node scripts/build-support-pages.mjs` from `support/content.json`, the research catalog and the institutional header/footer. The generator checks that the Runtime status and beta target agree with the published Runtime page. Regenerate when changing priorities, research-program metadata, institutional chrome or development status. The Support section now includes public patron and partnership invitations, a proposed fellowship (applications closed) and a stewardship framework. No donation processor or public gift schedule is configured in Stage 1.

### Scientific demonstration and philanthropic brief

The Stage 2 source record `support/scientific-demonstration.json` identifies the nine exact manuscript editions, their qualified findings, established boundaries and continuing questions. `scripts/render-support-demonstration.mjs` renders the scientific exhibit and print-friendly brief as part of `node scripts/build-support-pages.mjs`. The current ILC publication record links remain distinct from the pinned DOI sources. Example researcher pathways are authored illustrations, not live Runtime interactions or established mathematical bridges. Regenerate using the existing build command; CI checks the static outputs. Update source-edition references only after reviewing the relevant manuscript.

### Philanthropic participation

Stage 3 publishes the founding patron and partnership invitations from `support/participation.json` via `scripts/render-support-participation.mjs`. The existing institutional email addresses are used for initial discussions; the mailto links prefill an optional subject and message and collect no website form data. No gifts are processed or automatically accepted. Institutional review and agreements govern gift restrictions, donor recognition, access and partnership arrangements. Fellowship and stewardship pages describe the proposed programs and their current development status.

### Research community and stewardship

Stage 4 publishes the proposed fellowship, the stewardship and impact framework, and a dated 2026 public-record development baseline from `support/community.json` via `scripts/render-support-community.mjs`. The baseline is pinned to the indicated catalog and source-inventory revision, rather than silently recomputed when publication records change. It is not a financial or audited impact report. Preserve existing report records and issue dated successors or explicit corrections. Record unreported outcomes as unavailable rather than zero. Future report routes should be added to the shared navigation, sitemap, validation and scheduled regeneration lists. The proposed fellowship has no application or automated admission mechanism; interest is handled by the existing scholarly correspondence channel. `node tests/test_support.mjs` checks Support paths, source-qualified status and navigation across the public section.

### Source-composition clarification

The dated `concordia/inventory/composition-2026-11-28.json` record supplements the November source inventory. It distinguishes generated CIBA fourth-order chunk certificates and other atlas source families, records the institutional line census and source-review scope, and is rendered as the source-composition clarification on the inventory page. Preserve this dated record when adding later snapshots. The site verification checks the component totals, certificate partition arithmetic, and public evidence qualifications.

## Public distribution boundary

The official public release destination is `zedjames/ilc-public-releases`, separate from the ILC development repository. The stable release tag is `series-latest`. English and Chinese archive publishers use the source repository's `ILC_PUBLIC_RELEASES_TOKEN` Actions secret: a fine-grained token restricted to the distribution repository, with Contents read/write and Metadata read permissions. Do not store or commit the token. The source workflow's own GITHUB_TOKEN has Contents read permission only for these jobs. Pull-request preview jobs do not receive the publishing credential. Publication runs retain the verified Zenodo builders and publish only the approved archives and English series index, followed by anonymous byte-exact readback of new assets. Replacing a token requires updating the source repository secret; no site changes are necessary. Renew the scoped token before its expiration. No private development or research material belongs in the public release repository.

## Controlled public Pages migration (candidate audit)

Before changing source-repository visibility, review the `Audit controlled public Pages artifact` workflow. The staging utility enumerates only tracked regular files in known public site namespaces and checks sitemap coverage and static local references. Its candidate inventory is **not** publication authority. Production will require a separately reviewed, exact-path manifest; new files must be admitted explicitly. Candidate mode never deploys. The report includes paths, SHA-256 digests and unresolved references for review. The frozen 2026 stewardship baseline uses curated byte-preserved copies of previously public historical evidence under `support/stewardship/evidence/`, not direct links to the development repository. Preserve the original Git blob IDs. The archived original HTML report is offered as text, not as an active duplicate page. Do not change repository visibility until the approved Pages workflow and anonymous site checks pass.

### Exact-path publication authority and activation

`deployment/public-pages-paths.json` contains the explicitly enumerated initial public website paths from the completed candidate audit. `stage-public` runs on pull requests and main, validating sitemap coverage, static local references and the exact approved path set. Changes to existing public files still require normal source review; add newly public paths to this manifest as part of their reviewed PR. Unlisted files are excluded, even when they are inside a public namespace. The deploy job needs both the entire scholarly archive validation (including browser tests) and successful staging. PRs never deploy. Only the current main revision may deploy. To activate after a green main run, set Pages source to GitHub Actions, preserve the verified custom domain and HTTPS settings, and set the repository Actions variable `ILC_CONTROLLED_PAGES_ENABLED` to `true`. Manually run **Validate public scholarly archive** on main for the initial deployment. The variable defaults to inactive if unset. Keep the repository public until the deployment and anonymous site checks are verified. Verify ownership of the custom domain at the GitHub account level before the subsequent visibility change. Do not use the default Pages workflow that uploads the whole checkout. Existing client-side assets remain public and must never contain secrets.
