import Image from "next/image";

/** Huruf D dari logo Dignity, tanpa tulisannya. */
export const DignityMark = ({ className }: { className: string }) => (
  <span className={`block shrink-0 overflow-hidden ${className}`}>
    <Image
      src="/images/logo.png"
      alt=""
      width={784}
      height={227}
      className="h-full w-auto max-w-none"
    />
  </span>
);
