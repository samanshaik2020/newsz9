export default function LoadingArticle() {
  return (
    <div className="site-frame py-6" role="status" aria-busy="true">
      <p className="text-sm font-semibold text-zinc-600">Opening article…</p>
      <div className="mt-4 grid items-center gap-6 motion-safe:animate-pulse md:grid-cols-2" aria-hidden="true">
        <div className="aspect-[4/3] rounded-xl bg-zinc-100" />
        <div className="grid gap-4">
          <div className="h-4 w-24 rounded bg-zinc-100" />
          <div className="h-8 w-full rounded bg-zinc-100" />
          <div className="h-8 w-3/4 rounded bg-zinc-100" />
          <div className="h-4 w-1/2 rounded bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}
