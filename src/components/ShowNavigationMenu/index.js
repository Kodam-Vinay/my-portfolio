import NavigationLinks from "../NavigationLinks";
import CloseIcon from "../svgs/CloseIcon";

const ShowNavigationMenu = (props) => {
  const { hamburgerClicked, setHamburgerClicked } = props;
  return (
    <div className="mobile-panel md:hidden pl-4 pb-4 w-full bg-gray-900 fixed z-10 flex flex-col h-48">
      <button aria-label="Close navigation"
        className="cursor-pointer md:hidden h-8 self-end mt-2 mr-2"
        onClick={() => setHamburgerClicked((prev) => !prev)}
      >
        {hamburgerClicked && (
          <CloseIcon className="add_zoom cursor-pointer ml-auto mr-2" />
        )}
      </button>
      <NavigationLinks onSelect={() => setHamburgerClicked(false)} className="add_zoom_small_screen" />
    </div>
  );
};
export default ShowNavigationMenu;
