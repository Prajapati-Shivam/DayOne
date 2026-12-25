import { Compass } from "lucide-react";
import Link from "next/link";

export function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label="DayOne home">
      <span className="brand-mark" aria-hidden="true">
        <Compass size={20} strokeWidth={2.1} />
      </span>
      <span>
        dayone<span className="wordmark-period">.</span>
      </span>
    </Link>
  );
}
