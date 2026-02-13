"use client";
import React from 'react'
import Link from "next/link";
import Image from 'next/image.js';

// shadcn comps
import { Button } from "@/components/ui/button"

// logo
import Logo from '@/public/img/logo.png';

// icons
import Send from '../../../../styles/svg/Send.jsx';
import Message from '../../../../styles/svg/Message.jsx';

export default function Footer() {

  const footerLinks = [
    {
      title: "Home",
      items: ["Hero Section", "Features", "Properties", "Testimonials", "FAQs"],
    },
    {
      title: "About Us",
      items: ["Our Story", "Our Works", "How It Works", "Our Team", "Our Clients"],
    },
    {
      title: "Properties",
      items: ["Portfolio", "Categories"],
    },
    {
      title: "Contact Us",
      items: ["Contact Form", "Our Offices"],
    },
    {
      title: "Services",
      items: [
        "Valuation Mastery",
        "Strategic Marketing",
        "Negotiation Wizardry",
        "Closing Success",
        "Property Management",
      ],
    },
  ];

  return (
    <footer>
      <section className="w-full py-8 px-4 grid bg-[rgba(20,20,20)] md:px-12 md:py-10 md:flex relative promotion-section gap-4 ">
        <div className='w-full md:w-3/4 text-start grid gap-1.5 z-10'>
          <h2 className='text-[20px] md:text-2xl font-semibold text-white'>Start Your Real Estate Journey Today</h2>
          <p className='text-[13px] md:text-[14px] font-medium text-[#999999]'>Your dream property is just a click away. Explore our available properties or get in touch with our team for personalized assistance.</p>
        </div>
        <div className='w-full md:w-1/4 flex items-center justify-center md:justify-end'>
          <Button asChild >
            <Link
              href="/properties"
              className='w-full md:w-auto bg-[#703bf7] border border-[#703bf7] text-xs text-white px-4 py-2.5 rounded-md font-medium z-30 duration-300 hover:bg-[#895ef7] transition-all'
            >Explore Properties</Link>
          </Button>
        </div>
      </section>
      <section className='w-full grid py-8 px-4 gap-6 bg-[rgba(20,20,20)] lg:px-12 lg:py-10 lg:flex lg:justify-between lg:gap-12 border-t border-[rgba(38,38,38,1)] relative'>
        <div className="flex flex-col gap-3">
          <div className='flex items-center justify-start gap-2.5 font-semibold text-white text-[15px]'>
            <Image className='w-[40px] h-[40px] mix-blend-color' src={Logo} alt='Logo' />
            Talha Builders
          </div>
          <form className="flex items-center justify-evenly gap-2 rounded-lg px-3 py-2.5 bg-[rgba(20,20,20,1)] border border-[rgba(38,38,38,1)]">
            <span>
              <Message />
            </span>
            <input type="email" placeholder="Enter Your Email" className='w-full text-[#999999] outline-0 text-xs' />
            <button type="submit" className="scale-90">
              <Send />
            </button>
          </form>
        </div>
        <div className='hidden w-full gap-3 md:flex md:justify-between'>

          {footerLinks.map((section) => (
            <div key={section.title} className='flex-1'>
              <h3 className='text-[14px] mb-2 text-[#999999]'>{section.title}</h3>
              <ul className='list-none p-0'>
                {section.items.map((item) => (
                  <li key={item} className='text-white no-underline mb-2 block text-sm opacity-80 hover:opacity-100 transition-opacity'>{item}</li>
                ))}
              </ul>
            </div>
          ))}

        </div>
        <div className='w-full gap-3 grid grid-cols-2 md:hidden'>
          <div>
            <h3 className='text-[14px] mb-2 text-[#999999]'>Home</h3>
            <ul className='list-none p-0'>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Hero Section</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Features</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Properties</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Testimonials</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>FAQs</li>
            </ul>
          </div>

          <div>
            <h3 className='text-[14px] mb-2 text-[#999999]'>About Us</h3>
            <ul>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Our Story</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Our Works</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>How It Works</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Our Team</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Our Clients</li>
            </ul>
          </div>

          <div className='grid gap-3'>
            <div>
              <h3 className='text-[14px] mb-2 text-[#999999]'>Properties</h3>
              <ul>
                <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Portfolio</li>
                <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Categories</li>
              </ul>
            </div>
            <div>
              <h3 className='text-[14px] mb-2 text-[#999999]'>Contact Us</h3>
              <ul>
                <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Contact Form</li>
                <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Our Offices</li>
              </ul>
            </div>
          </div>

          <div>
            <h3 className='text-[14px] mb-2 text-[#999999]'>Services</h3>
            <ul>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Valuation Mastery</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Strategic Marketing</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Negotiation Wizardry</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Closing Success</li>
              <li className='text-white no-underline mb-2 block text-[13px] opacity-80'>Property Management</li>
            </ul>
          </div>
        </div>

      </section>
      <section>
        <div className='hidden lg:block w-full bg-[rgba(20,20,20,1)] text-center py-4 border-t border-[rgba(38,38,38,1)] text-[#999999] text-sm relative'>
          <p>© 2024 Estatein. All rights reserved.
            | Privacy Policy | Terms of Service</p>
        </div>
        <div className='w-full bg-[rgba(20,20,20,1)] text-center py-4 border-t border-[rgba(38,38,38,1)] text-[#999999] text-sm relative grid lg:hidden'>
          <p className='text-center'>© 2025 Abdullah Fazal. All rights reserved. </p>
          <p className='text-center'> Privacy Policy | Terms of Service</p>
        </div>
      </section>
    </footer>
  )
}
