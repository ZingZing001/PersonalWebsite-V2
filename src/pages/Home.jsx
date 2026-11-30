import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { WorkSection } from "@/components/WorkSection";
import { ProjectSection } from "@/components/ProjectSection";
import { ToolkitSection } from "@/components/ToolkitSection";
import { BlogSection } from "@/components/BlogSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

export const Home = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main id="main" className="flex-1">
      <HeroSection />
      <WorkSection />
      <ProjectSection />
      <ToolkitSection />
      <BlogSection />
      <ContactSection />
    </main>
    <Footer />
  </div>
);
