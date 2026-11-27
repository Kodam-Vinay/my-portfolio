import "./portfolio.css";
import "./motion.css";
import { useEffect, useRef, useState } from "react";
import { API_URL, NAVIGATION_LINKS } from "../../config";
import { defaultContent } from "../../config/content";
import useOnline from "../../utils/useOnline";
import useActiveIdWithScroll from "../../utils/useActiveIdWithScroll";
import OfflinePage from "../../pages/OfflinePage";
import ScrollContext from "../../utils/ScrollContext";
import StraightLine from "../svgs/StraightLine";
import ContactUsIcons from "../ContactUsIcons";
import Header from "../Header";
import ShowNavigationMenu from "../ShowNavigationMenu";
import Home from "../../pages/Home";
import Skills from "../Skills";
import Projects from "../../pages/Projects";
import About from "../../pages/About";
import Contact from "../../pages/Contact";
import Footer from "../Footer";

const RenderUi = () => {
  const [hamburgerClicked, setHamburgerClicked] = useState(false);
  const rootRef = useRef(null);
  const isOnline = useOnline();
  const activeId = useActiveIdWithScroll(rootRef, isOnline);
  const [content, setContent] = useState(defaultContent);

  useEffect(() => {
    if (!isOnline || !API_URL) return;
    const controller = new AbortController();
    fetch(API_URL + "content", { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (result?.data && !controller.signal.aborted) {
          setContent({
            skills: result.data.skills ?? defaultContent.skills,
            about: result.data.about ?? defaultContent.about,
            profile: result.data.profile ?? defaultContent.profile,
          });
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [isOnline]);

  if (!isOnline) {
    return <OfflinePage />;
  }

  return (
    <ScrollContext.Provider
      value={{
        activeId,
        navligationLinksList: NAVIGATION_LINKS,
      }}
    >
      <div
        className="portfolio" ref={rootRef}
      >
        <div className="social-rail hidden md:flex flex-col w-14 items-center fixed space-y-2 ml-4">
          <StraightLine />
          <ContactUsIcons applyStroke="hover:stroke-blue-500" />
        </div>
        <Header
          profile={content.profile}
          activeLabel={NAVIGATION_LINKS.find(link => link.value === activeId)?.id}
          hamburgerClicked={hamburgerClicked}
          setHamburgerClicked={setHamburgerClicked}
        />
        {hamburgerClicked && (
          <ShowNavigationMenu
            hamburgerClicked={hamburgerClicked}
            setHamburgerClicked={setHamburgerClicked}
          />
        )}
        <main>
          <Home profile={content.profile} />
          <Skills groups={content.skills} />
          <Projects />
          <About content={content.about} />
          <Contact />
        </main>
        <Footer />
      </div>
    </ScrollContext.Provider>
  );
};

export default RenderUi;
