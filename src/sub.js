// 확인: ✅, 애매한거: ⭐, 보관해둔 코드: 📦

// ✅ DOM 구조 (단 한번 생성함) ----------------------------------------
export function createMain() {
  const container = document.createElement("div"); // container: 전체 단어를 담는 틀(HTML요소)
  container.className = "main-container";

  const rows = []; // rows: 각 행들을 담는 배열

  // HTML 요소 만들기
  for (let i = 0; i < 10; i++) {
    const row = document.createElement("div"); // row: 각 1행
    row.className = "row";
    const no = document.createElement("div"); // no: 행 번호
    no.className = "no";
    const en = document.createElement("div"); // no: 행 번호
    en.className = "en";
    const ko = document.createElement("div"); // ko: 한글 뜻
    ko.className = "ko";

    // DOM 구조 생성함
    row.append(no, en, ko);
    container.appendChild(row);

    // 참조(=위치)를 저장함
    rows.push({
      row,
      no,
      en,
      ko,
    });
  }

  return { container, rows };
}

// 📦 필요한 데이터의 'no'값 배열 ------------------------------------------
// export function getNoList(num) {
//   const start = num * 10 + 1;
//   const end = start + 9;
//   const arr = [];
//   for (let i = start; i <= end; i++) arr.push(i);

//   return arr;
// }

// ✅ 데이터 바뀌면, 텍스트 값만 변경 (DOM재생성 X)
export function updateMain(rows, data, showKo, wrongWords) {
  // forEach((요소, 인덱스)=>{}): 요소를 하나씩 꺼내서 지정한 함수를 실행함
  rows.forEach((row, i) => {
    const item = data[i];

    // 데이터 없으면
    if (!item) {
      row.no.textContent = "";
      row.en.textContent = "";
      row.ko.textContent = "";

      // 데이터 없으면, no.wrong 클래스도 삭제함
      row.no.classList.remove("wrong");
      return;
    }

    // 데이터 있으면
    row.no.textContent = item.no;
    row.en.textContent = item.en;
    row.ko.textContent = item.ko;

    // 스타일: 한글 뜻 숨기기
    row.ko.classList.toggle("hide-text", !showKo); // toggle("클래스명", 조건)

    // 스타일: 틀린단어
    row.no.classList.toggle("wrong", wrongWords.has(Number(item.no)));
  });
}

// ✅ 다크모드 ----------------------------------------------------------
export function darkMode() {
  // HTML요소 생성
  const darkMode = document.createElement("input");
  darkMode.type = "checkbox";
  darkMode.className = "darkMode";
  document.body.appendChild(darkMode);

  // 상태가 변할 때마다 실행함
  darkMode.addEventListener("change", () => {
    // <html>태그에 dark 클래스를 붙였다 뗐다 함(toggle(): 있으면 제거, 없으면 추가)
    document.documentElement.classList.toggle("dark");
    // 로컬 스토리지의 "theme"에 상태를 저장함
    localStorage.setItem("theme", darkMode.checked ? "dark" : "light");
  });

  // 페이지가 열릴 때 저장된 값을 적용함
  if (localStorage.getItem("theme") === "dark") {
    // <html>태그에 dark 클래스를 무조건 추가함(add(): 무조건 추가)
    document.documentElement.classList.add("dark");
    darkMode.checked = true;
  }

  return darkMode;
}

// ✅ 체크박스 ----------------------------------------------------------
export function showKoCheckbox(onChange, className) {
  // HTML요소 생성
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = `check ${className}`;

  // checkboxList의 모든 체크박스 상태를 동일하게 변경함
  function setChecked(value) {
    checkbox.checked = value;
  }

  // 체크박스 상태 변경시
  checkbox.addEventListener("change", () => {
    // value를 통해 setShowKo로 체크박스 상태변경값을 전달함
    onChange(checkbox.checked);
  });

  return {
    element: checkbox,
    setChecked,
  };
}

// ✅ 네비게이션 버튼 만들기 ---------------------------------------------------------------------
function createNavButton(className, text, onClick) {
  const button = document.createElement("div");
  button.className = className;
  button.textContent = text;
  button.addEventListener("click", onClick);

  return button;
}

// ✅ 네비게이션 -----------------------------------------------------------------------
export function navContent(onChange) {
  let num = 0; // 현재 페이지 숫자
  let total = 0; // 총 페이지 숫자

  // HTMML요소 생성
  const container = document.createElement("div");
  // container.className = "nav-container"; ⭐ 걍 객체로 바꿔도 되나?
  const navCurrent = document.createElement("div");
  navCurrent.className = "nav-current";
  const navTotal = document.createElement("div");
  navTotal.className = "nav-total";

  // 네비게이션 숫자 업데이트 하기 ----------------------------------------------------------------------
  function update() {
    // 페이지 숫자 표시하기
    navCurrent.textContent = num;
    navTotal.textContent = total;

    onChange?.(num); // 옵셔널 체이닝
    // if(onChange){onChange(num)}; 과 동일함
  }

  // 이전 버튼 ----------------------------------------------------------------------------------------------
  function prev() {
    if (num > 0) {
      num--;
      update();
    }
  }

  // 다음 버튼 -----------------------------------------------------------------------------------------
  function next() {
    if (num < total - 1) {
      num++;
      update();
    }
  }

  // 버튼 생성
  const prevBtn = createNavButton("nav-prevBtn", "◀", prev);
  const nextBtn = createNavButton("nav-nextBtn", "▶", next);
  const prevBtn2 = createNavButton("nav-prevBtn2", "◀", prev);
  const nextBtn2 = createNavButton("nav-nextBtn2", "▶", next);

  container.append(
    navCurrent, // 현재페이지 숫자표시
    navTotal, // 총페이지 숫자표시
    prevBtn,
    nextBtn,
    prevBtn2,
    nextBtn2,
  );

  return {
    element: container,

    setPage(page) {
      num = page;
      update();
    },

    setTotal(length) {
      total = Math.ceil(length / 10);
      update();
    },
  };
}

// ✅ 데이터 종류 입력 + 버튼 ------------------------------------------------------------
export function createDataLoader(onLoad) {
  // HTML요소 생성
  const dataLoadInput = document.createElement("input");
  dataLoadInput.type = "text";
  dataLoadInput.className = "dataInput";
  dataLoadInput.placeholder = "종류";

  const dataLoadBtn = document.createElement("button");
  dataLoadBtn.className = "loadBtn";
  dataLoadBtn.textContent = "확인";

  // 데이터로드 이벤트
  dataLoadBtn.addEventListener("click", () => {
    onLoad(dataLoadInput.value.trim()); // input에서 숫자 가져오기(trim(): 앞 뒤 공백제거)
  });

  return {
    element: [dataLoadInput, dataLoadBtn],
  };
}

// ✅ 페이지 점프이동 ----------------------------------------------------------
export function createPageJump(onMove) {
  // HTML요소 생성
  const jumpPageInput = document.createElement("input");
  jumpPageInput.type = "number";
  jumpPageInput.placeholder = "페이지";
  jumpPageInput.className = "navInput";

  const jumpPageBtn = document.createElement("button");
  jumpPageBtn.textContent = "확인";
  jumpPageBtn.className = "goBtn";

  // 페이지 점프이동 이벤트
  jumpPageBtn.addEventListener("click", () => {
    const pageNum = Number(jumpPageInput.value.trim()); // input에서 숫자 가져오기(trim(): 앞 뒤 공백제거)

    // 데이터가 없는 경우, alert으로 경고함
    if (!isNaN(pageNum)) {
      onMove(pageNum);
    } else {
      alert("올바른 숫자를 입력하세요.");
    }
  });

  return {
    element: [jumpPageInput, jumpPageBtn],
  };
}

// ✅ 전체 버튼 --------------------------------------------------------------------
export function createAllBtn(onClick) {
  // HTML요소 생성
  const button = document.createElement("button");
  button.textContent = "전체";
  button.className = "allBtn";

  button.addEventListener("click", onClick);

  return button;
}

// ✅ 틀린단어 버튼 --------------------------------------------------------------------------
export function createWrongBtn(onClick) {
  // HTML요소 생성
  const button = document.createElement("button");
  button.textContent = "틀린단어";
  button.className = "wrongBtn";

  button.addEventListener("click", onClick);

  return button;
}
