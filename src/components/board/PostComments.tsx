import { FiLogIn } from "react-icons/fi";
import { Link } from "react-router";
import type { Comment, CommentFormData } from "../../types/board";
import CommentForm from "./CommentForm";
import CommentList from "./CommentList";

type PostCommentsProps = {
    postId: string;
    comments: Comment[];
    currentUserId: string | null;
    isAuthPending: boolean;
    onAddComment?: (postId: string, comment: CommentFormData, parentId?: string | null) => Promise<void>;
    onUpdateComment?: (id: string, content: string) => Promise<void>;
    onDeleteComment?: (id: string) => Promise<void>;
};

export default function PostComments({
    postId, comments, currentUserId, isAuthPending, onAddComment, onUpdateComment, onDeleteComment,
}: PostCommentsProps) {
    return (
        <section className="rounded-kta-lg border border-kta-border bg-kta-surface p-5 shadow-kta-sm">
            <h2 className="text-lg font-black text-kta-navy">
                댓글 {comments.length}
            </h2>
            <div className="mt-4">
                {isAuthPending ? (
                    <button type="button" disabled aria-busy="true" className="flex min-h-12 w-full items-center justify-center rounded-kta-md border border-kta-border bg-kta-subtle px-4 py-3 text-sm font-semibold text-kta-muted">댓글 작성</button>
                ) : currentUserId && onAddComment ? (
                    <CommentForm
                        onAddComment={(comment) =>
                            onAddComment(postId, comment)
                        }
                    />
                ) : !currentUserId ? (
                    <Link
                        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-kta-md border border-kta-border bg-kta-subtle px-4 py-3 text-sm font-semibold text-kta-navy transition-colors hover:border-kta-navy hover:bg-kta-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kta-navy"
                        to="/login"
                        state={{ from: `/posts/${postId}` }}
                    >
                        <FiLogIn aria-hidden="true" className="shrink-0 text-lg" />
                        <span>로그인하고 댓글 작성하기</span>
                    </Link>
                ) : null}
            </div>
            <div className="mt-5 border-t border-kta-border pt-5">
                <CommentList
                    comments={comments}
                    currentUserId={currentUserId}
                    isAuthPending={isAuthPending}
                    onUpdateComment={onUpdateComment}
                    onDeleteComment={onDeleteComment}
                    onAddReply={onAddComment ? (parentId, form) => onAddComment(postId, form, parentId) : undefined}
                />
            </div>
        </section>
    );
}
