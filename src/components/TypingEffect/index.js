import { useTypewriter } from "react-simple-typewriter";
const TypingEffect = () => {
  const [text] = useTypewriter({
    words: [
      "Full Stack Web Developer",
      "MERN Stack Developer",
      "Frontend Developer",
      "Backend Developer",
    ],
    loop: true,
    typeSpeed: 40,
    delaySpeed: 1000,
  });
  return (
    <p className="hero-role">
      <span className="sr-only">Full Stack Web Developer</span>
      <span className="animated-role" aria-hidden="true">{text}<i /></span>
      <span className="static-role" aria-hidden="true">Full Stack Web Developer</span>
    </p>
  );
};
export default TypingEffect;
