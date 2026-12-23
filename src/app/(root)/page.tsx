import Banner from "@/components/all-components/Banner";
import FeaturedSection from "@/components/all-components/FeaturedSection";
import ContactSection from "@/components/all-components/ContactSection";
import Footer from "@/components/all-components/Footer";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <Banner />
      <FeaturedSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
