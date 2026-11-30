import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const NotFound = () => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main id="main" className="flex flex-1 items-center pt-24 pb-16">
      <div className="wrap">
        <p className="readout text-muted-foreground">404 · no signal</p>
        <h1 className="mt-3 text-5xl font-extrabold tracking-[-0.03em] md:text-6xl">Nothing recorded at this address.</h1>
        <p className="mt-5 max-w-[34rem] text-lg text-muted-foreground">The page may have moved. Start from the work log or the writing.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="key key-primary">Go to the home page</Link>
          <Link to="/blog" className="key key-ghost">Read the writing</Link>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);
