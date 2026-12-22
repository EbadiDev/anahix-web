export function CatalogError({ retry }: { retry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-surface border bg-card text-center py-8 text-sm"
    >
      دریافت محصولات انجام نشد.
      <button
        type="button"
        onClick={retry}
        className="ms-3 rounded-control bg-primary px-4 py-3 text-primary-foreground"
      >
        تلاش دوباره
      </button>
    </div>
  )
}
