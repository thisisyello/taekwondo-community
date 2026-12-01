import { useId } from "react";

type CommentEditFormProps = {
    content: string;
    contentError?: string;
    disabled: boolean;
    isSaving: boolean;
    onContentChange: (value: string) => void;
    onSubmit: (event: React.SubmitEvent<HTMLFormElement>) => Promise<void>;
    onCancel: () => void;
};

export default function CommentEditForm({ content, contentError, disabled, isSaving, onContentChange, onSubmit, onCancel }: CommentEditFormProps) {
    const errorId = useId();

    return (
        <form className="mt-3 flex flex-col gap-2" onSubmit={onSubmit} noValidate>
            <textarea
                aria-label="댓글 수정" aria-invalid={Boolean(contentError)}
                aria-describedby={contentError ? errorId : undefined}
                disabled={disabled} value={content}
                onChange={(event) => onContentChange(event.target.value)}
                className={`min-h-24 w-full rounded-kta-md border px-3 py-2 text-sm outline-none ${contentError ? "border-kta-red" : "border-kta-border focus:border-kta-navy"}`}
            />
            {contentError && <p id={errorId} role="alert" className="text-xs font-semibold text-kta-red">{contentError}</p>}
            <div className="flex gap-2">
                <button type="submit" disabled={disabled} className="min-h-11 rounded-kta-md bg-kta-navy px-3 text-sm font-bold text-white disabled:opacity-60">
                    {isSaving ? "저장 중…" : "수정 완료"}
                </button>
                <button type="button" disabled={disabled} onClick={onCancel} className="min-h-11 rounded-kta-md bg-kta-subtle px-3 text-sm font-semibold text-kta-muted">취소</button>
            </div>
        </form>
    );
}
