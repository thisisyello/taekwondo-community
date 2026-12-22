export function formatDate(dateTime: string, now = new Date()) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) return '-';
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60000);
  if (minutes >= 0 && minutes < 1) return '방금 전';
  if (minutes >= 1 && minutes < 60) return `${minutes}분 전`;
  if (minutes >= 60 && minutes < 1440 && isSameDate(date, now)) return `${Math.floor(minutes / 60)}시간 전`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (isSameDate(date, yesterday)) return '어제';
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
}

function isSameDate(first: Date, second: Date) {
  return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth() && first.getDate() === second.getDate();
}
