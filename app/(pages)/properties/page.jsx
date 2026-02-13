'use client';
import React from 'react'
import dynamic from 'next/dynamic';

// components
import HeroSection from '@/app/components/web/common/HeroSection/page.jsx'
const Slider = dynamic(() => import('@/app/components/web/common/Slider/page.jsx'), {
  ssr: false,
  loading: () => <div className="w-full h-80 bg-gray-900 animate-pulse rounded-xl" />
});

// icons
import StarIcon from '@/app/styles/svg/StarsIcon.jsx';

// Data
import { staticPropertyData } from '@/app/data/properties.js';

export default function Properties() {

  // Static Data Removed (imported)


  const content = [
    {
      title: "Find Your Dream Property",
      desc: "Welcome to Estatein, where your dream property awaits in every corner of our beautiful world. Explore our curated selection of properties, each offering a unique story and a chance to redefine your life. With categories to suit every dreamer, your journey"
    }
  ];

  const secContent = [
    {
      title: "Discover a World of Possibilities",
      desc: "Our portfolio of properties is as diverse as your dreams. Explore the following categories to find the perfect property that resonates with your vision of home.",
      type: "property",
      data: staticPropertyData
    }
  ];

  return (
    <main id='page-3'>
      <section className="bg-[#141414] bg-[linear-gradient(95.93deg,#262626_-26.82%,rgba(38,38,38,0)_40.46%)] border-b border-b-[#262626] px-4 pt-6 pb-25 md:pr-40 md:pl-16 md:pt-24 md:pb-36 relative">
        <HeroSection title={content[0].title} desc={content[0].desc} />
      </section>

      {secContent.map((section, idx) => (
        <section key={idx} className={`w-full grid bg-[rgb(20,20,20)] gap-6 px-4 md:px-16 ${idx === 0 ? "pt-10 pb-10 md:pt-20" : "py-6 md:py-10"
          }`}>
          <div className='w-full grid'>

            {/* Header */}
            <StarIcon />
            <div className="w-full  flex items-center justify-between">
              <aside className="grid gap-1 max-w-5xl">
                <h1 className="font-semibold text-[28px] md:text-[38px] leading-[150%] tracking-normal text-white">
                  {section.title}
                </h1>
                <p className="text-[#999999] font-medium text-[14px] md:text-base leading-[150%] tracking-normal">
                  {section.desc}
                </p>
              </aside>
            </div>
          </div>

          {/* Slider */}
          <div className="w-full">
            <div className="grid grid-cols-3">
              <Slider type={section.type} data={section.data} />
            </div>
          </div>
        </section>
      ))}

    </main>
  )
}
