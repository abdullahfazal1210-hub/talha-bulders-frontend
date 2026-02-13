"use client";
import React, { useState, useEffect } from 'react'
import Link from "next/link";
import Image from "next/image";

import dynamic from 'next/dynamic';

// components
import ServiceCard from "@/app/components/web/common/ServiceCard/page.jsx";

// shadcn comps
import { Button } from "@/components/ui/button";

// icons
import HomeIcon from '@/app/styles/svg/HomeIcon.jsx';
import CaptureIcon from '@/app/styles/svg/CaptureIcon.jsx';
import PropertyIcon from '@/app/styles/svg/PropertyIcon.jsx';
import SunriseIcon from '@/app/styles/svg/SunriseIcon.jsx';
import StarIcon from '@/app/styles/svg/StarsIcon.jsx';

// import image
import HomeBanner from '@/public/img/home-banner.png';
import BannerTag from '@/app/styles/svg/BannerTag.jsx';

// Lazy load Slider for performance
const Slider = dynamic(() => import('@/app/components/web/common/Slider/page'), {
  ssr: false,
  loading: () => <div className="w-full h-64 bg-gray-900 animate-pulse rounded-xl" />
});

// fetch data
import getProperty from '@/app/action/getProperty.js';
import getBlog from '@/app/action/getBlogs.js';
import getReview from '@/app/action/getReview.js';

export default function Home() {

  const [customer, setCustomer] = useState(0);
  const [propertyData, setPropertyData] = useState([]);
  const [blogData, setBlogData] = useState([]);
  const [reviewData, setReviewData] = useState([]);


  const content = [
    {
      title: "Featured Properties",
      desc: "Explore our handpicked selection of featured properties. Each listing offers a glimpse into exceptional homes and investments available through Estatein. Click 'View Details' for more information.",
      button: "View All Properties",
      type: "property",
      data: propertyData
    },
    {
      title: "What Our Clients Say",
      desc: "Read the success stories and heartfelt testimonials from our valued clients. Discover why they chose Estatein for their real estate needs.",
      button: "View All Testimonials",
      type: "review",
      data: reviewData
    },
    {
      title: "Frequently Asked Questions",
      desc: "Find answers to common questions about Estatein’s services, property listings, and the real estate process. We're here to provide clarity and assist you every step of the way.",
      button: "View All FAQ's",
      type: "blog",
      data: blogData
    },
  ];

  const stats = [
    {
      key: "customer", // give it a key
      value: 200, // target value
      label: "Happy Customers",
    },
    {
      key: "properties",
      value: "10k",
      label: "Properties For Clients",
    },
    {
      key: "experience",
      value: 16,
      label: "Years of Experience",
    },
  ];


  const services = [
    {
      title: "Find Your Dream Home",
      icon: <HomeIcon />,
    },
    {
      title: "Unlock Property Value",
      icon: <CaptureIcon />,
    },
    {
      title: "Effortless Property Management",
      icon: <PropertyIcon />,
    },
    {
      title: "Smart Investments, Decisions Making",
      icon: <SunriseIcon />,
    },
  ];

  useEffect(() => {
    if (customer < 200) {
      const timer = setTimeout(() => setCustomer(customer + 1), 20);
      return () => clearTimeout(timer);
    }
  }, [customer]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all data in parallel
        const [resProperty, resReview, resBlog] = await Promise.all([
          getProperty(),
          getReview(),
          getBlog()
        ]);

        setPropertyData(resProperty.data || resProperty);
        setReviewData(resReview.data || resReview);
        setBlogData(resBlog.data || resBlog);

      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <main id='page-1' className='bg-[#141414] grid'>
        <section className='relative  '>
          {/* Banner Tag */}
          <div className='w-28 h-28 md:w-32 md:h-32 absolute top-[25%] md:top-18 left-[7%] md:left-1/2 z-10 -translate-x-[4%]'>
            <BannerTag />
          </div>

          {/* Hero Section */}
          <div className="w-full flex px-4 py-8 flex-col-reverse md:grid md:grid-cols-2 bg-[rgb(20,20,20)] md:pl-10 md:pr-0 md:py-0 gap-10">
            {/* Banner Content Section */}
            <div className="flex flex-col justify-center gap-6">
              <div className="grid gap-3 md:gap-4">
                <h1 className="font-semibold text-[22px] md:text-[32px] leading-[130%] tracking-tight text-white">
                  Discover Your Dream Property with Talha Builders
                </h1>
                <p className="font-medium text-[14px] md:text-[15px] leading-[150%] tracking-normal text-[#999999]">
                  Your journey to finding the perfect property begins here.
                  Explore our listings to find the home that matches your
                  dreams.
                </p>
              </div>

              {/* Buttons */}
              <div className="grid md:flex items-center gap-3">
                <Button asChild>
                  <Link
                    href="/about"
                    className="border border-[rgba(38,38,38,1)] text-white px-4 py-3 md:py-2.5 font-medium text-[13px] leading-[150%] tracking-normal duration-300 hover:bg-[#703bf7] transition-all hover:border-[#703bf7]"
                  >
                    Learn More
                  </Link>
                </Button>
                <Button asChild>
                  <Link
                    href="/properties"
                    className="font-medium text-[13px] leading-[150%] tracking-normal bg-[#703bf7] border border-[#703bf7] text-white px-4 py-3 md:py-2.5 transition-colors duration-300 hover:bg-[#141414] hover:border-[rgba(38,38,38,1)]"
                  >
                    Browse Projects
                  </Link>
                </Button>
              </div>

              {/* Features */}
              <div className='grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-5 text-white'>
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="grid gap-0.5 px-3 py-2.5 bg-[rgba(26,26,26,1)] border border-[rgba(38,38,38,1)] rounded-lg"
                  >
                    <h6 className="font-bold text-center md:text-start text-[24px] leading-[150%] tracking-normal">
                      {stat.key === "customer" ? customer : stat.value}+
                    </h6>
                    <p className="text-[#999999] text-center md:text-start font-medium text-sm leading-[150%] tracking-normal">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Banner Image */}
            <div>
              <div className="rounded-lg md:rounded-none w-full hero-image p-[1px]">
                <Image src={HomeBanner} alt="Banner" />
              </div>
            </div>
          </div>
        </section>

        <section className="w-full grid grid-cols-2 md:grid-cols-4 gap-2.5 p-2.5 bg-[#141414] border border-[#262626] shadow-[0_0_0_6px_rgba(25,25,25,1)]">
          {/* Service Section */}
          {services.map((item, idx) => {
            return (
              <div className="w-full h-full" key={idx}>
                <ServiceCard title={item.title} icon={item.icon} />
              </div>
            );
          })}
        </section>

        {content.map((section, idx) => (
          <section key={idx} className="w-full grid bg-[rgb(20,20,20)] gap-6 px-4 py-6 md:px-16 md:py-8">
            <div className='w-full grid'>
              <StarIcon />
              <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4">
                <aside className="w-full grid gap-1 md:max-w-5xl">
                  <h1 className="font-semibold text-[20px] md:text-[28px] leading-[150%] tracking-normal text-white">
                    {section.title}
                  </h1>
                  <p className="text-[#999999] font-medium text-[14px] md:text-[15px] leading-[150%] tracking-normal">
                    {section.desc}
                  </p>
                </aside>

                <aside className="w-full md:w-auto flex items-center gap-3">
                  <Button asChild>
                    <Link
                      href="/about"
                      className="w-full md:w-auto border border-[rgba(38,38,38,1)] text-white px-5 py-3.5 font-medium text-sm leading-[150%] tracking-normal duration-300 transition-all hover:bg-[#3d3d3d]"
                    >
                      {section.button}
                    </Link>
                  </Button>
                </aside>
              </div>
            </div>

            {/* Slider */}
            <div className="w-full grid grid-cols-3">
              <Slider type={section.type} data={section.data} />
            </div>
          </section>
        ))}



      </main>
    </>
  )
}
