import { useCallback, useEffect, useRef, useState } from "react";
import { defaultContent, defaultProfilePhoto } from "../../config/content";
import ImagePicker, { uploadImage } from "./ImagePicker";
import { adminSections } from "./sections";

export default function ContentEditor({ resource, request }) {
  const [draft, setDraft] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const groupKey = useRef(0);
  const saving = useRef(false);
  const title = adminSections[resource];

  const load = useCallback(async (signal) => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await request("content", { signal });
      if (signal?.aborted) return;
      if (!result.data || typeof result.data !== "object" || Array.isArray(result.data)) {
        throw new Error("The server returned an unexpected response.");
      }
      const value = result.data[resource] ?? defaultContent[resource];
      setDraft(resource === "skills" ? value.map(({ name, items }) => ({
        key: ++groupKey.current, name, items: items.join("\n"),
      })) : value);
    } catch (failure) {
      if (!signal?.aborted) setLoadError(failure.message);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [request, resource]);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function save(event) {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let value = draft;
      if (resource === "skills") {
        value = draft.map(({ name, items }) => ({
          name: name.trim(), items: items.split(/\r?\n/).map(item => item.trim()).filter(Boolean),
        }));
      } else if (resource === "profile" && file) {
        value = await uploadImage(request, "profile", file);
        setDraft(value);
        setFile(null);
      }
      const result = await request("content/" + resource, {
        method: "PUT", body: JSON.stringify({ [resource]: value }),
      });
      if (!result.data || !(resource in result.data)) throw new Error("The server did not confirm the save.");
      if (resource !== "skills") setDraft(result.data[resource]);
      setNotice(title + " saved.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function editGroup(key, values) {
    setDraft(groups => groups.map(group => group.key === key ? { ...group, ...values } : group));
  }

  return <>
    <div className="admin-title"><h1>{title}</h1></div>
    <p role="status">{notice}</p>
    {error && <p role="alert">{error}</p>}
    {loading ? <p role="status">Loading {title.toLowerCase()}…</p> :
      loadError ? <div role="alert">{loadError} <button onClick={() => load()}>Retry</button></div> :
        <form className="admin-content-form" onSubmit={save} onChange={() => setNotice("")}>
          <fieldset disabled={busy}>
            <legend>Edit {title.toLowerCase()}</legend>
            {resource === "profile" && <>
              <ImagePicker label="Profile photo" file={file} currentImage={draft?.url || defaultProfilePhoto}
                onSelect={setFile} />
              {draft && <div className="admin-actions">
                <button type="button" onClick={() => { setDraft(null); setFile(null); setNotice(""); }}>
                  Restore default photo
                </button>
              </div>}
            </>}
            {resource === "about" && <>
              <label>Introduction
                <textarea required rows="5" maxLength={2500} value={draft.summary}
                  onChange={event => setDraft({ ...draft, summary: event.target.value })} />
              </label>
              <label>Read More text (optional)
                <textarea rows="8" maxLength={6000} value={draft.details}
                  onChange={event => setDraft({ ...draft, details: event.target.value })} />
              </label>
            </>}
            {resource === "skills" && <>
              <p className="admin-hint" id="skill-help">Enter one skill per line. You can add up to 24 groups with 24 skills each.</p>
              {draft.map((group, index) => <fieldset className="admin-skill-group" key={group.key}>
                <legend>Group {index + 1}</legend>
                <label>Group name
                  <input required maxLength={64} value={group.name}
                    onChange={event => editGroup(group.key, { name: event.target.value })} />
                </label>
                <label>Skills
                  <textarea required rows="4" maxLength={1300} value={group.items} aria-describedby="skill-help"
                    onChange={event => editGroup(group.key, { items: event.target.value })} />
                </label>
                <div className="admin-actions">
                  <button type="button" onClick={() => {
                    setDraft(groups => groups.filter(item => item.key !== group.key));
                    setNotice("");
                  }} aria-label={"Remove group " + (index + 1)}>Remove group</button>
                </div>
              </fieldset>)}
              <div className="admin-actions">
                <button type="button" disabled={draft.length >= 24} onClick={() => {
                  const group = { key: ++groupKey.current, name: "", items: "" };
                  setDraft(groups => [...groups, group]);
                  setNotice("");
                }}>Add skill group</button>
              </div>
            </>}
            <div className="admin-actions">
              <button className="admin-primary" type="submit">{busy ? "Saving…" : "Save " + title.toLowerCase()}</button>
            </div>
          </fieldset>
        </form>}
  </>;
}
