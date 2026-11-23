import { ImageLink } from "./ImageViewer";
/** A stored picture or file: images are shown inline (click opens full size), other files as a link. */
export function DocPreview({ url, mime, name, alt, className = "max-h-56" }: {
  url: string; mime: string | null; name: string; alt: string; className?: string;
}) {
  const image = mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(name);
  return (
    <ImageLink href={url} name={name} mime={mime} className="block w-full overflow-hidden rounded-lg border border-line bg-white">
      {image
        // eslint-disable-next-line @next/next/no-img-element -- signed storage URL
        ? <img src={url} alt={alt} className={`block w-full object-contain ${className}`} />
        : <span className="block p-3 text-sm font-semibold text-accent">Open {name}</span>}
    </ImageLink>
  );
}
