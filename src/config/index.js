export const LINKEDIN_URL = "https://www.linkedin.com/in/vinay-kumar-kodam";

export const GITHUB_URL = "https://github.com/Kodam-Vinay";

export const INSTA_URL =
  "https://www.instagram.com/_vinay_vinni_7/?igshid=MzNlNGNkZWQ4Mg%3D%3D";

export const CLOUDINARY_ACCESS_URL =
  "https://res.cloudinary.com/dwgpba5n2/image/upload/v1721156741/portfolio/";

export const API_URL = process.env.REACT_APP_API_URL;

export const PDF_URL = "vinay_kumar_kodam_resume_mkosy8.pdf";

export const DOCX_URL = "vinay_kumar_kodam_resume_bjakrs.docx";
export const IMG_URL = "profile-image-logo.webp";

export function projectImageUrl(publicId, url) {
  return url || (publicId ? CLOUDINARY_ACCESS_URL + "projects-images/" + publicId : "");
}

export function cloudinaryVariant(url, transformation) {
  return url.replace(/^(https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/)/, "$1" + transformation + "/");
}

export const NAVIGATION_LINKS = [
  {
    id: "Home",
    value: "home",
    path: "/",
  },
  {
    id: "Projects",
    value: "projects",
    path: "/projects",
  },
  {
    id: "About",
    value: "about",
    path: "/about",
  },
  {
    id: "Contact",
    value: "contact",
    path: "/contact",
  },
];
