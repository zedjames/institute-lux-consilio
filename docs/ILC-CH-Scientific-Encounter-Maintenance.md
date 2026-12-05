# CH scientific encounters: maintenance

The canonical public inputs are research/directions, research/scientific-correspondences.json, research/symplocology-principles.json, assets/data/research.js, and research/guided-encounters/ch/registry.json. Preserve stable claim IDs and append-only dated history. Record distinct mathematical carriers, hypotheses, negative results, publication standing, and prospective correspondence separately. Focused internal source checks are not independent proof replay or public proof access.

The six provider-neutral encounters and nine paper entries are optional educational prompts. They invoke no cognitive provider, collect no encounter data, and confer no scientific authority or Concordia access. Learners acquire public sources progressively and retain their own portable record. If a provider cannot acquire a source, the learner may supply it.

After editing a registry, run:
```sh
node scripts/build-ch-guided-encounters.mjs
node scripts/build-program-pages.mjs
node scripts/build-publication-pages.mjs
node scripts/build-site-discovery.mjs
node scripts/build-research-relationships.mjs
node tests/test_ch_guided_encounters.mjs
node scripts/verify-site.mjs
```
The generated publication panels and standalone placements must remain reproducible. Maintain working reciprocal source links and static no-JavaScript prompts. The existing observatory remains its declared independent benchmark; future all-occupation, spectral, or reconstruction instruments require a separate scientifically scoped development pass.
