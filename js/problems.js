// 문제를 바꾸려면 이 파일만 고치면 됩니다.
// answer에는 정답으로 인정할 답을 모두 적습니다. 대문자와 소문자, 띄어쓰기는 구분하지 않습니다.
const PROBLEMS = [
  {
    title: "천장의 전등",
    text: "전등 네 개가 켜짐, 꺼짐, 켜짐, 켜짐이다. 켜짐은 1, 꺼짐은 0이다. 이 이진수를 십진수로 바꾸면?",
    clue: "● ○ ● ●   →   1 0 1 1",
    answer: ["11"]
  },
  {
    title: "멈춘 프로그램",
    text: "화면에 파이썬 코드가 남아 있다. 실행하면 무엇이 출력될까?",
    clue: "total = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)",
    answer: ["10"]
  },
  {
    title: "칠판의 암호",
    text: "알파벳을 세 글자씩 뒤로 밀어 쓴 암호다. 원래 낱말은? (A는 D로, B는 E로 바뀌었다.)",
    clue: "F R G H",
    answer: ["CODE", "코드"]
  }
];
