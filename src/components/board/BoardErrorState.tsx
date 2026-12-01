export default function BoardErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section className="flex flex-col items-center gap-4 py-10">
      <p role="alert" className="text-sm text-kta-red">
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded-kta-md bg-kta-navy px-4 text-sm font-bold text-white"
      >
        다시 시도
      </button>
    </section>
  );
}
