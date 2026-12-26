import { cn } from "@/lib/utils";
import { IconShoe } from "@/components/icons";

/**
 * Image slot with a premium empty state. When no image exists yet
 * (for example before the owner uploads one), a styled placeholder is shown.
 */
export function ImageSlot({
  src,
  alt,
  className,
  imgClassName,
  caption,
  priority = false,
  sizes,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  imgClassName?: string;
  caption?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const hasImage = Boolean(src && src.trim());
  return (
    <div className={cn("img-slot", className)}>
      {hasImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src as string}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          sizes={sizes}
          className={imgClassName}
        />
      ) : (
        <div className="img-placeholder" role="img" aria-label={alt}>
          <IconShoe className="h-10 w-10 opacity-40" />
          {caption ? (
            <span className="text-[11px] font-medium tracking-wide opacity-70">{caption}</span>
          ) : null}
        </div>
      )}
    </div>
  );
}
