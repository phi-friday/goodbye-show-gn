import { expect, test } from "bun:test";

import { userscriptHeader } from "./build";

test("로컬 빌드는 버전 0.0.0을 사용하고 원격 업데이트를 설정하지 않는다", () => {
  const header = userscriptHeader();
  expect(header).toMatch(/^\/\/ @version\s+0\.0\.0$/mu);
  expect(header).not.toMatch(/^\/\/ @(?:update|download)URL/mu);
});

test("릴리즈 태그에서 v를 제외한 버전을 설치 파일에 기록한다", () => {
  const header = userscriptHeader("v12.3.40", "example/geeknews");
  expect(header).toMatch(/^\/\/ @version\s+12\.3\.40$/mu);
});

test("vX.Y.Z 형식이 아닌 태그는 배포하지 않는다", () => {
  for (const tag of ["", "latest", "v1.2", "v01.2.3", "v1.2.3-beta.1", "v1.2.3\n// @grant bad"]) {
    expect(() => userscriptHeader(tag, "example/geeknews")).toThrow();
  }
});

test("릴리즈 설치본은 같은 저장소의 최신 배포 파일로 업데이트한다", () => {
  const header = userscriptHeader("v0.1.0", "example/geeknews");
  const url =
    "https://github.com/example/geeknews/releases/latest/download/goodbye-show-gn.user.js";
  expect(header.match(/^\/\/ @updateURL\s+(\S+)$/mu)?.[1]).toBe(url);
  expect(header.match(/^\/\/ @downloadURL\s+(\S+)$/mu)?.[1]).toBe(url);
});

test("릴리즈 저장소가 없거나 잘못된 경우 업데이트 주소를 만들지 않는다", () => {
  expect(() => userscriptHeader("v1.0.0")).toThrow();
  expect(() => userscriptHeader("v1.0.0", "example/project\n// @grant bad")).toThrow();
});
