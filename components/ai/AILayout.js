import AISidebar from "./AISidebar";

export default function AILayout({ children }) {
  return (
    <div className="flex flex-col md:flex-row">
      <AISidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
