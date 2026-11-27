import { useState } from "react";
import HomeLogo from "../svgs/Homelogo";
import HamburgerIcon from "../svgs/HamburgerIcon";
import NavigationLinks from "../NavigationLinks";
import SectionLink from "../SectionLink";
import { cloudinaryVariant } from "../../config";


const Header = (props) => {
  const { hamburgerClicked, setHamburgerClicked, profile } = props;
  const avatar = profile && cloudinaryVariant(profile.url, "f_auto,q_auto,c_fill,g_auto,w_72,h_72");
  const [failedAvatar, setFailedAvatar] = useState(null);
  return (
    <nav
      className="header-container flex items-center justify-between fixed top-0 z-10 w-full"
    >
      <SectionLink path="/"
        className="header-div-container flex items-center space-x-2 cursor-pointer"
      >
        {avatar && avatar !== failedAvatar
          ? <img key={avatar} className="header-avatar" src={avatar} width="32" height="32" alt=""
              onError={() => setFailedAvatar(avatar)} />
          : <HomeLogo />}
        <p className="font-bold text-white font-fira">Vinay</p>
      </SectionLink>

      <div className="mobile-location md:hidden"><span>{props.activeLabel}</span>
      <button aria-label="Open navigation" aria-expanded={hamburgerClicked}
        className="cursor-pointer md:hidden h-8"
        onClick={() => setHamburgerClicked((prev) => !prev)}
      >
        {!hamburgerClicked && (
          <HamburgerIcon className="add_zoom cursor-pointer hamburger-icon" />
        )}
      </button>
      </div>
      <div className="hidden md:block">
        <NavigationLinks hamburgerStatus={hamburgerClicked} />
      </div>
    </nav>
  );
};
export default Header;
