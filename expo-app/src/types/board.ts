export type BoardType = 'free' | 'parent' | 'coach' | 'student' | 'question';
export type BoardFilterType = BoardType | 'all';
export type PostSortType = 'latest' | 'oldest' | 'mostCommented';
export type SearchTarget = 'all' | 'title' | 'content' | 'author';

export const SEARCH_TARGET_OPTIONS: { type: SearchTarget; label: string }[] = [
  { type: 'all', label: '전체' },
  { type: 'title', label: '제목' },
  { type: 'content', label: '내용' },
  { type: 'author', label: '작성자' },
];

export const BOARD_LABELS: Record<BoardType, string> = {
  free: '자유게시판', parent: '학부모게시판', coach: '지도진게시판',
  student: '관원생게시판', question: '질문게시판',
};

export const BOARD_FILTER_OPTIONS: { type: BoardFilterType; label: string }[] = [
  { type: 'all', label: '전체' },
  { type: 'free', label: BOARD_LABELS.free },
  { type: 'parent', label: BOARD_LABELS.parent },
  { type: 'coach', label: BOARD_LABELS.coach },
  { type: 'student', label: BOARD_LABELS.student },
  { type: 'question', label: BOARD_LABELS.question },
];

export const POST_SORT_OPTIONS: { type: PostSortType; label: string }[] = [
  { type: 'latest', label: '최신순' },
  { type: 'oldest', label: '오래된순' },
  { type: 'mostCommented', label: '댓글 많은순' },
];

export type Post = {
  id: string;
  board: BoardType;
  title: string;
  content: string;
  author: { id: string | null; nickname: string };
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  commentCount: number;
  likeCount: number;
  isLiked: boolean;
};

export type BoardQueryFilters = { board?: BoardFilterType; sort?: PostSortType; keyword?: string; target?: SearchTarget };
export type PostFormData = { title: string; content: string; board: BoardType };

export type BoardPostsPage = {
  posts: Post[];
  totalCount: number | null;
  nextOffset: number;
  hasMore: boolean;
};

export type Comment = {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  author: { id: string | null; nickname: string };
  createdAt: string;
  updatedAt: string;
};
