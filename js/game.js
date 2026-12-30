// 시간을 재고, 정답을 확인하고, 자물쇠를 엽니다.
const $ = function (id) { return document.getElementById(id); };

let current = 0;      // 지금 푸는 문제 번호(0부터)
let startedAt = 0;    // 시작한 시각
let timerId = null;
let penalty = 0;      // 힌트를 봐서 더해진 시간(초)
const HINT_SECONDS = 30;

function drawLocks() {
  $("locks").replaceChildren(...PROBLEMS.map(function (problem, index) {
    const lock = document.createElement("li");
    const open = index < current;
    lock.className = open ? "lock open" : "lock";
    lock.textContent = open ? "🔓" : "🔒";
    lock.setAttribute("aria-label", (index + 1) + "번 자물쇠 " + (open ? "열림" : "잠김"));
    return lock;
  }));
}

function show(name) {
  ["start", "problem", "end"].forEach(function (screen) {
    $(screen + "-screen").hidden = screen !== name;
  });
}

function seconds() {
  return Math.floor((Date.now() - startedAt) / 1000) + penalty;
}

function clock(value) {
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}

function showProblem() {
  const problem = PROBLEMS[current];
  $("step").textContent = (current + 1) + "번 자물쇠";
  $("title").textContent = problem.title;
  $("text").textContent = problem.text;
  $("clue").textContent = problem.clue;
  $("answer").value = "";
  $("message").textContent = "";
  $("message").className = "message";
  $("hint").disabled = false;
  $("answer").focus();
}

function start() {
  current = 0;
  penalty = 0;
  startedAt = Date.now();
  $("door").classList.remove("open");
  $("exit").classList.remove("on");
  $("timer").textContent = "00:00";
  clearInterval(timerId);
  timerId = setInterval(function () { $("timer").textContent = clock(seconds()); }, 250);
  drawLocks();
  show("problem");
  showProblem();
}

function finish() {
  const total = seconds();
  clearInterval(timerId);
  $("timer").textContent = clock(total);
  $("result").textContent = clock(total);
  $("door").classList.add("open");
  $("exit").classList.add("on");
  show("end");
  document.dispatchEvent(new CustomEvent("escaped", { detail: { seconds: total } }));
}

function normalize(text) {
  return text.replace(/\s/g, "").toUpperCase();
}

$("problem-screen").addEventListener("submit", function (event) {
  event.preventDefault();
  const typed = normalize($("answer").value);
  if (!typed) return;
  if (PROBLEMS[current].answer.map(normalize).includes(typed)) {
    current += 1;
    drawLocks();
    if (current === PROBLEMS.length) finish();
    else showProblem();
  } else {
    $("message").className = "message";
    $("message").textContent = "덜컹! 자물쇠가 열리지 않는다.";
    $("monitor").classList.remove("shake");
    void $("monitor").offsetWidth;  // 흔들림을 처음부터 다시 재생
    $("monitor").classList.add("shake");
    $("answer").select();
  }
});

$("hint").addEventListener("click", function () {
  penalty += HINT_SECONDS;
  $("hint").disabled = true;
  $("message").className = "message hint";
  $("message").textContent = "힌트: " + PROBLEMS[current].hint;
  $("answer").focus();
});

$("start").addEventListener("click", start);
$("retry").addEventListener("click", start);
drawLocks();
