const Shimmer = () => (
  <div className="project-grid" role="status" aria-label="Loading projects">
    {[1, 2, 3].map(key => <div className="project-skeleton" key={key} />)}
  </div>
);
export default Shimmer;
