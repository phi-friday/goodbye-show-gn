import { expect, test } from "bun:test";

import { parseHTML } from "linkedom";

import { filterGeekNews } from "./filter";

test("목록에서 Show GN과 Ask GN 행만 제거하고 일반 글의 순서와 댓글을 보존한다", () => {
  const { document } = parseHTML(`<html><body>
    <div class="topics">
      <div class="topic_row"><h2 class="topic-title-heading">일반 기사</h2>
        <div class="topicdesc">Show GN: 소개</div></div>
      <div class="topic_row"><div class="votenum">2</div>
        <a class="topic-title-link"><h2 class="topic-title-heading">Show GN: 프로젝트</h2></a>
        <div class="topicinfo">댓글 3개</div></div>
      <div class="topic_row"><h2 class="topic-title-heading"> Ask GN: 질문</h2></div>
      <div class="topic_row"><h2 class="topic-title-heading">이번 주 Ask GN: 인기 글</h2></div>
      <div class="topic_row"><h2 class="topic-title-heading">Show GN 가이드</h2></div>
      <div class="next"><a href="/?page=2">토픽 더 불러오기</a></div>
    </div>
    <article><h1>Show GN: 직접 연 글</h1><p>Ask GN: 댓글</p></article>
  </body></html>`);

  filterGeekNews(document);

  const rows = document.querySelectorAll(".topic_row");
  expect(Array.from(rows, (row) => row.querySelector("h2")?.textContent)).toEqual([
    "일반 기사",
    "이번 주 Ask GN: 인기 글",
    "Show GN 가이드",
  ]);
  expect(document.querySelector(".topicdesc")?.textContent).toBe("Show GN: 소개");
  expect(document.querySelector(".next a")?.getAttribute("href")).toBe("/?page=2");
  expect(document.querySelector("article")?.textContent).toBe("Show GN: 직접 연 글Ask GN: 댓글");
});

test("상단 메뉴에서 Ask·Show와 여분의 공백만 없앤다", () => {
  const gap = '<wbr class="nav-link-break"><span class="nav-link-space"> </span>';
  const { document } = parseHTML(`<html><body>
    <nav><a href="/new">최신</a>${gap}<a href="/ask" data-nav-key="ask">Ask</a>${gap}<a href="/show" data-nav-key="show">Show</a>${gap}<a href="/plus">GN⁺</a></nav>
    <article><a href="/show">Show</a></article>
  </body></html>`);

  filterGeekNews(document);

  expect(document.querySelector("nav")?.textContent).toBe("최신 GN⁺");
  expect(document.querySelectorAll("nav wbr")).toHaveLength(1);
  expect(document.querySelector("article a")?.getAttribute("href")).toBe("/show");
});

test("2페이지에서 J/K 단축키로 남은 글을 순서대로 찾을 수 있다", () => {
  const { document } =
    parseHTML(`<html><head><base href="https://news.hada.io/?page=2"></head><body>
    <div class="topics" data-topic-list-keyboard data-topic-list-page-size="3">
      <div class="topic_row"><a id="tr4" class="topic-title-link"><h2 class="topic-title-heading">첫 기사</h2></a></div>
      <div class="topic_row"><a id="tr5" class="topic-title-link"><h2 class="topic-title-heading">Ask GN: 질문</h2></a></div>
      <div class="topic_row"><a id="tr6" class="topic-title-link"><h2 class="topic-title-heading">끝 기사</h2></a></div>
    </div>
  </body></html>`);

  filterGeekNews(document);

  // GeekNews의 topic-list-keyboard.js는 페이지 크기를 읽고 tr{순번}으로 링크를 찾는다.
  const size = Number(document.querySelector<HTMLElement>(".topics")?.dataset["topicListPageSize"]);
  const titles = Array.from(
    { length: size },
    (_, index) => document.querySelector(`#tr${size + index + 1}`)?.textContent,
  );
  expect(titles).toEqual(["첫 기사", "끝 기사"]);
});

for (const category of ["Show", "Ask"]) {
  test(`나중에 추가된 ${category} GN 글도 숨긴다`, async () => {
    const { document } = parseHTML('<html><body><div class="topics"></div></body></html>');
    filterGeekNews(document);

    const list = document.querySelector(".topics");
    list?.insertAdjacentHTML(
      "beforeend",
      `
      <div class="topic_row"><h2 class="topic-title-heading">${category} GN: 새 글</h2></div>
      <div class="topic_row"><h2 class="topic-title-heading">일반 기사</h2></div>
    `,
    );
    await Promise.resolve();

    expect(list?.querySelectorAll(".topic_row")).toHaveLength(1);
    expect(list?.querySelector("h2")?.textContent).toBe("일반 기사");
  });
}
