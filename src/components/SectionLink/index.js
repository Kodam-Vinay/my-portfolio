import { Link, useLocation } from "react-router-dom";

export default function SectionLink({ path, ...props }) {
  const { search } = useLocation();
  return <Link {...props} to={{ pathname: path, search }} />;
}
