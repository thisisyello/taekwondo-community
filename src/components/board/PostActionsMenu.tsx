import { FiMoreVertical } from "react-icons/fi";
import { Link } from "react-router";

type PostActionsMenuProps = {
    postId: string;
    isMenuOpen: boolean;
    isDeleting: boolean;
    onToggle: () => void;
    onEdit: () => void;
    onDelete?: () => Promise<void>;
};

export default function PostActionsMenu({
    postId, isMenuOpen, isDeleting, onToggle, onEdit, onDelete,
}: PostActionsMenuProps) {
    return (
        <div className="relative shrink-0">
            <button
                type="button"
                aria-label="게시글 관리"
                aria-expanded={isMenuOpen}
                aria-busy={isDeleting}
                disabled={isDeleting}
                title="게시글 관리"
                className="flex h-10 w-10 items-center justify-center rounded-full text-kta-muted hover:bg-kta-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kta-navy"
                onClick={onToggle}
            >
                <FiMoreVertical aria-hidden="true" className="text-xl" />
            </button>
            {isMenuOpen && (
                <div className="absolute right-0 top-11 z-10 flex min-w-28 flex-col overflow-hidden rounded-kta-md border border-kta-border bg-kta-surface shadow-kta-md">
                    <Link
                        className="px-4 py-3 text-sm font-semibold text-kta-text hover:bg-kta-subtle"
                        to={`/posts/${postId}/edit`}
                        onClick={onEdit}
                    >
                        수정
                    </Link>
                    {onDelete && (
                        <button
                            type="button"
                            className="px-4 py-3 text-left text-sm font-semibold text-kta-red hover:bg-red-50"
                            onClick={() => void onDelete()}
                        >
                            삭제
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
