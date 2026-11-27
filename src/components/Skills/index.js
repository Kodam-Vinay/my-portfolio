import ScrollReveal from "../ScrollReveal";
import HeadingReusableCode from "../../utils/HeadingReusableCode";

const Skills = ({ groups }) => groups.length > 0 && (
  <section className="page-section">
    <HeadingReusableCode name="Skills" />
    <div className="skill-grid">
      {groups.map(({ name, items }, index) => (
        <ScrollReveal as="article" order={index % 5} className="skill-card" key={name}>
          <h3>{name}</h3>
          <ul>{items.map(item => <li key={item}>{item}</li>)}</ul>
        </ScrollReveal>
      ))}
    </div>
  </section>
);
export default Skills;
