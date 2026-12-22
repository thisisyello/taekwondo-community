import type { BoardType, Post } from '../types/board';

// UI fixtures only. No Supabase reads or writes are performed by the sample list.
const rows: [BoardType, string, string, string, number, number, number][] = [
  ['question', '줄넘기 추천 부탁드려요', '줄넘기 처음 사보는데 어떤 제품이 괜찮을까요?', '학부모1', 24, 1, 2],
  ['coach', '학부모 상담 팁 공유합니다', '상담 전에 아이의 최근 변화부터 정리하면 대화가 훨씬 좋아집니다.', '사범님', 41, 1, 5],
  ['free', '승급심사 준비 중입니다', '이번 달 승급심사를 앞두고 기본 동작을 다시 점검하고 있습니다.', '관원생', 18, 0, 1],
  ['parent', '품새 연습은 집에서 어떻게 도와주면 좋을까요?', '아이와 집에서 품새를 복습하려고 하는데 보호자가 봐줄 때 주의할 점이 궁금합니다.', '학부모4', 37, 1, 4],
  ['coach', '겨루기 보호장비 관리법 공유', '호구와 헤드기어는 운동 후 바로 말리고, 땀이 많은 날은 안쪽을 닦아두면 냄새가 덜합니다.', '사범님2', 64, 2, 8],
  ['parent', '첫 대회 참가 전 준비물 체크', '도복, 띠, 보호대, 물통, 간단한 간식은 미리 챙겨두면 당일에 덜 당황합니다.', '학부모5', 52, 0, 6],
  ['question', '발차기 유연성 늘리는 방법', '앞차기 높이가 잘 안 올라가는데 스트레칭 루틴이나 연습 방법 추천 부탁드립니다.', '관원생2', 45, 2, 3],
  ['free', '도장 분위기가 좋아서 오래 다니게 되네요', '처음에는 운동만 생각했는데 친구들도 생기고 사범님들이 잘 챙겨주셔서 만족스럽습니다.', '학부모6', 83, 1, 10],
  ['coach', '수업 전 준비운동 루틴', '관원들이 부상 없이 수업에 들어갈 수 있도록 준비운동 순서를 다시 정리해보고 있습니다.', '지도진1', 58, 0, 7],
  ['student', '띠 매는 법이 아직 헷갈립니다', '혼자 도복을 입을 때 띠 길이가 계속 안 맞는데 쉽게 기억하는 방법이 있을까요?', '관원생3', 29, 1, 2],
  ['parent', '승급심사 후 아이가 자신감이 생겼어요', '심사 전에는 많이 긴장했는데 끝나고 나서 스스로 해냈다는 느낌을 받은 것 같습니다.', '학부모7', 71, 2, 9],
  ['student', '품새 순서 외우는 팁', '동작 이름만 외우기보다 방향과 호흡을 같이 묶어서 연습하면 기억하기 쉬웠습니다.', '관원생4', 49, 1, 5],
  ['question', '도복 세탁은 어떻게 하고 계신가요?', '흰 도복을 오래 입으려면 세탁과 건조를 어떻게 하는 게 좋은지 궁금합니다.', '학부모8', 34, 1, 1],
  ['free', '시범단 연습 후기', '이번 주 시범단 연습은 음악에 맞춰 동작을 연결하는 시간이 많아서 재미있었습니다.', '관원생5', 56, 0, 6],
  ['coach', '초등 저학년 집중력 높이는 수업 방식', '짧은 목표를 반복해서 주고 성공 경험을 자주 만들면 수업 몰입도가 확실히 좋아집니다.', '지도진2', 92, 3, 11],
];

export const samplePosts: Post[] = rows.map(([board, title, content, nickname, viewCount, commentCount, likeCount], index) => {
  const createdAt = new Date(Date.UTC(2026, 4, 20 + index, 9, 30)).toISOString();
  return {
    id: `sample-${index + 1}`, board, title, content,
    author: { id: `sample-author-${index + 1}`, nickname },
    createdAt, updatedAt: createdAt, viewCount, commentCount, likeCount, isLiked: false,
  };
});
