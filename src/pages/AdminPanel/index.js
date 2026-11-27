import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { API_URL, projectImageUrl } from "../../config";
import ContentEditor from "./ContentEditor";
import ImagePicker, { uploadImage } from "./ImagePicker";
import { adminSections } from "./sections";
import "./style.css";

const fields = {
  projects: [
    ["name", "Project name"], ["description", "Description", "textarea"],
    ["cloudinary_image_id", "Cloudinary image ID"], ["github_url", "GitHub URL", "url"],
    ["website_url", "Live website URL", "url"], ["technolgies", "Technologies (comma-separated)"],
  ],
  contacts: [
    ["name", "Name"], ["email", "Email", "email"], ["title", "Subject"], ["message", "Message", "textarea"],
  ],
};

export default function AdminPanel({ resource }) {
  const navigate = useNavigate();
  const signOut = useCallback(() => {
    Cookies.remove("loginWebToken");
    navigate("/admin-auth", { replace: true, state: { from: "/admin/" + resource } });
  }, [navigate, resource]);

  const request = useCallback(async (path, options = {}) => {
    const headers = new Headers(options.headers);
    headers.set("Authorization", "Bearer " + Cookies.get("loginWebToken"));
    if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    const response = await fetch(API_URL + path, { ...options, headers });
    if (response.status === 401) {
      signOut();
      throw new Error("Sign in again.");
    }
    const json = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(json.message || "Request failed. Please try again.");
    return json;
  }, [signOut]);

  return <div className="admin-shell">
    <header><div><Link to="/">← Portfolio</Link><span>Admin panel</span></div><button onClick={signOut}>Sign out</button></header>
    <main>
      <nav aria-label="Admin sections">
        {Object.entries(adminSections).map(([section, label]) =>
          <NavLink to={"/admin/" + section} key={section}>{label}</NavLink>
        )}
      </nav>
      {fields[resource]
        ? <RecordsEditor resource={resource} request={request} />
        : <ContentEditor resource={resource} request={request} />}
    </main>
  </div>;
}

function RecordsEditor({ resource, request }) {
  const isProject = resource === "projects";
  const noun = isProject ? "project" : "contact";
  const heading = isProject ? "Projects" : "Contacts";
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const resourceRequest = useCallback((path, options) =>
    request(resource + "/" + path, options), [resource, request]);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await resourceRequest(isProject ? "admin/all" : "all", { signal });
      if (!Array.isArray(result.data)) throw new Error("The server returned an unexpected response.");
      setRows(result.data);
    } catch (e) {
      if (!signal?.aborted) setLoadError(e.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [resourceRequest, isProject]);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  function edit(row = {}) {
    const values = {};
    fields[resource].forEach(([key]) => {
      values[key] = Array.isArray(row[key]) ? row[key].join(", ") : row[key] || "";
    });
    setError("");
    setNotice("");
    setDraft({
      id: row._id, values, file: null,
      originalImageId: row.cloudinary_image_id, originalImageUrl: row.cloudinary_image_url,
    });
  }

  async function mutate(action, success) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setDraft(null);
      setNotice(success);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(Object.entries(draft.values).map(([k, v]) => [k, v.trim()]));
    if (Object.entries(data).some(([key, value]) => key !== "cloudinary_image_id" && !value)) {
      return setError("Complete every field.");
    }
    if (isProject) {
      if (!draft.file && !data.cloudinary_image_id) return setError("Choose a project image or enter an existing Cloudinary image ID.");
      data.technolgies = data.technolgies.split(",").map(item => item.trim()).filter(Boolean);
      if (!data.technolgies.length) return setError("Enter at least one technology.");
      if (![data.github_url, data.website_url].every(url => /^https?:\/\//i.test(url))) {
        return setError("Use an https:// or http:// website address.");
      }
    }
    mutate(async () => {
      if (isProject) {
        if (draft.file) {
          const image = await uploadImage(request, "projects", draft.file);
          data.cloudinary_image_id = image.publicId;
          data.cloudinary_image_url = image.url;
          setDraft(prev => ({
            ...prev, file: null, values: { ...prev.values, cloudinary_image_id: image.publicId },
            originalImageId: image.publicId, originalImageUrl: image.url,
          }));
        } else {
          data.cloudinary_image_url = data.cloudinary_image_id === draft.originalImageId
            ? draft.originalImageUrl || "" : "";
        }
      }
      await resourceRequest(draft.id || (isProject ? "upload" : "admin"), {
        method: draft.id ? "PUT" : "POST", body: JSON.stringify(data),
      });
    }, draft.id ? "Changes saved." : (isProject ? "Project added." : "Contact added."));
  }

  return <>
      <div className="admin-title"><h1>{heading}</h1>{!draft && <button className="admin-primary" disabled={busy || loading} onClick={() => edit()}>Add {noun}</button>}</div>
      <p role="status">{notice}</p>
      {error && <p role="alert">{error}</p>}
      {draft ? <form onSubmit={save}><fieldset disabled={busy}><legend>{draft.id ? "Edit" : "Add"} {noun}</legend>
        {isProject && <ImagePicker label="Project image" file={draft.file}
          currentImage={projectImageUrl(draft.values.cloudinary_image_id,
            draft.values.cloudinary_image_id === draft.originalImageId ? draft.originalImageUrl : undefined)}
          onSelect={file => setDraft(prev => ({ ...prev, file }))} />}
        {fields[resource].map(([key, label, type]) => {
          const props = { required: key !== "cloudinary_image_id", value: draft.values[key], onChange: event => {
            const value = event.target.value;
            setDraft(prev => ({ ...prev, values: { ...prev.values, [key]: value } }));
          }};
          if (key === "cloudinary_image_id") {
            return <details key={key}><summary>Use an existing Cloudinary image ID</summary>
              <label>{label}<input type="text" {...props} /></label></details>;
          }
          return <label key={key}>{label}{type === "textarea" ? <textarea rows="4" {...props} /> : <input type={type || "text"} {...props} />}</label>;
        })}
        <div className="admin-actions"><button className="admin-primary" type="submit">{busy ? "Saving…" : "Save " + noun}</button>
          <button type="button" onClick={() => { setDraft(null); setError(""); }}>Cancel</button></div>
      </fieldset></form> : loading ? <p role="status">Loading {resource}…</p> : loadError ? <div role="alert">{loadError} <button onClick={() => load()}>Retry</button></div> :
        rows.length === 0 ? <p className="empty-list">No {resource} yet.</p> :
        <ul className="admin-records">{rows.map(row => <li key={row._id}>
          <div><h2>{isProject ? row.name : row.title}</h2>
            {!isProject && <small>{row.name} · {row.email}</small>}
            <p>{isProject ? row.description : row.message}</p>
            {isProject && <small>{row.technolgies?.join(" · ")}</small>}
          </div>
          <div className="admin-actions"><button disabled={busy} onClick={() => edit(row)}>Edit</button>
            <button className="admin-delete" disabled={busy} onClick={() => {
              if (window.confirm('Delete "' + (isProject ? row.name : row.title) + '"?')) {
                mutate(() => resourceRequest(row._id, { method: "DELETE" }), isProject ? "Project deleted." : "Contact deleted.");
              }
            }}>Delete</button></div>
        </li>)}</ul>}
  </>;
}
