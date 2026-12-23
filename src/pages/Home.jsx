// src/pages/Home.jsx
import HomeHero from "../components/HomeHero";
import ProgramsSection from "../components/ProgramsSection";
import GallerySection from "../components/GallerySection";
import GiveSection from "../components/GiveSection";
import ImpactSection from "../components/ImpactSection";
import PurposeSection from "../components/PurposeSection";

// ✅ Images
import samvithLogo from "../assets/images/logo.png";
import YatiLogo from "../assets/images/Yaticorp.png";
import RamakrishnaLogo from "../assets/images/Ramakrishna.png";
import FarmersLogo from "../assets/images/Southcc.jpeg";

const logos = Array(15).fill(samvithLogo);

const Home = () => {
  return (
    <>
      <HomeHero />

      {/* ✅ Logo Slider
      <div className="w-full bg-white overflow-hidden py-6">
        <div className="flex w-max animate-scroll gap-12 sm:gap-16">
          {logos.concat(logos).map((logo, index) => (
            <img
              key={index}
              src={logo}
              alt="Samvith Logo"
              className="h-20 sm:h-28 w-auto object-contain"
            />
          ))}
        </div>
      </div> */}

      <ProgramsSection />

      <PurposeSection />

      {/* ✅ Partners Section */}
      {/* <div className="bg-gradient-to-r from-yellow-50 to-pink-30 py-16 text-center">
        <h2 className="text-2xl sm:text-3xl font-extrabold mb-10 text-gray-900">
          Supporting Partners
        </h2>
        <div className="flex flex-wrap justify-center gap-8 sm:gap-12 md:gap-16">
          <div className="flex items-center transform transition duration-300 hover:scale-105 hover:shadow-lg">
            <img
              src={YatiLogo}
              alt="Education Partner"
              className="h-20 sm:h-24 md:h-32 w-auto object-contain"
            />
          </div>
          <div className="flex items-center transform transition duration-300 hover:scale-105 hover:shadow-lg">
            <img
              src={RamakrishnaLogo}
              alt="Women Empowerment Partner"
              className="h-20 sm:h-24 md:h-32 w-auto object-contain"
            />
          </div>
          <div className="flex items-center transform transition duration-300 hover:scale-105 hover:shadow-lg">
            <img
              src={FarmersLogo}
              alt="Agriculture Partner"
              className="h-20 sm:h-24 md:h-32 w-auto object-contain"
            />
          </div>
        </div>
      </div> */}

      <ImpactSection />

      <GallerySection />

      <GiveSection />
    </>
  );
};

export default Home;
