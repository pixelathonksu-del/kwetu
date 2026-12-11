"use client";

import Image from "next/image";
import { culturalArtifacts } from "@/app/cultural-artifacts";

export function CulturalArtifactGallery({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <section
      aria-labelledby={compact ? "artifact-gallery-title-system" : "artifact-gallery-title"}
      className={
        compact
          ? "mt-12 border-t border-line pt-10"
          : "mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24"
      }
    >
      <div className="mb-8 max-w-2xl">
        <p className="mb-3 text-[12px] font-bold tracking-[.16em] text-[#8a6330]">
          CULTURAL OBJECTS & CRAFT
        </p>
        <h2
          id={compact ? "artifact-gallery-title-system" : "artifact-gallery-title"}
          className="font-serif text-3xl leading-tight tracking-[-.04em] text-ink sm:text-4xl"
        >
          Objects carry stories.
        </h2>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          Explore regional soapstone craft and use it as a starting point for
          recording the objects, skills and memories that matter in your own
          family.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {culturalArtifacts.map((artifact) => (
          <article
            key={artifact.title}
            className="overflow-hidden rounded-[22px] border border-line bg-panel shadow-[0_8px_24px_#2538220a]"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-soft">
              <Image
                src={artifact.image}
                alt={artifact.alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover transition duration-500 hover:scale-[1.03]"
              />
            </div>
            <div className="p-5">
              <h3 className="font-serif text-[21px] leading-tight text-ink">
                {artifact.title}
              </h3>
              <p className="mt-2 min-h-[72px] text-[14px] leading-6 text-muted">
                {artifact.description}
              </p>
              <p className="mt-4 border-t border-line pt-3 text-[11px] leading-5 text-muted">
                Photo: {artifact.creator} ·{" "}
                <a
                  href={artifact.licenseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2"
                >
                  {artifact.license}
                </a>
              </p>
              <a
                href={artifact.source}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex min-h-9 items-center gap-1 text-[12px] font-semibold text-leaf underline decoration-[#9aaa91] underline-offset-4 hover:text-[#203b27]"
              >
                Image source & license
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-5 text-[12px] leading-5 text-muted">
        These are regional reference images from Wikimedia Commons, not
        photographs of the sample family&apos;s own belongings. Use the family
        archive to add your own objects and their stories.
      </p>
    </section>
  );
}
