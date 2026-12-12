import type {
  AppState,
  CustomRewardItem,
  PartnerId,
  PartnerMeta,
  QuestItem,
  RankStep,
  SnackItem,
} from "@/types/kusa";

export const STORAGE_KEY = "kusa-labor-state-v2";

export const PARTNERS: Record<PartnerId, PartnerMeta> = {
  mochi: {
    id: "mochi",
    name: "모찌",
    role: "모찌 · 성실한 제초 파트너",
    badgeText: "제초 전문가",
    passiveTitle: "제초 보너스",
    passiveDesc: "제초 퀘스트 연속 3개 완료 시 보너스 코인 +10% 지급",
    image: "/images/partner-mochi.png",
    alt: "모찌 파트너",
    idleLines: [
      "\"오늘도 제초부터 차근차근! 작은 일부터 해치우면 코인이 쌓여요.\"",
      "\"으쌰! 다음 퀘스트도 같이 끝내봐요!\"",
      "\"검정 3급 시험까지 조금만 더 힘내요!\"",
    ],
    completeWeeding: "\"제초 깔끔하게 완료! 풀이 쑥쑥 뽑혔어요.\"",
    completeSubjugation: "\"와아! 대어 토벌 성공이에요! 코인이 묵직하게 들어왔어요!\"",
    shopGreeting: "\"열심히 모은 코인으로 오늘의 보상을 골라봐요!\"",
    snackReaction: "\"이야! 달콤하고 맛있어요! 기운이 펄펄 나요!\"",
    statusLine: "\"꾸준히 기록이 쌓이고 있어요. 다음 등급도 문제없어요!\"",
  },
  pudding: {
    id: "pudding",
    name: "푸딩",
    role: "푸딩 · 토벌 돌격대",
    badgeText: "폭발력 전문가",
    passiveTitle: "야하 보너스",
    passiveDesc: "하루 3개 이상 완료 시 랜덤 추가 보너스(10~30 C) 지급",
    image: "/images/partner-pudding.jpg",
    alt: "푸딩 파트너",
    idleLines: [
      "\"우라! 어려운 토벌부터 단숨에 해치워 버리자!\"",
      "\"야하! 멍하니 있을 틈 없어! 다음 일감 가져와!\"",
      "\"코인 모아서 맛있는 라멘 사 먹을 거야!\"",
    ],
    completeWeeding: "\"하핫! 제초 정도는 식은 죽 먹기지!\"",
    completeSubjugation: "\"이야하! 대형 토벌 격파 완료!! 최고야!\"",
    shopGreeting: "\"야하! 코인 쓸 시간이다! 맛있는 간식 골라줘!\"",
    snackReaction: "\"우라라!! 완전 최고야! 한 개 더!\"",
    statusLine: "\"야하! 그래프가 쭉쭉 올라가고 있잖아!\"",
  },
  master: {
    id: "master",
    name: "마스터",
    role: "마스터 · 검정 1급 베테랑",
    badgeText: "토벌 전문가",
    passiveTitle: "토벌 보너스",
    passiveDesc: "토벌(중요) 퀘스트 완료 시 기본 보수 +20% 추가 지급",
    image: "/images/partner-master.png",
    alt: "마스터 파트너",
    idleLines: [
      "\"서두르지 말고 한 걸음씩. 기본기가 가장 중요하다.\"",
      "\"오늘의 집중 업무를 마치면 달콤한 보상이 기다릴 거야.\"",
      "\"네 검정 등급이 꾸준히 오르고 있군. 훌륭해.\"",
    ],
    completeWeeding: "\"좋은 습관이 실력을 만든다. 수고했어.\"",
    completeSubjugation: "\"완벽한 토벌이었다. 오늘 몫을 당당히 해냈군.\"",
    shopGreeting: "\"고된 노동 뒤의 파르페는 각별하지. 하나 골라봐라.\"",
    snackReaction: "\"음… 이 정도면 1급다운 완벽한 휴식이군.\"",
    statusLine: "\"네 실력이 확실히 늘고 있다. 다음 시험을 준비해도 좋아.\"",
  },
};

export const PARTNER_ORDER: PartnerId[] = ["mochi", "pudding", "master"];

export const INITIAL_QUESTS: QuestItem[] = [
  {
    id: 1,
    title: "Q4 제품 로드맵 발표 초안",
    type: "subjugation",
    reward: 80,
    meta: "오늘 18:00 마감 · 딥워크",
    done: false,
  },
  {
    id: 2,
    title: "결제 API 에러 로그 원인 분석",
    type: "subjugation",
    reward: 60,
    meta: "긴급 토벌 · 집중 90분",
    done: true,
  },
  {
    id: 3,
    title: "디자인 토큰 문서 정리",
    type: "subjugation",
    reward: 60,
    meta: "오후 미팅 전 완료",
    done: false,
  },
  {
    id: 7,
    title: "주간 스프린트 회고 자료 작성",
    type: "subjugation",
    reward: 60,
    meta: "금요일 마감 · 집중 60분",
    done: false,
  },
  {
    id: 8,
    title: "신규 사용자 온보딩 QA 점검",
    type: "subjugation",
    reward: 60,
    meta: "주요 시나리오 검증",
    done: false,
  },
  {
    id: 9,
    title: "데이터베이스 인덱스 최적화 검토",
    type: "subjugation",
    reward: 80,
    meta: "백엔드 딥워크",
    done: false,
  },
  {
    id: 4,
    title: "아침 기상 후 물 500ml 마시기",
    type: "weeding",
    reward: 15,
    meta: "매일 루틴",
    done: true,
  },
  {
    id: 5,
    title: "책상 위 영수증 및 케이블 정리",
    type: "weeding",
    reward: 15,
    meta: "5분 제초",
    done: false,
  },
  {
    id: 6,
    title: "영문 뉴스레터 1편 읽기",
    type: "weeding",
    reward: 20,
    meta: "점심시간 루틴",
    done: false,
  },
  {
    id: 10,
    title: "어깨·목 스트레칭 10분",
    type: "weeding",
    reward: 15,
    meta: "오후 3시 리프레시",
    done: false,
  },
  {
    id: 11,
    title: "안 읽은 알림 메일 정리",
    type: "weeding",
    reward: 15,
    meta: "10분 제초",
    done: false,
  },
  {
    id: 12,
    title: "내일 할 일 3가지 미리 메모",
    type: "weeding",
    reward: 15,
    meta: "퇴근 전 루틴",
    done: false,
  },
];

export const SNACK_ITEMS: SnackItem[] = [
  {
    id: "parfait",
    name: "딸기 파르페",
    description: "달콤한 딸기와 생크림이 듬뿍 올라간 토벌 후 특식",
    cost: 120,
    bondGain: 35,
    image: "/images/snack-parfait.jpg",
    alt: "딸기 파르페",
  },
  {
    id: "cocoa",
    name: "휘핑 핫 코코아",
    description: "마시멜로와 초콜릿이 어우러진 따뜻한 휴식 한 잔",
    cost: 60,
    bondGain: 18,
    image: "/images/snack-cocoa.png",
    alt: "휘핑 핫 코코아",
  },
  {
    id: "ramen",
    name: "따끈한 라멘",
    description: "고된 노동 뒤에 먹는 진한 국물의 든든한 한 그릇",
    cost: 90,
    bondGain: 28,
    image: "/images/snack-ramen.jpg",
    alt: "따끈한 라멘",
  },
];

export const INITIAL_CUSTOM_REWARDS: CustomRewardItem[] = [
  { id: 101, title: "좋아하는 카페 음료 사 마시기", cost: 80, createdAt: "기본 보상" },
  { id: 102, title: "유튜브 40분 자유 시청", cost: 100, createdAt: "기본 보상" },
];

export const RANK_STEPS: RankStep[] = [
  {
    level: 5,
    label: "검정 5급",
    shortLabel: "5급",
    title: "성실한 견습생",
    targetCoins: 0,
    description: "첫 제초와 토벌을 기록하며 노동 일지를 시작한 단계",
  },
  {
    level: 4,
    label: "검정 4급",
    shortLabel: "4급",
    title: "성실한 노동자",
    targetCoins: 200,
    description: "일상 루틴과 집중 업무를 꾸준히 완수하는 단계",
  },
  {
    level: 3,
    label: "검정 3급",
    shortLabel: "3급",
    title: "숙련된 풀뽑기",
    targetCoins: 500,
    description: "꾸준한 루틴으로 보수를 안정적으로 모으는 단계",
  },
  {
    level: 2,
    label: "검정 2급",
    shortLabel: "2급",
    title: "정예 토벌대원",
    targetCoins: 900,
    description: "고난도 과업을 안정적으로 돌파하는 실력자 단계",
  },
  {
    level: 1,
    label: "검정 1급",
    shortLabel: "1급",
    title: "최상위 랭커",
    targetCoins: 1500,
    description: "파트너의 신뢰를 한 몸에 받는 최고 등급",
  },
];

export const INITIAL_STATE: AppState = {
  currentPartner: "mochi",
  coins: 340,
  todayEarned: 75,
  totalEarned: 340,
  bondPoints: 65,
  rankIndex: 1,
  quests: INITIAL_QUESTS,
  customRewards: INITIAL_CUSTOM_REWARDS,
  redeemHistory: [
    {
      id: 201,
      title: "휘핑 핫 코코아",
      cost: 60,
      kind: "snack",
      at: "오늘 14:20",
    },
  ],
};

export function getBondLevel(bondPoints: number) {
  const level = Math.floor(bondPoints / 100) + 1;
  const current = bondPoints % 100;
  return { level, current, target: 100, percent: current };
}

export function formatNowTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  return `오늘 ${h}:${m}`;
}
