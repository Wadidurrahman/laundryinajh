import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Hero from "../components/landingpage/Hero";
import TrackOrder from "../components/landingpage/TrackOrder";
import AboutUs from "../components/landingpage/AboutUs";
import Features from "../components/landingpage/Features";
import Services from "../components/landingpage/Services";
import HowItWorks from "../components/landingpage/HowItWorks";
import FAQ from "../components/landingpage/FAQ";
import Footer from "../components/common/Footer";
import Login from "./Login";
import Register from "./Register";
import ForgetPassword from "./ForgotPassword";

export default function LandingPage({ currentUser, onLogin, triggerModal, onCloseModal }) {
  const [activeModal, setActiveModal] = useState(null);
  const navigate = useNavigate();

  const DASHBOARD_PATHS = {
    customer: "/customer/dashboard",
    admin: "/admin/dashboard",
    driver: "/driver/dashboard",
  };

  useEffect(() => {
    if (triggerModal && triggerModal !== activeModal) {
      setActiveModal(triggerModal);
      onCloseModal?.();
    }
  }, [triggerModal, activeModal, onCloseModal]);

  useEffect(() => {
    if (currentUser && DASHBOARD_PATHS[currentUser.role]) {
      navigate(DASHBOARD_PATHS[currentUser.role]);
    }
  }, [currentUser, navigate]);

  const handleCloseModal = () => {
    setActiveModal(null);
    onCloseModal?.();
  };

  const handleRegisterSuccess = (user, token) => {
    onLogin?.(user, token);
    handleCloseModal();
  };

  const renderModalContent = () => {
    switch (activeModal) {
      case "login":
        return (
          <Login
            onLogin={(user, token) => {
              onLogin?.(user, token);
              handleCloseModal();
            }}
            onSwitch={setActiveModal}
          />
        );
      case "register":
        return <Register onRegister={handleRegisterSuccess} onSwitch={setActiveModal} />;
      case "forgetpassword":
        return <ForgetPassword isOpen={true} onClose={handleCloseModal} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <section id="hero">
        <Hero />
      </section>

      <section id="track">
        <div>
          <TrackOrder />
        </div>
      </section>

      <section id="aboutus">
        <AboutUs />
      </section>

      <section id="features" className="py-20 scroll-mt-20">
        <Features />
      </section>

      <section id="services">
        <Services />
      </section>

      <section id="howitworks" className="py-20 scroll-mt-20">
        <HowItWorks />
      </section>

      <section id="faq">
        <FAQ />
      </section>

      <section id="footer">
        <Footer />
      </section>

      {activeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" onClick={handleCloseModal}></div>

          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
            <button className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100" onClick={handleCloseModal}>
              <i className="fas fa-times text-lg"></i>
            </button>

            {renderModalContent()}
          </div>
        </div>
      )}
    </div>
  );
}
