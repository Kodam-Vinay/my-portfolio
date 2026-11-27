import ScrollReveal from "../ScrollReveal";
import { cloudinaryVariant, projectImageUrl } from "../../config";

const EachProject = ({ projectInfo, order }) => {
  const { name, description, cloudinaryImageId, cloudinaryImageUrl, githubUrl, websiteUrl, technolgies } = projectInfo;
  const image = projectImageUrl(cloudinaryImageId, cloudinaryImageUrl);
  return (
    <ScrollReveal as="li" order={order} className="project-card">
      <img loading="lazy" decoding="async"
        src={cloudinaryImageUrl ? cloudinaryVariant(image, "f_auto,q_auto,c_limit,w_900") : image}
        alt={name} width="900" height="506" />
      <div className="card-content">
        <h3>{name}</h3><p>{description}</p>
        <ul className="tags" aria-label="Technologies">{technolgies.map((tech, index) => <li key={index}>{tech}</li>)}</ul>
        <div className="card-links">
          <a href={githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={websiteUrl} target="_blank" rel="noreferrer">Live site ↗</a>
        </div>
      </div>
    </ScrollReveal>
  );
};
export default EachProject;
