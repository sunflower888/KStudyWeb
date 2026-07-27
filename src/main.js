// 확인: ✅, 애매한거: ⭐, 보관해둔 코드: 📦

import {
  createMain,
  updateMain,
  navContent,
  darkMode,
  showKoCheckbox,
  createDataLoader,
  createPageJump,
  createAllBtn,
  createWrongBtn,
} from "./sub.js";

// ✅ 기본값 설정 ------------------------------------------------------------------------------------------
const dataCache = {}; // 데이터 캐싱
let currentData = []; // 현재데이터
let filteredData = []; // 필터링된 데이터
let navNum = 0; // 현재 페이지 숫자
let isKoVisible = false; // 한글 뜻 공개여부
let currentKey = "11"; // 현재 데이터 종류 번호
const wrongStorage = JSON.parse(localStorage.getItem("wrongWords")) || {}; // 틀린단어 객체(데이터 종류별): 로컬스토리지에서 'wrongWords' JSON데이터(문자열)를 가져와서 JS객체로 만듦

// ✅ 틀린단어 목록 가져오기 -------------------------------------------------------------------
function getWrongWords() {
  // 틀린단어 객체 중 현재데이터 종류번호에 해당하는 틀린단어 배열을 만듦
  return new Set(wrongStorage[currentKey] || []);
}

// ✅ 데이터 맵 ----------------------------------------------------------
const dataMap = {
  11: "./file/words_basic.json",
  12: "./file/owords_1.json",
  13: "./file/owords_2.json",
  14: "./file/xwords_1.json",
  15: "./file/xwords_2.json",
  16: "./file/xwords_3.json",
  17: "./file/xwords_4.json",
};

// ✅ 데이터 캐싱 및 데이터 맵에서 데이터 가져오기(*캐싱: 가져온 거 또 쓰려고 잠깐 저장해 둠) ---------------------------------------------------------
async function getData(key) {
  // 이미 가져온 데이터가 있는지 확인함(있으면, 재요청하지 않고 바로 반환함)
  if (dataCache[key]) {
    return dataCache[key];
  }

  // 어떤 파일을 가져와야 하는지 찾기(없으면, null 반환함)
  const path = dataMap[key];
  if (!path) return null;

  // 파일을 요청함 (요청 실패 시 에러를 던짐)
  const res = await fetch(path); // res: 응답객체(데이터 포함)

  // 응답 실패 시 에러 발생함
  if (!res.ok) throw new Error("JSON 로드 실패");

  const data = await res.json(); // json을 JS객체로 변환함 (응답객체에서 실제 데이터 꺼냄)

  // 캐시에 저장함
  dataCache[key] = data;

  return data;
}

// ✅ DOM 구조 (단 한번 생성함) --------------------------------------------------------------------------
const { container: main, rows } = createMain(); // 변수명 변경(container → main)
document.body.appendChild(main);

// ✅ 메인데이터(현재 페이지에 보여줄 데이터) 가져오기 --------------------------------------------------------------------------------------------------------
function mainData(num) {
  // const nums = getNoList(num); // 필요한 데이터의 'no'값 배열 📦

  // // filteredData에서 nums에 들어있는 'no'만 골라서 새 배열을 만듦(*includes(): 포함여부 확인 후 true/false 반환)
  // return filteredData.filter((item) => nums.includes(Number(item.no)));

  const start = num * 10;
  const end = start + 10;

  return filteredData.slice(start, end);
}

// ✅ 렌더 ----------------------------------------------------------------------------------
function render() {
  const data = mainData(navNum); // navNum에 따른 메인데이터 가져오기
  const wrongWords = getWrongWords(); // 현재데이터 종류번호에 해당하는 틀린단어 배열

  // 데이터 바뀌면, 텍스트 값만 변경함 (rows: createMain())
  updateMain(rows, data, isKoVisible, wrongWords);

  // 틀린단어 처리 ------------------------------------------------------
  rows.forEach((row, i) => {
    const item = data[i]; // 현재 행에 표시될 단어

    // 데이터 없으면 종료함 (에: 5개 중 3개만 있으면 나머지는 리턴됨(예: 1, 2, 3, return, return))
    if (!item) return;

    // 번호를 클릭하면 틀린단어 등록/해제함 -----------------------------
    row.no.onclick = () => {
      const wrongWords = getWrongWords(); // 틀린단어 목록 가져오기
      const no = Number(item.no); // 번호를 숫자로 변환함

      // 이미 등록되어 있으면, 삭제함
      if (wrongWords.has(no)) {
        wrongWords.delete(no);
        // 이미 등록되어 있지 않으면, 추가함
      } else {
        wrongWords.add(no);
      }

      // 배열로 변환함 (이유: 로컬스토리지는 Set을 저장하지 못하기 때문)
      wrongStorage[currentKey] = [...wrongWords];
      // 로컬스토리지에 저장함
      localStorage.setItem("wrongWords", JSON.stringify(wrongStorage));

      // 화면 다시 그림
      render();
    };
  });
}

// ✅ 체크박스 -------------------------------------------------------
const checkboxList = []; // 모든 체크박스의 상태를 동기화시키기 위해 준비한 배열

function setShowKo(value) {
  isKoVisible = value;

  // checkboxList의 모든 체크박스 상태를 동일하게 변경함
  checkboxList.forEach((checkbox) => {
    checkbox.setChecked(value);
  });

  // 화면 다시 그림
  render();
}

// 체크박스를 생성함
const check1 = showKoCheckbox(setShowKo, "check1");
const check2 = showKoCheckbox(setShowKo, "check2");

// checkboxList에 동기화할 체크박스를 넣음
checkboxList.push(check1, check2);

document.body.append(check1.element, check2.element);

// ✅ 다크모드(체크박스) -----------------------------------------------
const darkModes = darkMode();

document.body.appendChild(darkModes);

// ✅ 네비게이션 -----------------------------------------------------------------------
const counter = navContent((num) => {
  navNum = num;
  render();
});

document.body.appendChild(counter.element);

// ✅ 데이터 종류 ------------------------------------------------------------------
const dataLoader = createDataLoader(async (key) => {
  currentKey = key;

  const data = await getData(key); // 데이터 맵에서 데이터 가져오기

  // 데이터가 없는 경우, alert으로 경고함
  if (!data) {
    alert("잘못된 번호입니다.");
    return;
  }

  currentData = data; // 현재 데이터 = 지금 가져온 데이터
  filteredData = data; // 필터링된 데이터 = 지금 가져온 데이터

  navNum = 0; // 현재 페이지 숫자를 0으로 바꿈

  counter.setPage(0); // counter 객체의 메서드 호출
  counter.setTotal(currentData.length); // counter 객체의 메서드 호출

  // 화면에 다시 그림
  render();
});

document.body.append(...dataLoader.element);

// ✅ 페이지 점프이동 -------------------------------------------------------
const pageJump = createPageJump((pageNum) => {
  navNum = pageNum;
  counter.setPage(pageNum);
  render();
});

document.body.append(...pageJump.element);

// ✅ 전체 버튼 -------------------------------------------------------------
const allBtn = createAllBtn(() => {
  // 필터된 데이터 = 현재 데이터
  filteredData = currentData;

  navNum = 0;

  counter.setTotal(filteredData.length);
  counter.setPage(0);

  render();
});

document.body.append(allBtn);

// ✅ 틀린단어 버튼 ------------------------------------------------------------------------------------
const wrongBtn = createWrongBtn(() => {
  const wrong = wrongStorage[currentKey] || []; // 로컬스토리지에 저장된 틀린단어 객체에서 현재데이터 종류번호(키)에 해당하는 틀린단어 배열(값)을 가져옴

  // 필터된 데이터 = 현재데이터에서 틀린단어의 번호를 가진 데이터
  filteredData = currentData.filter((item) => wrong.includes(Number(item.no)));

  navNum = 0;

  counter.setTotal(filteredData.length);
  counter.setPage(0);

  render();
});

document.body.append(wrongBtn);

// ================== ✅ 초기 데이터 1번만 로드 ==================
(async function init() {
  currentKey = "11";

  currentData = await getData(11);
  filteredData = currentData;

  counter.setTotal(filteredData.length);
  render();
})();
