import { build } from "esbuild";

import { name, version as localVersion } from "./package.json";
import { compilerOptions } from "./tsconfig.json";

const ASSET_NAME = `${name}.user.js`;
const RELEASE_TAG = /^v(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/u;

export function userscriptHeader(tag?: string, repository?: string): string {
  let version = localVersion;
  let updates = "";
  if (tag !== undefined) {
    if (!RELEASE_TAG.test(tag)) {
      throw new Error("Expected a release tag in vX.Y.Z format, e.g. v1.2.3");
    }
    if (repository === undefined || !/^[\w-]+\/[\w.-]+$/u.test(repository)) {
      throw new Error("Expected GITHUB_REPOSITORY in owner/repo format");
    }
    version = tag.slice(1);
    const url = `https://github.com/${repository}/releases/latest/download/${ASSET_NAME}`;
    updates = `// @updateURL    ${url}
// @downloadURL  ${url}
`;
  }

  return `// ==UserScript==
// @name         GeekNews – Show GN·Ask GN 숨기기
// @namespace    ${name}
// @version      ${version}
// @description  긱뉴스 목록에서 Show GN·Ask GN 글과 상단 메뉴를 숨깁니다.
// @match        https://news.hada.io/*
// @run-at       document-start
// @noframes
// @grant        none
${updates}// ==/UserScript==`;
}

if (import.meta.main) {
  await build({
    entryPoints: ["./src/index.ts"],
    bundle: true,
    platform: "browser",
    target: compilerOptions.target.toLowerCase(),
    format: "iife",
    minify: true,
    outfile: `./dist/${ASSET_NAME}`,
    banner: {
      js: userscriptHeader(Bun.env["RELEASE_TAG"], Bun.env["GITHUB_REPOSITORY"]),
    },
  });
}
