import SectionLink from "../SectionLink";

const EachNavigationLink = ({ naviagtionDetails, isActive, onSelect }) => (
  <li>
    <SectionLink path={naviagtionDetails.path} aria-current={isActive ? "location" : undefined} onClick={onSelect}>
      {naviagtionDetails.id}
    </SectionLink>
  </li>
);
export default EachNavigationLink;
