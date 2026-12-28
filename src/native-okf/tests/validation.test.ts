import "server-only";

import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { parseOkfMarkdown } from "../server/markdown.ts";
import { previewHref, sourceDocument } from "../server/preview-links.ts";
import { buildPaperPresentation, PAPER_DSR_DIMENSIONS } from "../shared/paper-presentation.ts";

import {
  loadOkfBundle,
  OkfBundleValidationError,
} from "../server/parser.ts";
import {
  formatOkfValidationReport,
  validateOkfBundle,
} from "../server/validation.ts";

const EXPECTED_TYPE_COUNTS = {
  "design-feature": 61,
  "design-goal": 3,
  "design-objective": 82,
  "design-principle": 127,
  "design-requirement": 89,
  "meta-requirement": 64,
  paper: 34,
  reference: 2,
} as const;

async function withTempBundle(
  files: Record<string, string | Uint8Array>,
  inspect: (bundleRoot: string) => Promise<void>,
): Promise<void> {
  const tempBase = resolve(tmpdir());
  const bundleRoot = await mkdtemp(join(tempBase, "native-okf-validation-"));

  try {
    for (const [filePath, contents] of Object.entries(files)) {
      const absolutePath = join(bundleRoot, ...filePath.split("/"));
      await mkdir(dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, contents);
    }
    await inspect(bundleRoot);
  } finally {
    const relativeToTemp = relative(tempBase, bundleRoot);
    assert.ok(relativeToTemp && !relativeToTemp.startsWith(".."));
    await rm(bundleRoot, { recursive: true, force: true });
  }
}

test("canonical bundle validation reports exact fixture totals", async () => {
  const report = await validateOkfBundle({ bundlePath: "knowledge/okf" });

  assert.equal(report.bundleRoot, resolve(process.cwd(), "knowledge/okf"));
  assert.equal(report.okfVersion, "0.1");
  assert.equal(report.markdownFileCount, 466);
  assert.equal(report.reservedFileCount, 4);
  assert.equal(report.conceptCount, 462);
  assert.deepEqual(report.countsByType, EXPECTED_TYPE_COUNTS);
  assert.equal(report.paperCount, 34);
  assert.equal(report.internalLinkCount, 1326);
  assert.equal(report.externalLinkCount, 0);
  assert.equal(report.brokenLinkWarningCount, 0);
  assert.equal(report.fatalValidationErrorCount, 0);
  assert.deepEqual(report.warnings, []);
  assert.deepEqual(report.fatalErrors, []);
});

test("every paper supplies six distinct populated dimensions to the paper view", async () => {
  const bundle = await loadOkfBundle({ bundlePath: "knowledge/okf" });
  const papers = bundle.concepts.filter(item => item.type === "paper");
  assert.equal(papers.length, 34);
  for (const paper of papers) {
    const { dsrDimensions } = buildPaperPresentation(paper.markdownBody);
    assert.deepEqual(dsrDimensions.map(item => item.key), PAPER_DSR_DIMENSIONS.map(item => item.key));
    assert.equal(new Set(dsrDimensions.map(item => item.content)).size, 6, paper.id);
    for (const item of dsrDimensions) {
      assert.ok(item.represented && item.content.trim().length > 12, paper.id + " " + item.title);
    }
  }
  const study = bundle.conceptsById.get("papers/forgetting-blockchain-gdpr")!;
  const grid = buildPaperPresentation(study.markdownBody).dsrDimensions;
  assert.match(grid[2].content, /three financial-services experts/u);
  assert.match(grid[4].content, /Parity/u);
  assert.match(grid[5].content, /retention period/u);
  assert.equal(study.resource, "https://hdl.handle.net/10125/60145");
  assert.match(bundle.conceptsById.get("papers/containers-shipping-sustainable")!.markdownBody,
    /seven functional user requirements F1-F7.*eight non-functional system requirements NF1-NF8/u);
});

test("source preview links reach the parsed targets, including public indexes", async () => {
  const bundle = await loadOkfBundle({ bundlePath: "knowledge/okf" });
  let typed = 0;
  let reserved = 0;
  for (const doc of [...bundle.concepts, ...bundle.reservedDocuments]) {
    const id = doc.filePath.slice(0, -3);
    assert.equal(sourceDocument(bundle, id), doc);
    const concept = bundle.conceptsById.get(id);
    const links = concept?.outgoingLinks ??
      parseOkfMarkdown(doc.markdownBody, { sourceId: id, sourceFilePath: doc.filePath }).links;
    for (const link of links) {
      if (link.external) continue;
      const expected = link.targetPath!.replace(/\.md$/u, "");
      assert.ok(sourceDocument(bundle, expected));
      assert.equal(previewHref(bundle, doc.filePath, link.rawTarget), "/source/" + expected);
      if (concept) typed++;
      else reserved++;
    }
  }
  assert.deepEqual([typed, reserved], [1326, 499]);
  const href = (url: string) => previewHref(bundle, "papers/forgetting-blockchain-gdpr.md", url);
  assert.equal(href("/about-the-dsr-grid.md"), "/source/about-the-dsr-grid");
  const citation = "https://hdl.handle.net/10125/60145";
  assert.equal(href(citation), citation);
  for (const url of ["../../private.md", "../unknown.md", "file:///private.md", "javascript:void(0)",
    "data:text/html,example", "//example.org", "https://github.com/example", "https://doi.org@example.org"]) {
    assert.equal(href(url), "");
  }
});

test("validation formatting includes every required concise metric", async () => {
  const report = await validateOkfBundle({ bundlePath: "knowledge/okf" });
  const output = formatOkfValidationReport(report);

  for (const expectedLine of [
    `Bundle root: ${resolve(process.cwd(), "knowledge/okf")}`,
    "OKF version: 0.1",
    "Markdown files: 466",
    "Reserved files: 4",
    "Concepts: 462",
    "  paper: 34",
    "Papers: 34",
    "Internal links: 1326",
    "External links: 0",
    "Broken-link warnings: 0",
    "Fatal validation errors: 0",
  ]) {
    assert.match(output, new RegExp(expectedLine.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "u"));
  }
});

test("fatal document errors are structured while broken links remain warnings", async () => {
  const validConcept = [
    "---",
    "type: producer-defined-type",
    "custom_field: preserved",
    "---",
    "",
    "# Valid",
    "",
    "[Broken](./absent.md)",
    "[External](https://example.com/reference)",
    "",
  ].join("\n");
  const emptyType = ["---", "type: \"   \"", "---", "", "# Empty type", ""].join("\n");
  const malformedYaml = [
    "---",
    "type: [unterminated",
    "---",
    "",
    "# Malformed",
    "",
  ].join("\n");
  const pathEscape = [
    "---",
    "type: escape-test",
    "---",
    "",
    "# Escape",
    "",
    "[Outside](../outside.md)",
    "",
  ].join("\n");

  await withTempBundle(
    {
      "index.md": "---\nokf_version: \"0.1\"\n---\n\n# Validation fixture\n",
      "valid.md": validConcept,
      "missing-frontmatter.md": "# Missing frontmatter\n",
      "empty-type.md": emptyType,
      "malformed-yaml.md": malformedYaml,
      "invalid-utf8.md": new Uint8Array([0xff, 0xfe, 0x00]),
      "path-escape.md": pathEscape,
    },
    async (bundleRoot) => {
      const report = await validateOkfBundle({ bundlePath: bundleRoot });
      const fatalCodes = report.fatalErrors.map((issue) => issue.code).sort();

      assert.equal(report.markdownFileCount, 7);
      assert.equal(report.reservedFileCount, 1);
      assert.equal(report.conceptCount, 1);
      assert.deepEqual(report.countsByType, { "producer-defined-type": 1 });
      assert.equal(report.internalLinkCount, 1);
      assert.equal(report.externalLinkCount, 1);
      assert.equal(report.brokenLinkWarningCount, 1);
      assert.equal(report.fatalValidationErrorCount, 5);
      assert.deepEqual(fatalCodes, [
        "empty-type",
        "invalid-utf8",
        "malformed-yaml",
        "missing-frontmatter",
        "path-escape",
      ]);
      assert.deepEqual(
        report.warnings.map((issue) => ({
          severity: issue.severity,
          code: issue.code,
          sourceId: issue.sourceId,
          rawTarget: issue.rawTarget,
        })),
        [
          {
            severity: "warning",
            code: "broken-link",
            sourceId: "valid",
            rawTarget: "./absent.md",
          },
        ],
      );

      await assert.rejects(
        loadOkfBundle({ bundlePath: bundleRoot }),
        (error: unknown) => {
          assert.ok(error instanceof OkfBundleValidationError);
          assert.equal(error.bundle.fatalErrors.length, 5);
          return true;
        },
      );
    },
  );
});
