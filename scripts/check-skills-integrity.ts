#!/usr/bin/env -S node --import tsx

import fs from "node:fs";
import path from "node:path";
import { parseFrontmatter, resolveOpenClawMetadata } from "../src/agents/skills/frontmatter.ts";
import { loadPluginManifest } from "../src/plugins/manifest.ts";

type SkillSource = "bundled" | `plugin:${string}`;

type SkillEntry = {
  filePath: string;
  source: SkillSource;
};

function normalizeSlashes(value: string): string {
  return value.replace(/\\/g, "/");
}

function isDirectory(filePath: string): boolean {
  try {
    return fs.statSync(filePath).isDirectory();
  } catch {
    return false;
  }
}

function isPathInside(rootDir: string, candidate: string): boolean {
  const root = path.resolve(rootDir);
  const full = path.resolve(candidate);
  return full === root || full.startsWith(`${root}${path.sep}`);
}

function walkSkillFiles(dir: string): string[] {
  if (!isDirectory(dir)) {
    return [];
  }
  const queue = [dir];
  const skillFiles: string[] = [];

  while (queue.length > 0) {
    const current = queue.pop() as string;
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (entry.name.startsWith(".")) {
        continue;
      }
      if (entry.name === "node_modules") {
        continue;
      }
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        queue.push(fullPath);
        continue;
      }
      if (entry.isFile() && entry.name === "SKILL.md") {
        skillFiles.push(fullPath);
      }
    }
  }

  return skillFiles.toSorted();
}

function validateSkillFile(params: {
  entry: SkillEntry;
  nameToFiles: Map<string, string[]>;
  errors: string[];
}) {
  const { entry, nameToFiles, errors } = params;
  const displayPath = normalizeSlashes(path.relative(process.cwd(), entry.filePath));
  let content = "";
  try {
    content = fs.readFileSync(entry.filePath, "utf8");
  } catch (error) {
    errors.push(`${displayPath}: failed to read SKILL.md (${String(error)})`);
    return;
  }

  const frontmatter = parseFrontmatter(content);
  const name = frontmatter.name?.trim() ?? "";
  const description = frontmatter.description?.trim() ?? "";

  if (!name) {
    errors.push(`${displayPath}: missing frontmatter "name"`);
  }
  if (!description) {
    errors.push(`${displayPath}: missing frontmatter "description"`);
  }

  if (name) {
    const parentDirName = path.basename(path.dirname(entry.filePath));
    if (name !== parentDirName) {
      errors.push(
        `${displayPath}: frontmatter name "${name}" must match parent dir "${parentDirName}"`,
      );
    }
    if (name.length > 64) {
      errors.push(`${displayPath}: name exceeds 64 characters`);
    }
    if (!/^[a-z0-9-]+$/.test(name)) {
      errors.push(`${displayPath}: name must use lowercase letters, digits, and hyphens only`);
    }
    if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) {
      errors.push(`${displayPath}: name must not start/end with '-' or include '--'`);
    }

    const files = nameToFiles.get(name) ?? [];
    files.push(displayPath);
    nameToFiles.set(name, files);
  }

  if (description && description.length > 1024) {
    errors.push(`${displayPath}: description exceeds 1024 characters`);
  }

  const hasMetadata = Object.prototype.hasOwnProperty.call(frontmatter, "metadata");
  if (hasMetadata && !resolveOpenClawMetadata(frontmatter)) {
    errors.push(`${displayPath}: metadata exists but could not parse metadata.openclaw`);
  }

  const dispatch = (frontmatter["command-dispatch"] ?? frontmatter["command_dispatch"] ?? "")
    .trim()
    .toLowerCase();
  const commandTool = (frontmatter["command-tool"] ?? frontmatter["command_tool"] ?? "").trim();
  if (dispatch === "tool" && !commandTool) {
    errors.push(`${displayPath}: command-dispatch=tool requires command-tool`);
  }
}

function validateCanonicalSkillLayout(params: {
  skillRoot: string;
  skillFiles: string[];
  errors: string[];
}) {
  const { skillRoot, skillFiles, errors } = params;
  for (const filePath of skillFiles) {
    const rel = normalizeSlashes(path.relative(skillRoot, filePath));
    const parts = rel.split("/");
    if (parts.length === 2 && parts[1] === "SKILL.md") {
      continue;
    }
    const displayPath = normalizeSlashes(path.relative(process.cwd(), filePath));
    errors.push(
      `${displayPath}: non-canonical layout (expected <skills-root>/<skill-name>/SKILL.md)`,
    );
  }
}

function collectBundledSkills(params: { errors: string[]; validated: Set<string>; entries: SkillEntry[] }) {
  const { errors, validated, entries } = params;
  const bundledRoot = path.resolve("skills");
  if (!isDirectory(bundledRoot)) {
    errors.push(`skills/: missing bundled skills directory`);
    return;
  }
  const skillFiles = walkSkillFiles(bundledRoot);
  if (skillFiles.length === 0) {
    errors.push(`skills/: no SKILL.md files found`);
    return;
  }
  validateCanonicalSkillLayout({ skillRoot: bundledRoot, skillFiles, errors });
  for (const filePath of skillFiles) {
    const resolved = path.resolve(filePath);
    if (validated.has(resolved)) {
      continue;
    }
    validated.add(resolved);
    entries.push({ filePath: resolved, source: "bundled" });
  }
}

function collectPluginSkills(params: { errors: string[]; validated: Set<string>; entries: SkillEntry[] }) {
  const { errors, validated, entries } = params;
  const extensionsDir = path.resolve("extensions");
  if (!isDirectory(extensionsDir)) {
    return;
  }

  const extensionDirs = fs
    .readdirSync(extensionsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => path.join(extensionsDir, entry.name))
    .toSorted();

  for (const extensionRoot of extensionDirs) {
    const extensionRel = normalizeSlashes(path.relative(process.cwd(), extensionRoot));
    const legacyRootSkill = path.join(extensionRoot, "SKILL.md");
    if (fs.existsSync(legacyRootSkill)) {
      errors.push(
        `${normalizeSlashes(path.relative(process.cwd(), legacyRootSkill))}: move to ${extensionRel}/skills/<name>/SKILL.md and declare skills: ["./skills"]`,
      );
    }

    const loaded = loadPluginManifest(extensionRoot);
    if (!loaded.ok) {
      continue;
    }
    const pluginId = loaded.manifest.id;
    const declaredSkillRoots = loaded.manifest.skills ?? [];
    if (declaredSkillRoots.length === 0) {
      continue;
    }

    for (const rawRoot of declaredSkillRoots) {
      const trimmed = rawRoot.trim();
      if (!trimmed) {
        errors.push(`${extensionRel}: plugin "${pluginId}" has an empty skills path entry`);
        continue;
      }

      if (!(trimmed === "skills" || trimmed === "./skills")) {
        errors.push(
          `${extensionRel}: plugin "${pluginId}" should declare skills as ["./skills"] (found "${trimmed}")`,
        );
      }

      const resolvedRoot = path.resolve(extensionRoot, trimmed);
      if (!isPathInside(extensionRoot, resolvedRoot)) {
        errors.push(
          `${extensionRel}: plugin "${pluginId}" skills path escapes plugin root ("${trimmed}")`,
        );
        continue;
      }
      if (!isDirectory(resolvedRoot)) {
        errors.push(
          `${extensionRel}: plugin "${pluginId}" skills path does not exist ("${trimmed}")`,
        );
        continue;
      }

      const skillFiles = walkSkillFiles(resolvedRoot);
      if (skillFiles.length === 0) {
        errors.push(
          `${extensionRel}: plugin "${pluginId}" skills path contains no SKILL.md files ("${trimmed}")`,
        );
        continue;
      }

      validateCanonicalSkillLayout({
        skillRoot: resolvedRoot,
        skillFiles,
        errors,
      });

      for (const filePath of skillFiles) {
        const resolved = path.resolve(filePath);
        if (validated.has(resolved)) {
          continue;
        }
        validated.add(resolved);
        entries.push({ filePath: resolved, source: `plugin:${pluginId}` });
      }
    }
  }
}

function main() {
  const errors: string[] = [];
  const entries: SkillEntry[] = [];
  const validated = new Set<string>();
  const nameToFiles = new Map<string, string[]>();

  collectBundledSkills({ errors, validated, entries });
  collectPluginSkills({ errors, validated, entries });

  for (const entry of entries) {
    validateSkillFile({ entry, nameToFiles, errors });
  }

  for (const [name, files] of nameToFiles) {
    if (files.length > 1) {
      errors.push(`duplicate skill name "${name}" across: ${files.join(", ")}`);
    }
  }

  if (errors.length > 0) {
    console.error(`skills:integrity failed (${errors.length} issue(s))`);
    for (const issue of errors) {
      console.error(`- ${issue}`);
    }
    process.exit(1);
  }

  const pluginSkillCount = entries.filter((entry) => entry.source.startsWith("plugin:")).length;
  const bundledSkillCount = entries.filter((entry) => entry.source === "bundled").length;
  console.log(
    `skills:integrity ok (validated ${entries.length} skills: ${bundledSkillCount} bundled, ${pluginSkillCount} plugin)`,
  );
}

main();
