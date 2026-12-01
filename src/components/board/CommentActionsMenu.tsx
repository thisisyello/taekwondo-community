import { FiMoreVertical } from "react-icons/fi";

type CommentActionsMenuProps = {
    isOpen: boolean;
    disabled: boolean;
    onToggle: () => void;
    onEdit?: () => void;
    onDelete?: () => Promise<void>;
};

export default function CommentActionsMenu({ isOpen, disabled, onToggle, onEdit, onDelete }: CommentActionsMenuProps) {
    return (
        <div className="relative shrink-0">
            <button
                type="button" aria-label="댓글 관리" title="댓글 관리" aria-expanded={isOpen}
                disabled={disabled}
                className="flex h-8 w-8 items-center justify-center rounded-full text-kta-muted hover:bg-kta-subtle disabled:opacity-60"
                onClick={onToggle}
            >
                <FiMoreVertical aria-hidden="true" />
            </button>
            {isOpen && (
                <div className="absolute right-0 top-9 z-10 flex min-w-24 flex-col overflow-hidden rounded-kta-md border border-kta-border bg-kta-surface shadow-kta-sm">
                    {onEdit && <button type="button" className="px-3 py-3 text-left text-sm text-kta-text hover:bg-kta-subtle" onClick={onEdit}>수정</button>}
                    {onDelete && <button type="button" className="px-3 py-3 text-left text-sm text-kta-red hover:bg-red-50" onClick={() => void onDelete()}>삭제</button>}
                </div>
            )}
        </div>
    );
}
