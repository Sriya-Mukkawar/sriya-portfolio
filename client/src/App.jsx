import { Component, lazy, Suspense, useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LoadingProvider, useLoading } from "./context/LoadingContext";
import { ThemeProvider } from "./context/ThemeContext";
import FluidCursor from "./components/FluidCursor";
import Loading from "./components/Loading";
import Navbar from "./components/Navbar";
import SocialIcons from "./components/SocialIcons";
import ResumeButton from "./components/ResumeButton";
import Landing from "./components/Landing";
import About from "./components/About";
import WhatIDo from "./components/WhatIDo";
import Career from "./components/Career";
import Work from "./components/Work";
import TechStack from "./components/TechStack";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import { content } from "./data/content";

const CharacterScene = lazy(() => import("./components/Character/Scene"));

const CharacterLoading = () => (
  <span className="character-loading" role="status">loading character...</span>
);

const CharacterPortrait = () => (
  <img className="character-portrait" src="/character-girl.png" alt="" />
);

class CharacterErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("3D character failed", error);
  }

  render() {
    if (this.state.hasError) return <CharacterPortrait />;
    return this.props.children;
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <LoadingProvider>
        <Portfolio />
      </LoadingProvider>
    </ThemeProvider>
  );
}

const Portfolio = () => {
  const { isLoading, progress } = useLoading();

  if (typeof document !== "undefined") {
    document.body.classList.toggle("loading", isLoading);
  }

  useEffect(() => {
    document.title = content.developer.fullName;
    if (!isLoading) {
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [isLoading]);

  return (
    <>
      <FluidCursor />
      {isLoading && <Loading percent={progress} />}
      <Navbar enabled={!isLoading} />
      <SocialIcons />
      {!isLoading && <ResumeButton />}
      <main className="site">
        <Landing>
          <div className="character-container">
            <div className="character-model">
              {!isLoading && (
                <CharacterErrorBoundary>
                  <Suspense fallback={<CharacterLoading />}>
                    <CharacterScene loading={<CharacterLoading />} fallback={<CharacterPortrait />} />
                  </Suspense>
                </CharacterErrorBoundary>
              )}
            </div>
          </div>
        </Landing>
        <About />
        <WhatIDo />
        <Career />
        <Work />
        <TechStack />
        <Contact />
        <Footer />
      </main>
    </>
  );
};

