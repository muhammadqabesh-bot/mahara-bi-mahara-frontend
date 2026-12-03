import { useState } from "react";

export default function TeacherAvatar({
  src,
  name = "",
  className = "",
}) {
  const [failedSource, setFailedSource] = useState(null);

  if (!src || failedSource === src) {
    return (
      <span
        role="img"
        aria-label={name || "مدرّس"}
        className={`grid shrink-0 place-items-center rounded-full bg-primary-100 font-bold text-primary-700 ${className}`}
      >
        {name.trim().charAt(0) || "؟"}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailedSource(src)}
      className={className}
    />
  );
}
