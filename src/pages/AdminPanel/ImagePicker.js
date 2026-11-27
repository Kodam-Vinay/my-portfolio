import { useEffect, useState } from "react";

const imageTypes = ["image/jpeg", "image/png", "image/webp"];
const maxBytes = 4 * 1024 * 1024;

export async function uploadImage(request, kind, file) {
  if (!imageTypes.includes(file.type) || file.size === 0) {
    throw new Error("Choose a valid JPEG, PNG, or WebP image.");
  }
  if (file.size > maxBytes) throw new Error("Images must be 4 MB or smaller.");
  const { data } = await request("media/" + kind, {
    method: "POST", body: file, headers: { "Content-Type": file.type },
  });
  if (!data?.url || !data?.publicId) throw new Error("The upload returned no image. Try again.");
  return data;
}

export default function ImagePicker({ file, currentImage, onSelect, label }) {
  const [preview, setPreview] = useState("");
  useEffect(() => {
    if (!file || !imageTypes.includes(file.type) || file.size > maxBytes) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const image = preview || currentImage;
  return <div className="admin-image-picker">
    <label>{label}
      <input type="file" accept={imageTypes.join(",")} onChange={event => {
        const selected = event.currentTarget.files[0];
        if (selected) onSelect(selected);
        event.currentTarget.value = "";
      }} />
    </label>
    <small>JPEG, PNG, or WebP. Maximum 4 MB.</small>
    {file && <div className="admin-actions">
      <span>{file.name}</span>
      <button type="button" onClick={() => onSelect(null)}>Clear selection</button>
    </div>}
    {image && <img className="admin-image-preview" src={image} alt={preview ? "Selected image preview" : "Current image"} />}
  </div>;
}
