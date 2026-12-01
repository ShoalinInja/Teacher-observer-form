import Image from "next/image";

const LOGO_URL = "https://images.prismic.io/akanksha/Z8bgwBsAHJWomFkQ_Copyoflogo_ak_blk_trans-1-.png";

export function Logo({ className }: { className?: string }) {
  return <Image src={LOGO_URL} alt="Akanksha Foundation" width={1200} height={636} priority className={className} />;
}
