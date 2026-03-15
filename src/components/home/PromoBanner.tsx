
import Image from "next/image"
import Link from "next/link"

type PromoBannerProps = {
  href: string;
  imageUrl: string;
  alt: string;
  dataAiHint: string;
}

export function PromoBanner({ href, imageUrl, alt, dataAiHint }: PromoBannerProps) {
  return (
    <section className="my-12">
      <Link href={href} className="block rounded-lg overflow-hidden group">
        <Image
          src={imageUrl}
          alt={alt}
          data-ai-hint={dataAiHint}
          width={1200}
          height={400}
          className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
    </section>
  )
}
