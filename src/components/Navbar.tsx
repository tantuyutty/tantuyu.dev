import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Navbar() {
  return (
    <header className="ring-b ring-ring sticky top-0 z-10 flex h-16 w-full items-center justify-between p-2 ring-1">
      <nav className="mx-auto flex h-full w-full max-w-3xl items-center justify-between">
        <Link href="/" className="text-lg font-bold">
          tantuyu
        </Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
