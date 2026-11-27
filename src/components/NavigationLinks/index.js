import ScrollContext from "../../utils/ScrollContext";
import EachNavigationLink from "../EachNavigationLink";
import "./style.css";
import { useContext } from "react";

const NavigationLinks = ({ onSelect }) => {
  const { activeId, navligationLinksList } =
    useContext(ScrollContext);
  return (
    <ul
      className={`navigation-links flex md:flex flex-col md:flex-row p-0 md:space-x-10 space-y-3 md:space-y-0 scroll-smooth`}
    >

      {navligationLinksList.map((eachItem) => (
        <EachNavigationLink
          naviagtionDetails={eachItem}
          onSelect={onSelect}
          key={eachItem.id}
          isActive={eachItem.value === activeId}
        />
      ))}
    </ul>
  );
};
export default NavigationLinks;
