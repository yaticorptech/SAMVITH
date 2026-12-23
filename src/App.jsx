// src/App.jsx
import React, { useLayoutEffect } from "react";
import { BrowserRouter as Router, Navigate, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PageBack from "./components/PageBack";
import Home from "./pages/Home";
import About from "./pages/About";
import Trustee from "./pages/Trustee";
import Contact from "./pages/Contact";
import WhatWeDo from "./pages/WhatWeDo";  // ✅ What We Do overview
import Education from "./pages/Education"; // ✅ NEW Education page
// import WomenEmpowerment from "./pages/WomenEmpowerment";
import SocialMediaBar from "./components/Socialmediabar"; 
// import Agriculture from "./pages/Agriculture";
// import Scholarship from "./pages/Scholarship"; // hidden for now, see the route below
// import FreeAICard from "./pages/FreeAICard";
import DonateNow from "./pages/DonateNow"; // ✅ Import DonateNow page
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import SuccessModal from "./components/SuccessModal";
import NewsBlogs from "./pages/NewsBlogs";
import Volunteer from "./pages/Volunteer";
import Gallery from "./pages/Gallery";

<Route path="/volunteer" element={<Volunteer />} />


// A link opens its page at the top; Back and Forward keep the browser's own position.
function ScrollToTop() {
  const { pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    if (type !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, type]);
  return null;
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen relative">
        {/* Navbar */}
        <Navbar />

        {/* Main Content */}
        <main className="flex-grow">
          <PageBack />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/wedo" element={<WhatWeDo />} /> 
            <Route path="/education" element={<Education />} /> {/* ✅ Added route */}
            {/* <Route path="/women-empowerment" element={<WomenEmpowerment />} /> */}
            {/* <Route path="/agriculture" element={<Agriculture />} /> */}
            {/* Scholarship page hidden for now: old links land on the programme overview, which lists the scholarships. */}
            {/* <Route path="/Scholarship" element={<Scholarship />} /> */}
            <Route path="/Scholarship" element={<Navigate to="/wedo" replace />} />
            {/* <Route path="/FreeAICard" element={<FreeAICard />} /> */}
            {/* <Route path="/trustee" element={<Trustee />} /> */}
            <Route path="/news-blogs" element={<NewsBlogs />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/donate-now" element={<DonateNow />} /> {/* ✅ Donate Now route */}
            <Route path="/Signup" element={<Signup/>}/>
            <Route path="/Login" element={<Login/>}/>
            <Route path="/SuccessModal" element={<SuccessModal/>}/>
            <Route path="/Volunteer" element={<Volunteer />} />
          </Routes>
        </main>

        <SocialMediaBar />

        {/* Footer */}
        <Footer />
      </div>
    </Router>
    </MotionConfig>
  );
}

export default App;
