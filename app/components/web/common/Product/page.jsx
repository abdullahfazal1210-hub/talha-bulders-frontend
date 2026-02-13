"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

import HouseImage from "@/public/img/house-image.png";

export default function ProductCard(props) {
  const {
    title,
    description,
    _id,
    images
  } = props;

  const words = description?.split(" ") || [];
  const truncatedText = words.slice(0, 10).join(" ");

  // Helper to determine mime type we fallback to jpeg
  const getMimeType = (filename) => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    if (ext === 'svg') return 'image/svg+xml';
    return 'image/jpeg';
  };

  const imageSrc = images && images.length > 0
    ? `data:${getMimeType(images[0].name)};base64,${images[0].data}`
    : HouseImage;

  return (
    <article className="h-full grid p-4 gap-4 md:gap-4 rounded-[12px] border border-[#262626] bg-[#141414] md:p-5">
      {/* Image */}
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-[12px]">
        <Image
          className="object-cover"
          src={imageSrc}
          alt="Property Image"
          fill
        />
      </div>

      <div className="grid gap-4">
        {/* Title & Desc */}
        <header className="grid gap-1">
          <h5 className="text-white font-semibold text-[16px] md:text-[18px]">
            {title}
          </h5>
          <p className="text-[#999999] text-sm">
            {truncatedText} ...Read More
          </p>
        </header>

        {/* Action Button */}
        <div className="w-full">
          <Button
            className="w-full bg-[#703bf7] text-white py-2 flex justify-center rounded-lg hover:bg-[#895ef7]"
          >
            <Link
              href={`/properties/detailed/${_id}`}
              prefetch={true}
              className="w-full h-full flex items-center justify-center"
            >
              View Property Details
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
