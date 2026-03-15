
import Image from 'next/image';
import { cn } from '@/lib/utils';

type Brand = 'Samsung' | 'Infinix' | 'Xiaomi' | 'Oppo' | 'Vivo' | 'Tecno';

type BrandLogoProps = {
  brand: Brand;
  className?: string;
};

// Using direct SVG URLs for better quality and control
const brandLogos: Record<Brand, string> = {
  Samsung: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/2560px-Samsung_Logo.svg.png',
  Infinix: 'https://crystalpng.com/wp-content/uploads/2025/05/infinix-logo.png',
  Xiaomi: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Xiaomi_logo_%282021-%29.svg/1200px-Xiaomi_logo_%282021-%29.svg.png',
  Oppo: 'https://static.vecteezy.com/system/resources/previews/054/650/848/non_2x/oppo-logo-rounded-oppo-logo-free-png.png',
  Vivo: 'https://crystalpng.com/wp-content/uploads/2025/05/vivo-logo.png',
  Tecno: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVVtWiLfa0_b6CoocQEzBCyVrMFw5RckglU4PQajcu5-RC8mfGmGJUmwBzmTEfCAHk8AE&usqp=CAU',
};

export function BrandLogo({ brand, className }: BrandLogoProps) {
  const logoUrl = brandLogos[brand];

  if (!logoUrl) {
    return <span className={className}>{brand}</span>;
  }

  return (
    <Image
      src={logoUrl}
      alt={`${brand} Logo`}
      width={100}
      height={50}
      className={cn('w-auto h-full object-contain', className)}
      unoptimized
    />
  );
}
