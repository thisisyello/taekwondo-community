import { FiEye, FiHeart } from "react-icons/fi";
import PostActionsMenu from "../../components/board/PostActionsMenu";
import PostComments from "../../components/board/PostComments";
import { usePostDetailActions } from "../../hooks/usePostDetailActions";
import { BOARD_LABELS } from "../../types/board";
import type { Comment, CommentFormData, Post } from "../../types/board";
import { formatDate, isEdited } from "../../utils/date";

type PostDetailPageProps = {
    post: Post;
    comments: Comment[];
    currentUserId: string | null;
    isAuthPending?: boolean;
    isLikeLoading?: boolean;
    likeStateError?: string | null;
    onRetryLikeState?: () => void;
    onAddComment?: (postId: string, comment: CommentFormData, parentId?: string | null) => Promise<void>;
    onUpdateComment?: (id: string, content: string) => Promise<void>;
    onDeleteComment?: (id: string) => Promise<void>;
    onLikePost?: (id: string, liked: boolean) => Promise<void>;
    onDeletePost?: (id: string) => Promise<void>;
};

export default function PostDetailPage({
    post,
    comments,
    currentUserId,
    isAuthPending = false,
    isLikeLoading = false,
    likeStateError,
    onRetryLikeState,
    onAddComment,
    onUpdateComment,
    onDeleteComment,
    onLikePost,
    onDeletePost,
}: PostDetailPageProps) {
    const {
        canManagePost, isMenuOpen, isLiking, likeError, isDeleting, deleteError,
        toggleMenu, handleStartEdit, handleLike, handleDelete,
    } = usePostDetailActions({
        post, currentUserId, isAuthPending, isLikeLoading, likeStateError, onLikePost, onDeletePost,
    });

    return (
        <>
            <article className="rounded-kta-lg border border-kta-border bg-kta-surface p-5 shadow-kta-sm">
                <p className="text-xs font-bold text-kta-red">
                    {BOARD_LABELS[post.board]}
                </p>
                <div className="mt-2 flex items-start justify-between gap-3">
                    <h1 className="min-w-0 flex-1 break-words text-2xl font-black leading-tight text-kta-text [overflow-wrap:anywhere]">
                        {post.title}
                    </h1>
                    {canManagePost && (
                        <PostActionsMenu
                            postId={post.id}
                            isMenuOpen={isMenuOpen}
                            isDeleting={isDeleting}
                            onToggle={toggleMenu}
                            onEdit={handleStartEdit}
                            onDelete={onDeletePost ? handleDelete : undefined}
                        />
                    )}
                </div>
                <p className="mt-3 text-sm text-kta-muted">
                    {post.author.nickname} · {formatDate(post.createdAt)}
                    {isEdited(post.createdAt, post.updatedAt) && " (수정됨)"}
                </p>
                <p className="mt-6 whitespace-pre-wrap text-base leading-8 text-kta-text">
                    {post.content}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        disabled={isAuthPending || isLikeLoading || Boolean(likeStateError) || isDeleting || isLiking || (Boolean(currentUserId) && !onLikePost)}
                        aria-pressed={post.isLiked}
                        aria-busy={isLiking || isAuthPending || isLikeLoading}
                        title={post.isLiked ? "공감 취소" : "공감"}
                        className={`inline-flex h-10 min-w-24 items-center justify-center gap-1 rounded-full px-4 text-sm font-bold disabled:cursor-wait disabled:opacity-60 ${post.isLiked ? "bg-kta-red text-white" : "bg-red-50 text-kta-red"}`}
                        onClick={() => void handleLike()}
                    >
                        <FiHeart aria-hidden="true" fill={post.isLiked ? "currentColor" : "none"} /> 공감{" "}
                        {post.likeCount}
                    </button>
                    <span className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full bg-kta-subtle px-3 text-sm font-bold text-kta-navy">
                        <FiEye aria-hidden="true" />
                        조회 {post.viewCount}
                    </span>
                </div>
                {likeError && <p role="alert" className="mt-2 text-sm text-kta-red">{likeError}</p>}
                {likeStateError && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <p role="alert" className="text-sm text-kta-red">{likeStateError}</p>
                        <button type="button" onClick={onRetryLikeState} className="min-h-11 text-sm font-semibold text-kta-navy">공감 상태 다시 확인</button>
                    </div>
                )}
                {isDeleting && <p role="status" className="mt-2 text-sm text-kta-muted">삭제 중…</p>}
                {deleteError && <p role="alert" className="mt-2 text-sm text-kta-red">{deleteError}</p>}
            </article>

            <PostComments
                postId={post.id}
                comments={comments}
                currentUserId={currentUserId}
                isAuthPending={isAuthPending}
                onAddComment={onAddComment}
                onUpdateComment={onUpdateComment}
                onDeleteComment={onDeleteComment}
            />
        </>
    );
}
