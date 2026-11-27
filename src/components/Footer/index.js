import { Link } from "react-router-dom";
import ContactUsIcons from "../ContactUsIcons";
import ScrollReveal from "../ScrollReveal";
import HomeLogo from "../svgs/Homelogo";
import InstagramIcon from "../svgs/InstagramIcon";
import { INSTA_URL } from "../../config";

const Footer = () => {
  return (
    <ScrollReveal as="footer" className="portfolio-footer">
      <div className="header-div-container flex items-center space-x-2">
        <HomeLogo />
        <p className="font-bold text-white font-fira">Vinay</p>
      </div>
      <div className="flex items-center text-xl">
        <span className="mr-2 mt-1"> © </span> Vinay Kumar Kodam
      </div>
      <div className="flex items-center">
        <ContactUsIcons
          className="flex flex-row items-center h-10"
          nohover="hover:text-base hover:h-base hover:h-8 hover:w-8"
          addBgColor="hover:bg-blue-400 hover:rounded-md hover:border"
        />
        <Link aria-label="Instagram" to={INSTA_URL} target="_blank" className="ml-1">
          <InstagramIcon className="cursor-pointer p-1 hover:bg-blue-400 hover:rounded-md hover:border add_zoom" />
        </Link>
      </div>
    </ScrollReveal>
  );
};
export default Footer;
