"use client";
import React, { useState, useEffect } from 'react'
import Link from "next/link";
import axios from 'axios';
import { usePathname } from "next/navigation";
import Image from 'next/image';

// Logo
import Logo from '@/public/img/logo.png';

// icons
import Cancel from '@/app/styles/svg/Cancel.jsx'
import Menu from '@/app/styles/svg/Menu.jsx';
import Close from '@/app/styles/svg/MainMenuClose.jsx';
import Logout from '@/app/styles/svg/Logout.jsx';

// shadcn comps
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut, ChevronDown, LayoutDashboard } from 'lucide-react'; // Assuming lucide-react is available or use existing svgs

// header background image
import headerBg from '@/public/abstract-design.svg'
import { Button } from '@/components/ui/button';

export default function Header() {

  const [isOpen, setIsOpen] = useState(false);
  const [toggle, settoggle] = useState(true);
  const [user, setUser] = useState(null);
  const [userImage, setUserImage] = useState(null);

  useEffect(() => {
    // Check for query parameters after Google Login
    const urlParams = new URLSearchParams(window.location.search);
    const nameParam = urlParams.get("name");
    const imageParam = urlParams.get("image");

    if (nameParam) {
      sessionStorage.setItem("userName", nameParam);
      if (imageParam) sessionStorage.setItem("userImage", imageParam);

      // Clean up URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }

    const fetchUserData = () => {
      const userName = sessionStorage.getItem("userName");
      const userImg = sessionStorage.getItem("userImage");
      if (userName) {
        setUser(userName);
        setUserImage(userImg);
      }
    };

    fetchUserData();

    // Listen for changes in sessionStorage/localStorage from other components (like Dashboard)
    window.addEventListener('storage', fetchUserData);
    return () => window.removeEventListener('storage', fetchUserData);
  }, []);

  const handleLogout = async () => {
    try {
      await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/logout`, {}, {
        withCredentials: true
      });
    } catch (error) {
      console.error("Logout failed:", error);
    }

    // Clear Client State
    sessionStorage.removeItem("userName");
    sessionStorage.removeItem("userImage");
    sessionStorage.removeItem("returnUrl");
    localStorage.removeItem("savedClientNeed");
    localStorage.removeItem("savedPropertyRequest");

    setUser(null);
    setUserImage(null);

    // Force Redirect to Login Page
    window.location.href = "/Login";
  };

  const handleCancelClick = () => {
    settoggle(!toggle)
    // console.log("clicked");
  }

  const pathname = usePathname();
  const activeStyle = {
    backgroundColor: 'rgba(20, 20, 20, 1)',
    border: '1px solid rgba(38, 38, 38, 1)',
  };

  const inactiveStyle = {
    border: '1px solid transparent',
  };

  const links = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/properties", label: "Projects" },
    { href: "/service", label: "Services" },
    { href: "/contact", label: "Contact Us" },
  ];

  const moblinks = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About Us" },
    { href: "/properties", label: "Projects" },
    { href: "/service", label: "Services" },
    { href: "/contact", label: "Contact Us" },
  ];

  return (
    <>
      <header className='w-full z-100'>
        {toggle ? <div
          style={{
            backgroundImage: headerBg ? `url(${headerBg.src})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
          className='w-full flex items-center justify-center py-1.5 px-6 border-b border-[rgba(38,38,38,1)] bg-[rgba(26,26,26,1)] text-white relative'
        >
          <p className='text-center px-4 text-[13px]'>✨Discover Your Dream Property with Talha Builders <span className='underline cursor-pointer'>Learn More</span></p>
          <div className='bg-[rgba(255,255,255,0.1)] rounded-full p-1 cursor-pointer absolute right-4 hover:bg-[rgba(255,255,255,0.2)] transition-colors'>
            <Cancel onClick={handleCancelClick} />
          </div>
        </div> : ""}

        <nav className='w-full relative flex px-4 py-1.5 md:px-6 md:py-2 bg-[rgba(26,26,26,1)] text-white items-center'>
          <div className='w-auto flex items-center justify-start gap-2 font-bold text-xs uppercase tracking-tight'>
            <Image className='w-[30px] h-[30px] mix-blend-color' src={Logo} alt='Logo' />
            Talha Builders
          </div>
          <ul className='hidden w-[62%] md:flex items-center gap-2 justify-center'>
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={true}
                  className="text-[13px] text-white px-2.5 py-1 rounded-md font-medium transition-all"
                  style={pathname === link.href ? activeStyle : inactiveStyle
                  }
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className='hidden w-1/4 md:flex items-center justify-end gap-3'>
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2 outline-none cursor-pointer">
                  {userImage ? (
                    <img src={userImage} alt={user} className="w-8 h-8 rounded-full border-2 border-[#703bf7] object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#703bf7] flex items-center justify-center text-white font-bold text-sm">
                      {user.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className='text-white font-medium text-sm'>{user}</span>
                  <ChevronDown size={14} className="text-[#999999]" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-[#1A1A1A] border border-[#262626] text-white">
                  <DropdownMenuItem className="cursor-pointer hover:bg-[#262626] focus:bg-[#262626]" asChild>
                    <Link href="/userDashboard" prefetch={true} className="flex items-center gap-2 w-full">
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer hover:bg-[#262626] focus:bg-[#262626]" asChild>
                    <Link href="/userDashboard?tab=profile" prefetch={true} className="flex items-center gap-2 w-full">
                      <User size={16} /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer hover:bg-[#262626] focus:bg-[#262626]" asChild>
                    <Link href="/settings" prefetch={true} className="flex items-center gap-2 w-full">
                      <Settings size={16} /> Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-[#262626]" />
                  <DropdownMenuItem className="cursor-pointer hover:bg-[#262626] focus:bg-[#262626] text-red-500 hover:text-red-400 focus:text-red-400" onClick={handleLogout}>
                    <div className="flex items-center gap-2 w-full">
                      <LogOut size={16} /> Logout
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild>
                <Link
                  href="/Login"
                  prefetch={true}
                  className='text-sm text-white px-5 rounded-b-md font-medium bg-[#703bf7] hover:bg-[#895ef7] transition-all border border-[#703bf7]'
                >Sign In</Link>
              </Button>
            )}
          </div>
          <div className='md:hidden flex w-1/4 justify-end'>
            <button onClick={() => setIsOpen(!isOpen)} className='p-2 rounded-md hover:bg-[rgba(38,38,38,1)]'>
              <Menu />
            </button>
          </div>
          <div
            className={`z-50 md:hidden flex flex-col items-end gap-7.5 fixed top-0 right-0 h-screen w-3/4 bg-[rgba(26,26,26,1)] border-l border-[rgba(38,38,38,1)] p-6 transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"
              }`}
          >
            {/* Sidebar content */}
            <button
              className="w-fit text-white p-1 bg-[rgba(38,38,38,1)] rounded-full"
              onClick={() => setIsOpen(false)}
            >
              <Close />
            </button>

            <ul className='w-full flex flex-col items-center justify-center gap-4 text-white'>
              {moblinks.map((link) => (
                <li key={link.href} className="w-full text-md text-white px-5 py-3 rounded-lg font-medium text-center">
                  <Link
                    href={link.href}
                    prefetch={true}
                    className="w-full text-md text-white px-5 py-3 rounded-lg font-medium text-center"
                    style={pathname === link.href ? activeStyle : inactiveStyle
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {user ? (
                <>
                  <li className="w-full text-md text-white text-[16px] px-5 py-3 rounded-lg font-medium text-center">
                    <Link href="/userDashboard" prefetch={true} className="flex items-center justify-center gap-2" onClick={() => setIsOpen(false)}>
                      <LayoutDashboard size={16} /> Dashboard
                    </Link>
                  </li>
                  <li className="w-full text-md text-white text-[16px] px-5 py-3 rounded-lg font-medium text-center">
                    <Link href="/userDashboard?tab=profile" prefetch={true} className="flex items-center justify-center gap-2" onClick={() => setIsOpen(false)}>
                      <User size={16} /> Profile
                    </Link>
                  </li>
                  <li className="w-full text-md text-white text-[16px] px-5 py-3 rounded-lg font-medium text-center">
                    <Link href="/settings" prefetch={true} className="flex items-center justify-center gap-2" onClick={() => setIsOpen(false)}>
                      <Settings size={16} /> Settings
                    </Link>
                  </li>
                  <li className="w-full flex flex-col items-center gap-2 border-t border-[rgba(38,38,38,1)] pt-4">
                    {userImage && (
                      <img src={userImage} alt={user} className="w-10 h-10 rounded-full border-2 border-[#703bf7] object-cover mb-2" />
                    )}
                    <span className='text-sm text-[#999999]'>Signed in as {user}</span>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-md px-5 py-3 rounded-lg font-medium text-center hover:bg-[rgba(38,38,38,1)] text-red-500"
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <li className="w-full text-md text-white px-5 py-3 rounded-lg font-medium text-center">
                  <Link
                    href="/Login"
                    prefetch={true}
                    className="w-full text-md text-white px-5 py-3 rounded-lg font-medium text-center"
                    style={pathname === "/Login" ? activeStyle : inactiveStyle}
                  >
                    Sign In
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </nav>
      </header></>
  )
}
