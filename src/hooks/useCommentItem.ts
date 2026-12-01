import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import type { Comment } from "../types/board";
import { getCommentContentError } from "../utils/boardValidation";
import { useToast } from "./useToast";

type UseCommentItemOptions = {
    comment: Comment;
    currentUserId: string | null;
    isAuthPending: boolean;
    onUpdateComment?: (id: string, content: string) => Promise<void>;
    onDeleteComment?: (id: string) => Promise<void>;
};

export function useCommentItem({ comment, currentUserId, isAuthPending, onUpdateComment, onDeleteComment }: UseCommentItemOptions) {
    const navigate = useNavigate();
    const showToast = useToast();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isReplying, setIsReplying] = useState(false);
    const [content, setContent] = useState(comment.content);
    const [hasSubmittedEdit, setHasSubmittedEdit] = useState(false);
    const [pending, setPending] = useState<"update" | "delete" | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const actionLock = useRef(false);
    const isActive = useRef(true);
    useEffect(() => {
        isActive.current = true;
        return () => { isActive.current = false; };
    }, []);
    const contentError = hasSubmittedEdit ? getCommentContentError(content) : undefined;
    const canManage = currentUserId !== null && currentUserId === comment.author.id;

    const handleSubmitEdit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setHasSubmittedEdit(true);
        if (!canManage || !onUpdateComment || actionLock.current || getCommentContentError(content)) return;
        actionLock.current = true;
        setPending("update");
        setSubmitError(null);
        try {
            await onUpdateComment(comment.id, content);
            if (!isActive.current) return;
            setIsEditing(false);
            setHasSubmittedEdit(false);
            showToast("댓글이 수정되었습니다.");
        } catch (error) {
            if (isActive.current) setSubmitError(error instanceof Error ? error.message : "댓글을 수정하지 못했습니다.");
        } finally {
            actionLock.current = false;
            if (isActive.current) setPending(null);
        }
    };

    const handleDelete = async () => {
        if (!canManage || !onDeleteComment || actionLock.current) return;
        setIsMenuOpen(false);
        if (!window.confirm("댓글을 삭제하시겠습니까? 연결된 모든 답글도 함께 삭제됩니다.")) return;
        actionLock.current = true;
        setPending("delete");
        setIsReplying(false);
        setSubmitError(null);
        try {
            await onDeleteComment(comment.id);
            showToast("댓글과 연결된 답글이 삭제되었습니다.");
        } catch (error) {
            if (isActive.current) setSubmitError(error instanceof Error ? error.message : "댓글을 삭제하지 못했습니다.");
        } finally {
            actionLock.current = false;
            if (isActive.current) setPending(null);
        }
    };

    const handleReply = () => {
        if (isAuthPending) return;
        if (!currentUserId) {
            showToast("로그인이 필요한 서비스입니다.");
            navigate("/login", { state: { from: `/posts/${comment.postId}` } });
            return;
        }
        setIsEditing(false);
        setIsMenuOpen(false);
        setSubmitError(null);
        setIsReplying((value) => !value);
    };

    const startEditing = () => {
        setContent(comment.content);
        setIsEditing(true);
        setIsReplying(false);
        setIsMenuOpen(false);
        setHasSubmittedEdit(false);
        setSubmitError(null);
    };

    const cancelEditing = () => {
        setIsEditing(false);
        setSubmitError(null);
    };

    const changeContent = (value: string) => {
        setContent(value);
        setSubmitError(null);
    };

    return {
        canManage, isMenuOpen, isEditing, isReplying, content, contentError, pending, submitError,
        toggleMenu: () => setIsMenuOpen((value) => !value),
        closeReply: () => setIsReplying(false),
        startEditing, cancelEditing, changeContent, handleSubmitEdit, handleDelete, handleReply,
    };
}
