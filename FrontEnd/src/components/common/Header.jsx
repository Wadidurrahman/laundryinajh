import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HashLink } from "react-router-hash-link";

const SECTIONS = ["hero", "aboutus", "features", "services", "howitworks", "faq"];
const NAV_ITEMS = [
  { name: "Beranda", link: "#hero" },
  { name: "Tentang Kami", link: "#aboutus" },
  { name: "Fitur", link: "#features" },
  { name: "Layanan", link: "#services" },
  { name: "Cara Kerja", link: "#howitworks" },
  { name: "FAQ", link: "#faq" },
];

export default function Header({ currentUser, onLogout, setTriggerModal }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("#hero");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const dropdownRef = useRef(null);
  const mobileMenuRef = useRef(null);

  const handleLogout = () => {
    onLogout();
    navigate("/");
    setIsDropdownOpen(false);
  };

  // Handle Scroll Spy (Active Section)
  useEffect(() => {
    if (currentUser) return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 150;
      for (const id of SECTIONS) {
        const element = document.getElementById(id);
        if (element && scrollPos >= element.offsetTop && scrollPos < element.offsetTop + element.offsetHeight) {
          setActiveSection(`#${id}`);
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentUser]);

  // Handle Click Outside (Dropdown & Mobile Menu)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target) && !event.target.closest('.mobile-toggle')) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- Sub-components for cleaner JSX ---

  const Logo = () => (
    <Link to={currentUser ? `/${currentUser.role}/dashboard` : "/"} className="flex items-center gap-2">
      <i className="fas fa-tshirt text-blue-600 text-2xl"></i>
      <span className="text-xl font-bold text-gray-900">MilanoLaundry</span>
    </Link>
  );

  const NavLinks = ({ mobile = false }) => (
    <>
      {NAV_ITEMS.map((item) => (
        <HashLink
          key={item.link}
          smooth
          to={item.link}
          onClick={() => mobile && setIsMobileMenuOpen(false)}
          className={`relative font-medium transition-colors ${
            mobile 
              ? "block py-3 text-base border-b border-gray-100 hover:text-blue-600" 
              : "text-gray-700 hover:text-blue-600 py-1"
          }`}
        >
          {item.name}
          {!mobile && (
            <span className={`absolute left-0 -bottom-1 h-0.5 w-full bg-blue-600 transition-transform duration-300 origin-left ${activeSection === item.link ? "scale-x-100" : "scale-x-0"}`}></span>
          )}
        </HashLink>
      ))}
    </>
  );

  const AuthButtons = ({ mobile = false }) => (
    <div className={`flex ${mobile ? "flex-col space-y-3 mt-4" : "items-center space-x-4"}`}>
      <button 
        onClick={() => { setTriggerModal("login"); if(mobile) setIsMobileMenuOpen(false); }} 
        className={`font-medium text-blue-600 hover:text-blue-700 transition-colors ${mobile ? "w-full text-left py-2" : ""}`}
      >
        Masuk
      </button>
      <button 
        onClick={() => { setTriggerModal("register"); if(mobile) setIsMobileMenuOpen(false); }} 
        className={`font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors ${mobile ? "w-full py-2.5" : "px-4 py-2"}`}
      >
        Daftar
      </button>
    </div>
  );

  const UserDropdown = () => (
    <div className="relative" ref={dropdownRef}>
      <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="flex items-center space-x-2 focus:outline-none group">
        <div className="w-9 h-9 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 font-bold border border-blue-200 group-hover:bg-blue-200 transition-colors">
          {(currentUser.name || currentUser.username || "U")[0].toUpperCase()}
        </div>
        <span className="hidden sm:inline text-gray-700 font-medium group-hover:text-blue-600 transition-colors">
          {currentUser.name || currentUser.username}
        </span>
        <i className={`fas fa-chevron-down text-xs text-gray-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}></i>
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-lg z-50 overflow-hidden animate-fade-in-up">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
            <p className="font-semibold text-gray-900 truncate">{currentUser.name || currentUser.username}</p>
            <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-600 bg-blue-100 rounded-full">
              {currentUser.role}
            </span>
          </div>
          <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center transition-colors">
            <i className="fas fa-sign-out-alt mr-2"></i> Keluar
          </button>
        </div>
      )}
    </div>
  );

  return (
    <header className="bg-white shadow-sm border-b fixed top-0 left-0 w-full z-50 transition-all duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex justify-between items-center h-16">
          
          {/* 1. Logo Section */}
          <Logo />

          {/* 2. Desktop Navigation (Hidden on Mobile) */}
          {!currentUser && (
            <nav className="hidden md:flex space-x-8">
              <NavLinks />
            </nav>
          )}

          {/* 3. Right Side Actions */}
          <div className="flex items-center gap-4">
            {!currentUser ? (
              <>
                {/* Desktop Auth Buttons */}
                <div className="hidden md:flex">
                   <AuthButtons />
                </div>

                {/* Mobile Menu Toggle Button */}
                <button 
                  className="md:hidden mobile-toggle text-gray-600 hover:text-blue-600 focus:outline-none p-2"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  <i className={`fas ${isMobileMenuOpen ? "fa-times" : "fa-bars"} text-2xl`}></i>
                </button>
              </>
            ) : (
              <UserDropdown />
            )}
          </div>
        </div>
      </div>

      {/* 4. Mobile Menu Drawer (Visible when toggled on small screens) */}
      {!currentUser && isMobileMenuOpen && (
        <div ref={mobileMenuRef} className="md:hidden absolute top-16 left-0 w-full bg-white border-b shadow-lg z-40 px-6 py-4 animate-fade-in-down">
          <nav className="flex flex-col">
            <NavLinks mobile />
            <div className="my-2 border-t border-gray-100"></div>
            <AuthButtons mobile />
          </nav>
        </div>
      )}
    </header>
  );
}