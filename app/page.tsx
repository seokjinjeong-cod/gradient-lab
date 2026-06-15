import PaletteApp from "@/components/PaletteApp";
import { ToastProvider } from "@/components/Toast";

export default function Home() {
  return (
    <ToastProvider>
      <PaletteApp />
    </ToastProvider>
  );
}
