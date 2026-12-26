import { useEffect, useState, useRef } from "react";
import { LoaderCircle } from "lucide-react";
export default function Loader() {
  return (
    <div className="state" role="status">
      <LoaderCircle className="spin" /> Loading…
    </div>
  );
}

export function Data({ id, load, children, cancel }) {
  const [version, retry] = useState(0);
  const [result, setResult] = useState({});
  const key = JSON.stringify([id, version]);
  const loader = useRef(load);
  useEffect(() => {
    loader.current = load;
  });
  useEffect(() => {
    let active = true;
    loader
      .current()
      .then((data) => {
        if (active) setResult({ key, data });
      })
      .catch((error) => {
        if (active) setResult({ key, error });
      });
    return () => {
      active = false;
    };
  }, [key]);
  if (key !== result.key) return <Loader />;
  if (result.error)
    return (
      <div className="state" role="alert">
        {result.error.message}
        <button onClick={() => retry(version + 1)}>Retry</button>
        {cancel && <button onClick={cancel}>Cancel</button>}
      </div>
    );
  return children(result.data);
}
