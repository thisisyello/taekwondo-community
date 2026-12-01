import { Link, useParams } from "react-router";
import BoardErrorState from "../../components/board/BoardErrorState";
import BoardSkeleton from "../../components/board/BoardSkeleton";
import { usePostDetail } from "../../hooks/useBoardData";
import PostDetailPage from "../../pages/board/PostDetailPage";
import { createComment, deleteComment, deletePost, setPostLike, updateComment } from "../../services/board";
import { removeCommentBranch } from "../../utils/commentThreads";

export default function PostDetailContainer({ currentUserId, isAuthPending }: { currentUserId: string | null; isAuthPending: boolean }) {
  const { postId = "" } = useParams();
  return (
    <PostDetailLoader
      key={postId}
      postId={postId}
      currentUserId={currentUserId}
      isAuthPending={isAuthPending}
    />
  );
}

function PostDetailLoader({
  postId,
  currentUserId,
  isAuthPending,
}: {
  postId: string;
  currentUserId: string | null;
  isAuthPending: boolean;
}) {
  const { data, isLoading, error, retry, updateData, isLikeLoading, likeStateError, retryLikeState, updateLikeState } = usePostDetail(postId, currentUserId);
  if (isLoading) return <BoardSkeleton view="detail" />;
  if (error) return <BoardErrorState message={error} onRetry={retry} />;
  if (!data)
    return (
      <section className="flex flex-col items-center gap-4 py-10">
        <p className="text-sm text-kta-muted">
          게시글이 없거나 삭제되었습니다.
        </p>
        <Link to="/" className="text-sm font-semibold text-kta-navy">
          목록으로 돌아가기
        </Link>
      </section>
    );
  return (
    <PostDetailPage
      key={`${data.post.id}:${currentUserId ?? "guest"}`}
      post={data.post}
      comments={data.comments}
      currentUserId={currentUserId}
      isAuthPending={isAuthPending}
      isLikeLoading={isLikeLoading}
      likeStateError={likeStateError}
      onRetryLikeState={retryLikeState}
      onDeletePost={async (id) => {
        if (!currentUserId) throw new Error("로그인이 필요합니다.");
        await deletePost(id);
      }}
      onLikePost={async (id, liked) => {
        if (isAuthPending || !currentUserId || isLikeLoading || likeStateError) throw new Error("로그인 및 공감 상태 확인 후 다시 시도해주세요.");
        const state = await setPostLike(id, liked);
        updateLikeState(state);
        updateData((previous) => previous ? {
          ...previous, post: { ...previous.post, likeCount: state.like_count, isLiked: state.is_liked },
        } : previous);
      }}
      onUpdateComment={async (id, content) => {
        if (!currentUserId) throw new Error("로그인이 필요합니다.");
        const comment = await updateComment(id, content);
        updateData((previous) => previous ? {
          ...previous, comments: previous.comments.map((item) => item.id === id ? comment : item),
        } : previous);
      }}
      onDeleteComment={async (id) => {
        if (!currentUserId) throw new Error("로그인이 필요합니다.");
        await deleteComment(id);
        updateData((previous) => previous ? {
          ...previous, comments: removeCommentBranch(previous.comments, id),
        } : previous);
      }}
      onAddComment={async (id, form, parentId = null) => {
        if (!currentUserId) throw new Error("로그인이 필요합니다.");
        const comment = await createComment(id, form, parentId);
        updateData((previous) => previous && (!comment.parentId || previous.comments.some((item) => item.id === comment.parentId)) ? {
          ...previous,
          comments: [...previous.comments, comment].sort((first, second) =>
            Date.parse(first.createdAt) - Date.parse(second.createdAt) || first.id.localeCompare(second.id)),
        } : previous);
      }}
    />
  );
}
