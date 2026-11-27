import { useEffect } from "react";
import { useState } from "react";
import EachProject from "../../components/EachProject";
import HeadingReusableCode from "../../utils/HeadingReusableCode";
import Shimmer from "../../components/Shimmer";
import { API_URL } from "../../config";


const Projects = () => {
  const [status, setStatus] = useState("loading");
  const [projectsData, setProjectsData] = useState([]);
  useEffect(() => {
    getData();
  }, []);
  const getData = async () => {
    setStatus("loading");
    try {
      const options = {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.REACT_APP_PROJECT_ACCESS_TOKEN}`,
        },
      };
      const res = await fetch(API_URL + "projects/all", options);
      const jsonData = await res.json();
      if (res?.ok && jsonData?.data) {
        const objectData = jsonData?.data?.map((eachItem) => ({
          id: eachItem._id,
          cloudinaryImageId: eachItem.cloudinary_image_id,
          cloudinaryImageUrl: eachItem.cloudinary_image_url,
          description: eachItem.description,
          name: eachItem.name,
          githubUrl: eachItem.github_url,
          technolgies: eachItem.technolgies,
          websiteUrl: eachItem.website_url,
        }));
        setProjectsData(objectData);
        setStatus("ready");
      } else {
        setStatus("error");
      }
    } catch (error) {
      setStatus("error");
    }
  };
  return (
    <div
      className="page-section"
      id="projects"
    >
      <HeadingReusableCode name="Projects" />
      {projectsData.length > 0 ? (
        <ul className="project-grid">

          {projectsData.map((eachItem, index) => (
            <EachProject order={index % 3} projectInfo={eachItem} key={eachItem.id} />
          ))}
        </ul>
      ) : status === "loading" ? <Shimmer /> : (
        <div className="project-state" role="status">{status === "ready" ? "No projects published yet." : <>Projects could not be loaded. <button onClick={getData}>Try again</button></>}</div>
      )}
    </div>
  );
};
export default Projects;
