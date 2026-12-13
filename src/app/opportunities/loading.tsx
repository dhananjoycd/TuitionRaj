export default function OpportunitiesLoading() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-8 w-64 animate-pulse rounded-xl bg-slate-200" />
        <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      </div>
    </div>
  );
}
