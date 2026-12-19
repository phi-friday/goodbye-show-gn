import { filterGeekNews } from "./filter";

// GeekNews가 defer 스크립트에서 단축키용 페이지 크기를 읽기 전에 목록을 정리한다.
if (document.readyState === "loading") {
  document.addEventListener(
    "readystatechange",
    () => {
      filterGeekNews(document);
    },
    { once: true },
  );
} else {
  filterGeekNews(document);
}
