import { cloudinaryVariant } from "../../config";
import { defaultProfilePhoto } from "../../config/content";

const ProfilePic = ({ profile }) => (
  <div className="portrait-frame">
    <img
      key={profile?.url}
      src={profile ? cloudinaryVariant(profile.url, "f_auto,q_auto,c_fill,g_auto,w_640,h_728") : defaultProfilePhoto}
      alt="Vinay Kumar Kodam" width="320" height="365"
      onError={event => {
        if (event.currentTarget.getAttribute("src") !== defaultProfilePhoto) event.currentTarget.src = defaultProfilePhoto;
      }}
    />
  </div>
);
export default ProfilePic;
