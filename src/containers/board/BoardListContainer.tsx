import BoardPage from "../../pages/board/BoardPage";
import { useBoardPosts } from "../../hooks/useBoardPosts";
import type { BoardFilterType, PostSortType } from "../../types/board";

type BoardListContainerProps = {
  viewerId: string | null;
  isAuthPending: boolean;
  selectedBoardType: BoardFilterType;
  onSelectBoardType: (board: BoardFilterType) => void;
  postSortType: PostSortType;
  onChangePostSortType: (sort: PostSortType) => void;
};

export default function BoardListContainer(props: BoardListContainerProps) {
  const { data, isLoading, error, retry, hasMore, isLoadingMore, loadMoreError, loadMore } = useBoardPosts(props.viewerId, { board: props.selectedBoardType, sort: props.postSortType });
  return (
    <BoardPage
      posts={data?.posts ?? []}
      commentCountsByPostId={data?.commentCountsByPostId ?? {}}
      isLoading={isLoading}
      error={error}
      onRetry={retry}
      pagination={{ hasMore, isLoadingMore, error: loadMoreError, onLoadMore: loadMore }}
      postSortType={props.postSortType}
      onChangePostSortType={props.onChangePostSortType}
      selectedBoardType={props.selectedBoardType}
      onSelectBoardType={props.onSelectBoardType}
      isAuthPending={props.isAuthPending}
    />
  );
}
