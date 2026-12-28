---
okf_version: "0.1"
---

# Blockchain Design Knowledge Library

An Open Knowledge Format (OKF) bundle capturing the design knowledge of 34 Design Science Research papers on blockchain-based information systems. The library represents each paper as a concept and each selected item of prescriptive design knowledge (design principle, requirement, meta-requirement, objective, goal, or feature) as an atomic, cross-linked concept.

**Contents:** 34 papers and 426 curated design knowledge concepts (61 design features, 3 design goals, 82 design objectives, 127 design principles, 89 design requirements and 64 meta-requirements).

In this **DSR-grid edition**, all 34 paper records include a six-dimension [DSR grid](about-the-dsr-grid.md) (vom Brocke & Maedche, 2019) describing the study’s problem, input knowledge, research process, key concepts, solution and output knowledge in a standardized, comparable form.

## Sections

* [About design knowledge](about-design-knowledge.md) - what design knowledge is and how the six concept types in this bundle relate. Start here if you are new to Design Science Research.
* [About the DSR grid](about-the-dsr-grid.md) - the six-dimension framework (vom Brocke & Maedche, 2019) used to describe the studies in a standardized, comparable way.
* [Papers](papers/index.md) - one concept per source paper, grouped by application domain.
* [Design knowledge](design-knowledge/index.md) - atomic design principles, requirements, meta-requirements, objectives, goals and design features, grouped by source paper.

## How this bundle is organized

Every Markdown file except indexes and the change log is an OKF concept document with YAML frontmatter carrying a `type` field. Paper concepts (`type: paper`) link forward to the design-knowledge concepts they contribute; design-knowledge concepts link back to their source paper and, where applicable, to the requirements they address. Consumers can compute "cited by" backlinks from these forward links. Publication provenance for papers and atomic records is recorded in each record's `resource` field and Citations section.
