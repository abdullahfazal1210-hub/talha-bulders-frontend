'use client';
import React from "react";
import Arrow from "@/app/styles/svg/Arrow.jsx";

export default function ServiceCard(props) {
  const { title, icon } = { ...props };
  return (
    <div className="w-full h-full opacity-100 gap-3 rounded-[8px] border border-[#262626] bg-[#1a1a1a] pt-[14px] px-2 pb-[14px] flex flex-col items-center justify-center relative">
      <span className="scale-90">
        {icon}
      </span>
      <p className="font-semibold text-xs md:text-[14px] leading-[150%] tracking-normal text-center text-white">{title}</p>
      <div className="absolute top-1.5 right-1.5 p-1.5 scale-75">
        {" "}
        <Arrow />
      </div>
    </div>
  );
}