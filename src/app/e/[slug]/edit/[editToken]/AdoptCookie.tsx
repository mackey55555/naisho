"use client";

import { useEffect, useRef, startTransition } from "react";
import { adoptEditToken } from "@/app/actions/respond";

/** 編集用URLを開いた時点で、このブラウザの Cookie を付け直す（Cookie はサーバー側でしか書けないため） */
export function AdoptCookie({ slug, editToken }: { slug: string; editToken: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    startTransition(async () => {
      await adoptEditToken(slug, editToken);
    });
  }, [slug, editToken]);
  return null;
}
