import Image from "next/image";
import { SparklesText } from "./magicui/sparkles-text";
import Link from "next/link";

export default function Header() {
  return (
    <header className="flex items-center justify-between text-white container mx-auto py-4">
      <Link href="/">
        <SparklesText className="text-2xl font-normal mb-2 uppercase">
          <Image
            src="/logo-b.svg"
            alt="Woolf"
            width={256}
            height={256}
            className="w-auto h-4"
          />
          Resume Analyzer
        </SparklesText>
      </Link>
    </header>
  );
}
