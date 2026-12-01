import { Link, useParams } from "react-router";
import BoardErrorState from "../../components/board/BoardErrorState";
import BoardSkeleton from "../../components/board/BoardSkeleton";
import { usePostForEdit } from "../../hooks/useBoardData";
import PostEditorPage from "../../pages/board/PostEditorPage";
import { updatePost } from "../../services/board";

export default function PostEditContainer({ currentUserId }: { currentUserId: string }) {
  const { postId = "" } = useParams();
  return <PostEditLoader key={postId} postId={postId} currentUserId={currentUserId} />;
}

function PostEditLoader({ postId, currentUserId }: { postId: string; currentUserId: string }) {
  const { data: post, isLoading, error, retry } = usePostForEdit(postId);
  if (isLoading) return <BoardSkeleton view="detail" />;
  if (error) return <BoardErrorState message={error} onRetry={retry} />;
  if (!post || post.author.id !== currentUserId) {
    return (
      <section className="flex flex-col items-center gap-4 py-10">
        <p role="alert" className="text-sm text-kta-muted">
          {post ? "작성자만 게시글을 수정할 수 있습니다." : "게시글이 없거나 삭제되었습니다."}
        </p>
        <Link to={post ? `/posts/${post.id}` : "/"} replace className="text-sm font-semibold text-kta-navy">
          {post ? "게시글로 돌아가기" : "목록으로 돌아가기"}
        </Link>
      </section>
    );
  }
  return <PostEditorPage key={post.id} mode="edit" post={post} onSubmitPost={(form) => updatePost(post.id, form)} />;
}
