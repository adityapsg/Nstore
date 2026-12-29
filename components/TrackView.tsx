"use client";

import { useEffect } from "react";
import { addRecentId } from "@/lib/recentlyViewed";

// Renders nothing: it only records that this product was opened.
export default function TrackView({ id }: { id: string }) {
  useEffect(() => {
    addRecentId(id);
  }, [id]);

  return null;
}
