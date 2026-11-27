import ProfilePic from "../../components/ProfilePic";
import SectionLink from "../../components/SectionLink";
import TypingEffect from "../../components/TypingEffect";

const Home = ({ profile }) => (
  <section className="hero page-section" id="home" aria-labelledby="hero-title">
    <div className="hero-copy">
      <h1 id="hero-title">Vinay Kumar<br />Kodam<span>.</span></h1>
      <TypingEffect />
      <div className="hero-actions">
        <SectionLink className="action primary-action" path="/contact">Contact me <span aria-hidden="true">↗</span></SectionLink>
        <SectionLink className="text-action" path="/projects">View projects <span aria-hidden="true">↓</span></SectionLink>
      </div>
    </div>
    <ProfilePic profile={profile} />
  </section>
);
export default Home;
