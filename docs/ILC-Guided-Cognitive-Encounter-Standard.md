# ILC Guided Cognitive Encounter Standard — v1

Purpose: support access to original educational knowledge through learner-chosen cognitive participation while preserving the canonical lesson, mathematical precision and scientific scope.

Architecture: one curated shared educational contract, lesson-specific guidance, a canonical lesson registry, generated portable prompt and source-context files, and a consistent optional page feature. The complete-series prompt uses the same contract. All public context is derived from the original public lesson article and its public instrument module; no private source is used. The text projection preserves the lesson's textual material and link targets, marks sub/superscripts, includes diagram descriptions and the exact public JavaScript implementation as reference. Visual layout and interactivity remain on the original page. No claim of lossless visual equivalence is made.

Standing: the prompt requests behavior; it does not enforce provider behavior, security, privacy, source access or Memory. The Institute does not receive learner conversations through this feature; the provider's own policies apply. No provider is selected, called or embedded. Do not describe this as a Concordia authorization or qualified Runtime relationship.

Maintenance: edit the canonical lesson and the curated guidance, then run node scripts/build-guided-encounters.mjs. Run the same command with --check to detect drift. The generator strips only its own marked panels/assets before deriving context, and never rewrites the lesson prose or model. The text export contains static initial control/result material and the exact public instrument source, not a live execution trace. Review generated output, source fidelity, links, mobile layout and accessibility before publication. To extend to other programs, use a separate explicit registry and source-specific guidance rather than assuming every source has the same structure.

Continuity: optional learner-owned reflection records are reviewed and retained by the learner; no site-side memory or collection is required.
