export default function GalleryLoading() {
  return (
    <div className="pt-8 pb-20 min-h-screen bg-slate-50 dark:bg-darkObsidian">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-7xl">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-12">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-2xl aspect-square animate-pulse bg-slate-200/70 dark:bg-slate-800/70" />
          ))}
        </div>
      </div>
    </div>
  );
}
