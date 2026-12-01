"use client";

import { useState } from "react";

export function ProfileAvatar({ name, url }: { name: string; url: string | null }) {
  const [failed, setFailed] = useState(false);

  return (
    <span aria-hidden="true" className="profile-avatar">
      {name.slice(0, 1).toUpperCase()}
      {url && !failed && (
        // Google supplies the image URL at sign-in. Load it directly in the browser.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="profile-photo"
          onError={() => setFailed(true)}
          referrerPolicy="no-referrer"
          src={url}
        />
      )}
    </span>
  );
}
