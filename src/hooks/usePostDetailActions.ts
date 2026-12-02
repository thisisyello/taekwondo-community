import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import type { Post } from "../types/board";
import { useToast } from "./useToast";

type PostDetailActionsOptions = {
    post: Pick<Post, "id" | "author" | "isLiked">;
    currentUserId: string | null;
    isAuthPending: boolean;
    isLikeLoading: boolean;
    likeStateError?: string | null;
    onLikePost?: (id: string, liked: boolean) => Promise<void>;
    onDeletePost?: (id: string) => Promise<void>;
};

export function usePostDetailActions({
    post, currentUserId, isAuthPending, isLikeLoading, likeStateError, onLikePost, onDeletePost,
}: PostDetailActionsOptions) {
    const navigate = useNavigate();
    const showToast = useToast();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [likeError, setLikeError] = useState<string | null>(null);
    const likeLock = useRef(false);
    const deleteLock = useRef(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const isActive = useRef(true);
    useEffect(() => {
        isActive.current = true;
        return () => { isActive.current = false; };
    }, []);
    const canManagePost = currentUserId !== null && currentUserId === post.author.id;

    const handleStartEdit = () => {
        setIsMenuOpen(false);
    };

    const handleLike = async () => {
        if (likeLock.current || isAuthPending || isLikeLoading || likeStateError) return;
        if (!currentUserId) {
            showToast("로그인이 필요한 서비스입니다.");
            navigate("/login", { state: { from: `/posts/${post.id}` } });
            return;
        }
        if (!onLikePost) return;
        likeLock.current = true;
        setIsLiking(true);
        setLikeError(null);
        try {
            await onLikePost(post.id, !post.isLiked);
        } catch (error) {
            if (isActive.current) setLikeError(error instanceof Error ? error.message : "공감을 저장하지 못했습니다. 다시 시도해주세요.");
        } finally {
            likeLock.current = false;
            if (isActive.current) setIsLiking(false);
        }
    };

    const handleDelete = async () => {
        if (!onDeletePost || !canManagePost || deleteLock.current) return;
        setIsMenuOpen(false);

        const confirmed = window.confirm("게시글을 삭제하시겠습니까? 댓글과 공감도 함께 삭제됩니다.");

        if (!confirmed) return;

        deleteLock.current = true;
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await onDeletePost(post.id);
            if (!isActive.current) return;
            showToast("게시글이 삭제되었습니다.");
            navigate("/", { replace: true });
        } catch (error) {
            if (isActive.current) setDeleteError(error instanceof Error ? error.message : "게시글을 삭제하지 못했습니다. 다시 시도해주세요.");
        } finally {
            deleteLock.current = false;
            if (isActive.current) setIsDeleting(false);
        }
    };

    return {
        canManagePost, isMenuOpen, isLiking, likeError, isDeleting, deleteError,
        toggleMenu: () => setIsMenuOpen((previous) => !previous),
        handleStartEdit, handleLike, handleDelete,
    };
}
