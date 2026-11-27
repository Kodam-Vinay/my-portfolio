import { createContext } from "react";

const ScrollContext = createContext({
  activeId: "home",
  navligationLinksList: [],
});
export default ScrollContext;
