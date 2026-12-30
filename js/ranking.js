// 탈출 기록을 GAS로 보내고, 빠른 순서로 열 명까지 보여 줍니다.
const REFRESH = 15000;  // 순위를 다시 불러오는 간격(1000분의 1초)
let escapedSeconds = 0;

function cell(name, text) {
  const span = document.createElement("span");
  span.className = name;
  span.textContent = text;
  return span;
}

async function loadRanking() {
  try {
    const data = await (await fetch(GAS_URL)).json();
    $("ranking").replaceChildren(...data.ranking.map(function (item, index) {
      const row = document.createElement("li");
      row.append(cell("place", index + 1), cell("name", item.nickname), cell("time", clock(item.seconds)));
      return row;
    }));
    $("ranking-empty").textContent = data.ranking.length ? "" : "아직 탈출한 사람이 없다. 첫 번째 주인공이 되어 보자.";
  } catch (error) {
    $("ranking-empty").textContent = "순위를 불러오지 못했습니다. 잠시 뒤 다시 불러옵니다.";
  }
}

document.addEventListener("escaped", function (event) {
  escapedSeconds = event.detail.seconds;
  $("rank-form").hidden = !GAS_URL;
  $("rank-message").textContent = "";
});

$("rank-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const nickname = $("nickname").value.trim();
  if (!nickname) {
    $("rank-message").textContent = "별명을 입력하세요.";
    return;
  }
  $("rank-send").disabled = true;
  $("rank-message").textContent = "기록을 보내는 중입니다.";
  try {
    const response = await fetch(GAS_URL, { method: "POST", body: JSON.stringify({ nickname: nickname, seconds: escapedSeconds }) });
    const data = await response.json();
    $("rank-message").textContent = data.ok ? "순위판에 기록했습니다." : data.message;
    if (data.ok) {
      $("rank-form").hidden = true;
      loadRanking();
    }
  } catch (error) {
    $("rank-message").textContent = "보내지 못했습니다. 인터넷 연결을 확인하고 다시 보내세요.";
  }
  $("rank-send").disabled = false;
});

if (GAS_URL) {
  loadRanking();
  setInterval(function () { if (!document.hidden) loadRanking(); }, REFRESH);
} else {
  $("ranking-empty").textContent = "순위판을 준비하고 있습니다.";
}
