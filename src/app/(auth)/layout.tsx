export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <div className="mb-8 flex items-center gap-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-xl font-bold">
          R
        </div>
        <span className="text-2xl font-semibold tracking-tight">RentEase</span>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
