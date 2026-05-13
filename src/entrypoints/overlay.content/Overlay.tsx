import { useEffect, useState } from "react";

export function Overlay() {
  const [hidden, setHidden] = useState(false);
  const [url, setUrl] = useState(location.href);

  useEffect(() => {
    const update = () => setUrl(location.href);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);

  if (hidden) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[2147483647] w-72 rounded-lg border border-slate-200 bg-white p-4 shadow-lg text-slate-900">
      <h2 className="text-sm font-semibold mb-2">Extension Overlay</h2>
      <p className="text-xs text-slate-600 break-all mb-3">{url}</p>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        Hide
      </button>
    </div>
  );
}
