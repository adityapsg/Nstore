import QuickViewModal from "@/components/QuickViewModal";

// The dialog lives in the layout, so it stays open while loading.tsx swaps to page.tsx.
export default function QuickViewLayout({ children }: { children: React.ReactNode }) {
  return <QuickViewModal>{children}</QuickViewModal>;
}
