export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <main className="px-4 py-12 sm:px-6">{children}</main>;
}
