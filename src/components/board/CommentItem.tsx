import { FiCornerDownRight, FiMessageCircle } from "react-icons/fi";
import type { Comment, CommentFormData } from "../../types/board";
import { formatDate, isEdited } from "../../utils/date";
import { useCommentItem } from "../../hooks/useCommentItem";
import CommentActionsMenu from "./CommentActionsMenu";
import CommentEditForm from "./CommentEditForm";
import CommentForm from "./CommentForm";

type CommentItemProps = {
    comment: Comment;
    currentUserId: string | null;
    isAuthPending?: boolean;
    depth: number;
    parentAuthor: string | null;
    onUpdateComment?: (id: string, content: string) => Promise<void>;
    onDeleteComment?: (id: string) => Promise<void>;
    onAddReply?: (parentId: string, form: CommentFormData) => Promise<void>;
};

export default function CommentItem({
    comment, currentUserId, isAuthPending = false, depth, parentAuthor, onUpdateComment, onDeleteComment, onAddReply,
}: CommentItemProps) {
    const {
        canManage, isMenuOpen, isEditing, isReplying, content, contentError, pending, submitError,
        toggleMenu, closeReply, startEditing, cancelEditing, changeContent,
        handleSubmitEdit, handleDelete, handleReply,
    } = useCommentItem({ comment, currentUserId, isAuthPending, onUpdateComment, onDeleteComment });

    return (
        <li data-comment-id={comment.id} data-comment-depth={depth} className={`min-w-0 py-4 ${depth > 0 ? "ml-3 border-l-2 border-kta-border pl-4" : ""}`}>
            <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 break-words text-xs text-kta-muted [overflow-wrap:anywhere]">
                    <span className="font-extrabold text-kta-text">{comment.author.nickname}</span>
                    {" · "}{formatDate(comment.createdAt)}
                    {isEdited(comment.createdAt, comment.updatedAt) && " (수정됨)"}
                </p>
                {canManage && (onUpdateComment || onDeleteComment) && (
                    <CommentActionsMenu
                        isOpen={isMenuOpen}
                        disabled={pending !== null}
                        onToggle={toggleMenu}
                        onEdit={onUpdateComment ? startEditing : undefined}
                        onDelete={onDeleteComment ? handleDelete : undefined}
                    />
                )}
            </div>
            {depth > 0 && parentAuthor && (
                <p className="mt-1 flex min-w-0 items-start gap-1 text-xs font-semibold text-kta-navy">
                    <FiCornerDownRight aria-hidden="true" className="mt-0.5 shrink-0" />
                    <span className="break-words [overflow-wrap:anywhere]">@{parentAuthor}</span>
                </p>
            )}
            {isEditing ? (
                <CommentEditForm
                    content={content}
                    contentError={contentError}
                    disabled={pending !== null}
                    isSaving={pending === "update"}
                    onContentChange={changeContent}
                    onSubmit={handleSubmitEdit}
                    onCancel={cancelEditing}
                />
            ) : (
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-kta-text [overflow-wrap:anywhere]">{comment.content}</p>
            )}
            {pending === "delete" && <p role="status" className="mt-2 text-sm text-kta-muted">삭제 중…</p>}
            {submitError && <p role="alert" className="mt-2 text-sm text-kta-red">{submitError}</p>}
            {!isEditing && onAddReply && (
                <button type="button" disabled={isAuthPending || pending !== null} aria-expanded={isReplying}
                    onClick={handleReply} className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-kta-muted disabled:opacity-60">
                    <FiMessageCircle aria-hidden="true" />답글
                </button>
            )}
            {isReplying && onAddReply && (
                <div className="mt-2">
                    <p className="mb-2 break-words text-xs text-kta-muted [overflow-wrap:anywhere]">{comment.author.nickname}님에게 답글</p>
                    <CommentForm isReply onAddComment={(form) => onAddReply(comment.id, form)}
                        onCancel={closeReply} onSuccess={closeReply} />
                </div>
            )}
        </li>
    );
}
