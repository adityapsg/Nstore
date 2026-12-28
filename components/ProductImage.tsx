
import Image from "next/image";
import type { Product } from "@/lib/types";

const PRODUCT_PHOTOS: Record<string, string> = {
  "aura-watch-x": "aura-watch-x.png",
  "pulse-edge": "pulse-edge.png",
  "lumen-12-pro": "lumen-12-pro.png",
  "lumen-12": "lumen-12.png",
  "buds-pro-2": "buds-pro-2.png.webp",
  "buds-pro": "buds-pro.png",
  "buds-a": "buds-a.png",
  "wired-earphones": "wired-earphones.png",
  "studio-headphones": "studio-headphones.png",
  "sport-watch-s": "sport-watch-s.png",
  "pocket-speaker": "pocket-speaker.png",
  "lumen-lite": "lumen-lite.png",
};

export default function ProductImage({
  p,
  sizes,
  priority,
}: {
  p: Pick<Product, "id" | "name" | "kind" | "color">;
  sizes: string;
  priority?: boolean;
}) {
  const photo = PRODUCT_PHOTOS[p.id];

  // Never display the old SVG product illustrations.
  if (!photo) {
    return (
      <span
        className="pimg"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "11px",
          color: "#999",
        }}
      >
        Image unavailable
      </span>
    );
  }

  return (
    <span className="pimg">
      <Image
        src={`/products/${photo}`}
        alt={p.name}
        fill
        sizes={sizes}
        priority={priority}
        style={{ objectFit: "contain" }}
      />
    </span>
  );
}
