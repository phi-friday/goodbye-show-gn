const CATEGORY_PREFIX = /^\s*(?:Show|Ask) GN:/u;

// GeekNews의 J/K 이동은 표시 순위가 아니라 페이지 크기와 연속된 tr ID를 사용한다.
function syncKeyboardLinks(list: HTMLElement): void {
  const links = list.querySelectorAll(".topic_row .topic-title-link[id^='tr']");
  const page = Number(new URL(list.baseURI).searchParams.get("page") ?? "1");
  list.dataset["topicListPageSize"] = String(links.length);
  for (const [index, link] of links.entries()) {
    link.id = `tr${(page - 1) * links.length + index + 1}`;
  }
}

export function filterGeekNews(document: Document): void {
  for (const link of document.querySelectorAll(
    'nav a:is([data-nav-key="ask"], [data-nav-key="show"])',
  )) {
    while (link.nextElementSibling?.matches(".nav-link-break, .nav-link-space") === true) {
      link.nextElementSibling.remove();
    }
    link.remove();
  }

  for (const list of document.querySelectorAll<HTMLElement>(".topics")) {
    const filterRows = (): void => {
      let filtered = false;
      for (const heading of list.querySelectorAll(".topic_row .topic-title-heading")) {
        if (CATEGORY_PREFIX.test(heading.textContent)) {
          heading.closest(".topic_row")?.remove();
          filtered = true;
        }
      }
      if (filtered && Object.hasOwn(list.dataset, "topicListKeyboard")) {
        syncKeyboardLinks(list);
      }
    };

    filterRows();
    if (document.defaultView !== null) {
      const observer = new document.defaultView.MutationObserver(filterRows);
      observer.observe(list, { childList: true, subtree: true });
    }
  }
}
