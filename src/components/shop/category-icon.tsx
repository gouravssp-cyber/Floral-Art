import Image from "next/image";
import Link from "next/link";

type Props = { label: string; href: string; image?: string; badge?: string };

export function CategoryIcon({ label, href, image, badge }: Props) {
  return (
    <Link href={href} className="group block w-18 shrink-0 text-center">
      <span className="relative mx-auto block size-16 overflow-hidden rounded-full bg-secondary ring-primary ring-offset-2 transition group-hover:ring-2">
        {image && <Image src={image} alt="" fill sizes="64px" className="object-cover" />}
        {badge && (
          <span className="absolute -right-1 -top-1 rounded-full bg-gold px-1.5 text-[10px] font-semibold text-ink">{badge}</span>
        )}
      </span>
      <span className="mt-2 block text-xs leading-tight">{label}</span>
    </Link>
  );
}
