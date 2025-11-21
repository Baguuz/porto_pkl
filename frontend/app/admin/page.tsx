"use client";

import { useEffect, useMemo, useState } from "react";

type Project = {
  id: number;
  title: string;
  description?: string | null;
  link?: string | null;
  image_url?: string | null;
  tags?: string | null;
  is_published?: boolean | null;
};

type Profile = {
  id?: number;
  name?: string | null;
  role?: string | null;
  bio?: string | null;
  contact?: Record<string, any> | null;
};

type Music = {
  id: number;
  title: string;
  artist?: string | null;
  description?: string | null;
  file_url: string;
  cover_image_url?: string | null;
  duration?: string | null;
  is_published?: boolean | null;
};

function getHeaders(): HeadersInit {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
}

export default function AdminPage() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const [tab, setTab] = useState<"projects" | "profile" | "company" | "timeline" | "music">("projects");
  const [search, setSearch] = useState("");
  const [filterPub, setFilterPub] = useState<string>("");
  const [musicSearch, setMusicSearch] = useState("");
  const [musicFilterPub, setMusicFilterPub] = useState<string>("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [musics, setMusics] = useState<Music[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile>({});
  const [timelines, setTimelines] = useState<Array<{id?: number; date: string | null; date_end: string | null; title: string; description?: string; image_url?: string; order?: number}>>([]);
  const contact = useMemo(()=> (profile.contact || {}), [profile]);

  async function uploadFile(file: File, folder: string): Promise<string> {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
    
    // Don't set Content-Type header - let browser set it with boundary for FormData
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    
    try {
      const res = await fetch(`${baseUrl}/api/upload`, {
        method: "POST",
        headers: headers,
        body: form,
      });
      
      if (res.status === 401) { 
        localStorage.removeItem("admin_token"); 
        window.location.href = "/admin/login"; 
        throw new Error("Unauthorized"); 
      }
      
      if (!res.ok) {
        const errorText = await res.text();
        let errorMessage = "Upload failed";
        try {
          const errorData = JSON.parse(errorText);
          // Handle Laravel validation errors
          if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat();
            errorMessage = errorMessages.join(", ") || errorMessage;
          } else {
            errorMessage = errorData?.message || errorData?.error || errorMessage;
          }
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }
      
      const data = await res.json();
      return data.url as string;
    } catch (error: any) {
      // Handle network errors
      if (error.name === "TypeError" || error.message.includes("fetch")) {
        throw new Error("Network error: Unable to connect to server. Please check your connection.");
      }
      throw error;
    }
  }

  function toast(msg: string) {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2500);
  }

  async function ensureAuth() {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      window.location.href = "/admin/login";
    }
    try {
      const res = await fetch(`${baseUrl}/api/me`, { headers: getHeaders() });
      if (res.status === 401) {
        localStorage.removeItem("admin_token");
        window.location.href = "/admin/login";
      }
    } catch {}
  }

  async function fetchProjects() {
    setLoading(true);
    try {
      const url = new URL(`${baseUrl}/api/projects`);
      if (search) url.searchParams.set("search", search);
      if (filterPub) url.searchParams.set("is_published", filterPub);
      const res = await fetch(url.toString(), { headers: getHeaders() });
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err: any) {
      const errorMsg = err.message?.includes("fetch") 
        ? `Cannot connect to backend at ${baseUrl}. Is Laravel running?`
        : `Failed to load projects: ${err.message}`;
      console.error(errorMsg, err);
      toast(errorMsg);
    } finally {
      setLoading(false);
    }
  }

  async function fetchProfile() {
    try {
      const res = await fetch(`${baseUrl}/api/profile`);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      setProfile(data || {});
    } catch (err: any) {
      console.error("Failed to fetch profile:", err);
    }
  }

  async function fetchTimelines() {
    try {
      const res = await fetch(`${baseUrl}/api/timelines`);
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      setTimelines(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error('Failed to fetch timelines:', err);
    }
  }

  async function fetchMusics() {
    setLoading(true);
    try {
      const url = new URL(`${baseUrl}/api/musics`);
      if (musicSearch) url.searchParams.set("search", musicSearch);
      if (musicFilterPub) url.searchParams.set("is_published", musicFilterPub);
      const res = await fetch(url.toString(), { headers: getHeaders() });
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      const data = await res.json();
      setMusics(Array.isArray(data) ? data : []);
    } catch (err: any) {
      const errorMsg = err.message?.includes("fetch") 
        ? `Cannot connect to backend at ${baseUrl}. Is Laravel running?`
        : `Failed to load music: ${err.message}`;
      console.error(errorMsg, err);
      toast(errorMsg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    ensureAuth();
    fetchProjects();
    fetchProfile();
    fetchTimelines();
    fetchMusics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchProjects, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filterPub]);

  useEffect(() => {
    const t = setTimeout(fetchMusics, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicSearch, musicFilterPub]);

  async function upsertProject(input: Partial<Project> & { id?: number }) {
    const isEdit = Boolean(input.id);
    const res = await fetch(`${baseUrl}/api/projects${isEdit ? `/${input.id}` : ""}` , {
      method: isEdit ? "PUT" : "POST",
      headers: getHeaders(),
      body: JSON.stringify(input),
    });
    const ok = res.ok;
    if (!ok) {
      if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || "Failed to save project");
    }
    toast(isEdit ? "Project updated" : "Project created");
    await fetchProjects();
  }

  async function deleteProject(id: number) {
    // Add confirmation dialog
    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }
    
    try {
      const res = await fetch(`${baseUrl}/api/projects/${id}`, { method: "DELETE", headers: getHeaders() });
      
      if (res.status === 401) { 
        localStorage.removeItem("admin_token"); 
        window.location.href = "/admin/login"; 
        return; 
      }
      
      if (!res.ok) {
        // Get detailed error from backend
        const errorData = await res.json().catch(() => ({}));
        const errorMessage = errorData?.message || errorData?.error || `Failed to delete (Status: ${res.status})`;
        throw new Error(errorMessage);
      }
      
      toast("Project deleted successfully");
      await fetchProjects();
    } catch (error: any) {
      // Handle network errors
      if (error.name === "TypeError" || error.message.includes("fetch")) {
        toast("Network error: Unable to connect to server");
      } else {
        toast(error.message || "Failed to delete project");
      }
      console.error("Delete project error:", error);
    }
  }

  async function upsertMusic(input: Partial<Music> & { id?: number }) {
    const isEdit = Boolean(input.id);
    const res = await fetch(`${baseUrl}/api/musics${isEdit ? `/${input.id}` : ""}` , {
      method: isEdit ? "PUT" : "POST",
      headers: getHeaders(),
      body: JSON.stringify(input),
    });
    const ok = res.ok;
    if (!ok) {
      if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.message || "Failed to save music");
    }
    toast(isEdit ? "Music updated" : "Music created");
    await fetchMusics();
  }

  async function deleteMusic(id: number) {
    // Add confirmation dialog
    if (!confirm("Are you sure you want to delete this music?")) {
      return;
    }
    
    try {
      const res = await fetch(`${baseUrl}/api/musics/${id}`, { method: "DELETE", headers: getHeaders() });
      
      if (res.status === 401) { 
        localStorage.removeItem("admin_token"); 
        window.location.href = "/admin/login"; 
        return; 
      }
      
      if (!res.ok) {
        // Get detailed error from backend
        const errorData = await res.json().catch(() => ({}));
        const errorMessage = errorData?.message || errorData?.error || `Failed to delete (Status: ${res.status})`;
        throw new Error(errorMessage);
      }
      
      toast("Music deleted successfully");
      await fetchMusics();
    } catch (error: any) {
      // Handle network errors
      if (error.name === "TypeError" || error.message.includes("fetch")) {
        toast("Network error: Unable to connect to server");
      } else {
        toast(error.message || "Failed to delete music");
      }
      console.error("Delete music error:", error);
    }
  }

  async function saveProfile() {
    const res = await fetch(`${baseUrl}/api/profile`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(profile),
    });
    if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
    if (!res.ok) {
      const data = await res.json().catch(()=>({}));
      throw new Error(data?.message || "Failed to save profile");
    }
    toast("Profile saved");
  }

  useEffect(() => {
    document.body.classList.add('admin-page');
    // Also add to html element to ensure cursor works everywhere
    document.documentElement.classList.add('admin-page');
    return () => {
      document.body.classList.remove('admin-page');
      document.documentElement.classList.remove('admin-page');
    };
  }, []);

  return (
    <div className="admin-page min-h-screen bg-zinc-50 dark:bg-black flex" style={{ cursor: 'auto' }}>
      {/* Sidebar Navigation - Desktop Only */}
      <aside className="hidden md:flex flex-col w-64 fixed left-0 top-0 bottom-0 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 shadow-sm">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">A</div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Admin Panel</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Management System</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button onClick={() => setTab("projects")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${tab === "projects" ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
            Projects
          </button>
          <button onClick={() => setTab("profile")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${tab === "profile" ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            Profile
          </button>
          <button onClick={() => setTab("company")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${tab === "company" ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h3m10-12V5a2 2 0 00-2-2H8a2 2 0 00-2 2v2m12 0h1a2 2 0 012 2v8a2 2 0 01-2 2h-1M6 7h12M6 7v12M10 11h4" /></svg>
            Company Profile
          </button>
          <button onClick={() => setTab("timeline")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${tab === "timeline" ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Timeline
          </button>
          <button onClick={() => setTab("music")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${tab === "music" ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md" : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
            Music
          </button>
        </nav>
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
          <button onClick={() => { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; }} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:ml-64">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">Admin Dashboard</h1>
          <p className="text-zinc-600 dark:text-zinc-400">Manage your projects and profile settings</p>
        </div>

        {/* Mobile Tab Navigation */}
        <div className="md:hidden grid grid-cols-3 gap-2 mb-6">
          <button onClick={() => setTab("projects")} className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${tab === "projects" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}>Projects</button>
          <button onClick={() => setTab("profile")} className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${tab === "profile" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}>Profile</button>
          <button onClick={() => setTab("company")} className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${tab === "company" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}>Company</button>
          <button onClick={() => setTab("timeline")} className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${tab === "timeline" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}>Timeline</button>
          <button onClick={() => setTab("music")} className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${tab === "music" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-300 dark:border-zinc-700"}`}>Music</button>
        </div>

        {message && (
          <div className="mb-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800 dark:border-green-900/40 dark:bg-green-900/20 dark:text-green-200">{message}</div>
        )}

        {tab === "projects" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search projects..." className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <select value={filterPub} onChange={(e)=>setFilterPub(e.target.value)} className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">All Projects</option>
                  <option value="1">Published</option>
                  <option value="0">Unpublished</option>
                </select>
                <ProjectEditor onSave={upsertProject} upload={uploadFile} />
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="min-w-full text-sm divide-y divide-zinc-200 dark:divide-zinc-800">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Tags</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Link</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-200 dark:divide-zinc-800">
                  {projects.map(p => (
                    <tr key={p.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">{p.title}</td>
                      <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">{p.tags || "-"}</td>
                      <td className="px-6 py-4">
                        {p.link ? (
                          <a href={p.link} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                            Open <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          </a>
                        ) : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${p.is_published ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"}`}>
                          {p.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <ProjectEditor project={p} onSave={upsertProject} upload={uploadFile} />
                          <button onClick={()=>deleteProject(p.id)} className="px-3 py-1.5 rounded-lg border border-red-300 text-red-700 dark:border-red-900/40 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-medium">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {projects.length===0 && (
                    <tr><td className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400" colSpan={5}>{loading?"Loading projects...":"No projects found"}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "profile" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">Profile Settings</h2>
            <div className="space-y-8">
              {/* Basic Profile */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Name</label>
                  <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={profile.name || ""} onChange={(e)=>setProfile({ ...profile, name: e.target.value })} placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Role</label>
                  <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={profile.role || ""} onChange={(e)=>setProfile({ ...profile, role: e.target.value })} placeholder="Web Developer" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Bio</label>
                  <textarea className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" rows={4} value={profile.bio || ""} onChange={(e)=>setProfile({ ...profile, bio: e.target.value })} placeholder="Tell us about yourself" />
                </div>
                {/* Contact fields */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Email</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.email || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, email: e.target.value } })} placeholder="you@mail.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Phone</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.phone || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, phone: e.target.value } })} placeholder="+62..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">GitHub</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.github || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, github: e.target.value } })} placeholder="https://github.com/username" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">LinkedIn</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.linkedin || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, linkedin: e.target.value } })} placeholder="https://linkedin.com/in/..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Instagram</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.instagram || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, instagram: e.target.value } })} placeholder="https://instagram.com/..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Facebook</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.facebook || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, facebook: e.target.value } })} placeholder="https://facebook.com/..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Personal Website</label>
                    <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={contact.portfolio || ""} onChange={(e)=>setProfile({ ...profile, contact: { ...contact, portfolio: e.target.value } })} placeholder="https://your-site.com" />
                  </div>
                </div>

                {/* Avatar */}
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Profile Picture</label>
                  <div className="flex items-center gap-4">
                    <img 
                      src={contact.avatar_url || "/vercel.svg"} 
                      alt="avatar" 
                      className="w-16 h-16 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (target.src !== "/vercel.svg") target.src = "/vercel.svg";
                      }}
                    />
                    <div className="flex flex-col gap-2">
                      <label className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                        Upload
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden"
                          onChange={async (e)=>{
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const url = await uploadFile(f, 'avatars');
                              setProfile({ ...profile, contact: { ...contact, avatar_url: url } });
                              toast("Avatar uploaded!");
                            } catch (err: any) {
                              toast(err.message || "Upload failed");
                            }
                          }} 
                        />
                      </label>
                      <input 
                        className="w-64 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800" 
                        placeholder="https://..." 
                        value={contact.avatar_url || ""} 
                        onChange={(e)=>setProfile({ ...profile, contact: { ...contact, avatar_url: e.target.value } })} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Advanced JSON (optional) */}
              <div>
                <details>
                  <summary className="cursor-pointer text-sm font-medium text-zinc-700 dark:text-zinc-300">Advanced: Contact JSON</summary>
                  <div className="mt-3">
                    <textarea className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-mono dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" rows={6} value={JSON.stringify(profile.contact || {}, null, 2)} onChange={(e)=>{
                      try { setProfile({ ...profile, contact: JSON.parse(e.target.value || "{}") }); } catch {}
                    }} placeholder='{"email": "...", "github": "...", "linkedin": "..."}' />
                    <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">You can edit raw JSON here if needed.</p>
                  </div>
                </details>
              </div>
            </div>
            <div className="mt-8 flex justify-end">
              <button onClick={saveProfile} className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg transition-all hover:scale-105">Save Changes</button>
            </div>
          </div>
        )}

        {tab === "company" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">Company Profile</h2>
            <CompanyEditor profile={profile} setProfile={setProfile} uploadFile={uploadFile} />
            <div className="mt-8 flex justify-end">
              <button onClick={saveProfile} className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg transition-all hover:scale-105">Save Changes</button>
            </div>
          </div>
        )}

        {tab === "timeline" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">Timeline PKL</h2>
            <TimelineEditor timelines={timelines} setTimelines={setTimelines} uploadFile={uploadFile} baseUrl={baseUrl} getHeaders={getHeaders} toast={toast} fetchTimelines={fetchTimelines} />
          </div>
        )}

        {tab === "music" && (
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input value={musicSearch} onChange={(e)=>setMusicSearch(e.target.value)} placeholder="Search music..." className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <select value={musicFilterPub} onChange={(e)=>setMusicFilterPub(e.target.value)} className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">All Music</option>
                  <option value="1">Published</option>
                  <option value="0">Unpublished</option>
                </select>
                <MusicEditor onSave={upsertMusic} upload={uploadFile} toast={toast} />
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="min-w-full text-sm divide-y divide-zinc-200 dark:divide-zinc-800">
                <thead className="bg-zinc-50 dark:bg-zinc-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Artist</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Genre</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-zinc-900 divide-y divide-zinc-200 dark:divide-zinc-800">
                  {musics.map(m => (
                    <tr key={m.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-50">{m.title}</td>
                      <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">{m.artist || "-"}</td>
                      <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400">{m.duration || "-"}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${m.is_published ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"}`}>
                          {m.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <MusicEditor music={m} onSave={upsertMusic} upload={uploadFile} toast={toast} />
                          <button onClick={()=>deleteMusic(m.id)} className="px-3 py-1.5 rounded-lg border border-red-300 text-red-700 dark:border-red-900/40 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm font-medium">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {musics.length===0 && (
                    <tr><td className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400" colSpan={5}>{loading?"Loading music...":"No music found"}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function ProjectEditor({ project, onSave, upload }: { project?: Project, onSave: (p: Partial<Project> & { id?: number }) => Promise<void>, upload?: (file: File, folder: string)=>Promise<string> }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Project>>(project || { title: "", description: "", link: "", image_url: "", tags: "", is_published: true });
  useEffect(()=>{ setForm(project || { title: "", description: "", link: "", image_url: "", tags: "", is_published: true }); }, [project]);
  return (
    <>
      <button onClick={()=>setOpen(true)} className={`rounded-lg px-4 py-2 text-sm font-medium transition-all hover:scale-105 ${project ? "border border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300" : "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md hover:shadow-lg"}`}>
        {project ? "Edit" : "➕ Add Project"}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in" onClick={()=>setOpen(false)}>
          <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-2xl transform transition-all animate-in zoom-in-95" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{project ? "Edit Project" : "Add New Project"}</h3>
              <button onClick={()=>setOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Title</label>
                <input placeholder="Project title" className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.title || ""} onChange={(e)=>setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description</label>
                <textarea placeholder="Project description" rows={3} className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.description || ""} onChange={(e)=>setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Link</label>
                  <input placeholder="https://..." className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.link || ""} onChange={(e)=>setForm({ ...form, link: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Tags</label>
                  <input placeholder="comma separated" className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.tags || ""} onChange={(e)=>setForm({ ...form, tags: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Image</label>
                <div className="flex items-center gap-2">
                  {form.image_url ? (
                    <img 
                      src={form.image_url} 
                      alt="project" 
                      className="w-14 h-14 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : null}
                  <input placeholder="https://..." className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.image_url || ""} onChange={(e)=>setForm({ ...form, image_url: e.target.value })} />
                  {upload ? (
                    <label className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                      Upload
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden"
                        onChange={async (e)=>{
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            const url = await upload(f, 'projects');
                            setForm({ ...form, image_url: url });
                          } catch (err: any) {
                            alert(err.message || "Upload failed");
                          }
                        }} 
                      />
                    </label>
                  ) : null}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input type="checkbox" checked={!!form.is_published} onChange={(e)=>setForm({ ...form, is_published: e.target.checked })} className="rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
                <span>Publish this project</span>
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={()=>setOpen(false)} className="rounded-lg border border-zinc-300 px-6 py-2.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">Cancel</button>
              <button onClick={async()=>{ await onSave({ ...form, id: project?.id }); setOpen(false); }} className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg transition-all hover:scale-105">Save Project</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function CompanyEditor({ profile, setProfile, uploadFile }: { profile: Profile, setProfile: (p: Profile) => void, uploadFile: (file: File, folder: string) => Promise<string> }) {
  const contact = profile.contact || {};
  const company = contact.company || {};
  function setCompanyField(key: string, value: any) {
    const next = { ...(profile.contact || {}), company: { ...(company || {}), [key]: value } };
    setProfile({ ...profile, contact: next });
  }
  function parseList(value: string) {
    return value.split(",").map(s=>s.trim()).filter(Boolean);
  }
  function listToString(list?: any[]) { return Array.isArray(list) ? list.join(", ") : ""; }
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
      <h3 className="text-lg font-semibold mb-4">Company Profile</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Company Name</label>
          <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.name || ""} onChange={(e)=>setCompanyField("name", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Website</label>
          <input placeholder="https://..." className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.website || ""} onChange={(e)=>setCompanyField("website", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Email</label>
          <input type="email" className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.email || ""} onChange={(e)=>setCompanyField("email", e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Phone</label>
          <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.phone || ""} onChange={(e)=>setCompanyField("phone", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Address</label>
          <input className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.address || ""} onChange={(e)=>setCompanyField("address", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description</label>
          <textarea rows={3} className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.description || ""} onChange={(e)=>setCompanyField("description", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Google Maps URL</label>
          <input placeholder="https://maps.google.com/..." className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={company.location_map_url || ""} onChange={(e)=>setCompanyField("location_map_url", e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Services</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {Array.isArray(company.services) && company.services.length > 0 ? (
              company.services.map((service: string, idx: number) => (
                <span key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm font-medium">
                  {service}
                  <button 
                    type="button"
                    onClick={() => {
                      const filtered = company.services.filter((_: string, i: number) => i !== idx);
                      setCompanyField("services", filtered);
                    }}
                    className="hover:text-blue-600 dark:hover:text-blue-200 transition-colors"
                  >
                    ×
                  </button>
                </span>
              ))
            ) : (
              <span className="text-sm text-zinc-500 dark:text-zinc-400">No services added yet</span>
            )}
          </div>
          <div className="flex gap-2">
            <input 
              type="text"
              placeholder="Enter service name"
              className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  e.preventDefault();
                  const newService = e.currentTarget.value.trim();
                  const current = Array.isArray(company.services) ? company.services : [];
                  if (!current.includes(newService)) {
                    setCompanyField("services", [...current, newService]);
                    e.currentTarget.value = '';
                  }
                }
              }}
            />
            <button
              type="button"
              onClick={(e) => {
                const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                const value = input?.value.trim();
                if (value) {
                  const current = Array.isArray(company.services) ? company.services : [];
                  if (!current.includes(value)) {
                    setCompanyField("services", [...current, value]);
                    input.value = '';
                  }
                }
              }}
              className="px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">Subsidiaries</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {Array.isArray(company.subsidiaries) && company.subsidiaries.length > 0 ? (
              company.subsidiaries.map((subsidiary: string, idx: number) => (
                <span key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 text-sm font-medium">
                  {subsidiary}
                  <button 
                    type="button"
                    onClick={() => {
                      const filtered = company.subsidiaries.filter((_: string, i: number) => i !== idx);
                      setCompanyField("subsidiaries", filtered);
                    }}
                    className="hover:text-purple-600 dark:hover:text-purple-200 transition-colors"
                  >
                    ×
                  </button>
                </span>
              ))
            ) : (
              <span className="text-sm text-zinc-500 dark:text-zinc-400">No subsidiaries added yet</span>
            )}
          </div>
          <div className="flex gap-2">
            <input 
              type="text"
              placeholder="Enter subsidiary name"
              className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" 
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                  e.preventDefault();
                  const newSubsidiary = e.currentTarget.value.trim();
                  const current = Array.isArray(company.subsidiaries) ? company.subsidiaries : [];
                  if (!current.includes(newSubsidiary)) {
                    setCompanyField("subsidiaries", [...current, newSubsidiary]);
                    e.currentTarget.value = '';
                  }
                }
              }}
            />
            <button
              type="button"
              onClick={(e) => {
                const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                const value = input?.value.trim();
                if (value) {
                  const current = Array.isArray(company.subsidiaries) ? company.subsidiaries : [];
                  if (!current.includes(value)) {
                    setCompanyField("subsidiaries", [...current, value]);
                    input.value = '';
                  }
                }
              }}
              className="px-4 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors"
            >
              Add
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Images (comma separated URLs)</label>
          <input placeholder="https://... , https://..." className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={listToString(company.images)} onChange={(e)=>setCompanyField("images", parseList(e.target.value))} />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Upload Images</label>
          <label className="block rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
            Choose Files (Multiple)
            <input 
              type="file" 
              accept="image/*" 
              multiple 
              className="hidden"
              onChange={async (e)=>{
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;
                const urls: string[] = [];
                for (const f of files) {
                  try { 
                    urls.push(await uploadFile(f, 'company'));
                  } catch (err: any) {
                    console.error("Upload failed:", err);
                  }
                }
                if (urls.length > 0) {
                  const merged = [...(Array.isArray(company.images)?company.images:[]), ...urls.filter(Boolean)];
                  setCompanyField('images', merged);
                  (window as any).toast?.(`${urls.length} image(s) uploaded`);
                }
              }} 
            />
          </label>
          {company.images && Array.isArray(company.images) && company.images.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {company.images.map((img: string, i: number) => (
                <div key={i} className="relative">
                  <img 
                    src={img} 
                    alt={`Company ${i+1}`} 
                    className="w-full h-20 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                  <button 
                    onClick={() => {
                      const filtered = company.images.filter((_: string, idx: number) => idx !== i);
                      setCompanyField('images', filtered);
                    }}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type TimelineItem = { id?: number; date: string | null; date_end: string | null; title: string; description?: string; image_url?: string; order?: number };
function TimelineEditor({ 
  timelines, 
  setTimelines, 
  uploadFile, 
  baseUrl, 
  getHeaders, 
  toast, 
  fetchTimelines 
}: { 
  timelines: TimelineItem[];
  setTimelines: (t: TimelineItem[]) => void;
  uploadFile: (file: File, folder: string) => Promise<string>;
  baseUrl: string;
  getHeaders: () => HeadersInit;
  toast: (msg: string) => void;
  fetchTimelines: () => Promise<void>;
}) {
  async function saveTimeline(item: TimelineItem, index: number) {
    try {
      if (!item.title || item.title.trim() === '') {
        toast("Title harus diisi");
        return;
      }
      
      // Prepare data: convert empty strings to null, exclude id from payload
      const payload: any = {
        title: item.title.trim(),
        description: item.description?.trim() || null,
        image_url: item.image_url?.trim() || null,
        date: item.date && item.date.trim() !== '' ? item.date : null,
        date_end: item.date_end && item.date_end.trim() !== '' ? item.date_end : null,
        order: item.order ?? timelines.length,
      };
      
      if (item.id) {
        // Update existing
        const res = await fetch(`${baseUrl}/api/timelines/${item.id}`, {
          method: "PUT",
          headers: getHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const errorMsg = data?.error || data?.message || Object.values(data?.errors || {}).flat().join(', ') || "Failed to update";
          throw new Error(errorMsg);
        }
        toast("Timeline updated");
      } else {
        // Create new
        const res = await fetch(`${baseUrl}/api/timelines`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const errorMsg = data?.error || data?.message || Object.values(data?.errors || {}).flat().join(', ') || "Failed to create";
          throw new Error(errorMsg);
        }
        toast("Timeline created");
      }
      await fetchTimelines();
    } catch (err: any) {
      toast(err.message || "Failed to save");
    }
  }

  async function deleteTimeline(id: number) {
    if (!confirm("Delete this timeline item?")) return;
    try {
      const res = await fetch(`${baseUrl}/api/timelines/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });
      if (res.status === 401) { localStorage.removeItem("admin_token"); window.location.href = "/admin/login"; return; }
      if (!res.ok) throw new Error("Failed to delete");
      toast("Timeline deleted");
      await fetchTimelines();
    } catch (err: any) {
      toast(err.message || "Failed to delete");
    }
  }

  function updateItem(index: number, patch: Partial<TimelineItem>) {
    const next = timelines.map((it, i)=> i===index ? { ...it, ...patch } : it);
    setTimelines(next);
  }

  function addItem() {
    const newItem: TimelineItem = { date: null, date_end: null, title: "", description: "", order: timelines.length };
    setTimelines([...timelines, newItem]);
  }

  function removeItem(index: number) {
    const item = timelines[index];
    if (item.id) {
      deleteTimeline(item.id);
    } else {
      setTimelines(timelines.filter((_, i) => i !== index));
    }
  }
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Timeline PKL</h3>
        <button onClick={addItem} className="rounded-lg px-3 py-1.5 text-sm font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">Add Item</button>
      </div>
      <div className="space-y-4">
        {timelines.length===0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No items. Click "Add Item" to create one.</p>
        )}
        {timelines.map((it, idx)=> (
          <div key={it.id || `new-${idx}`} className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h4 className="font-semibold text-zinc-900 dark:text-zinc-50">Timeline ke-{idx + 1}</h4>
              <button 
                onClick={() => saveTimeline(it, idx)} 
                className="rounded-lg px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg transition-all hover:scale-105"
              >
                {it.id ? "Update" : "Save"}
              </button>
            </div>
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Tanggal Mulai</label>
                <input type="date" className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={it.date || ""} onChange={(e)=>updateItem(idx, { date: e.target.value })} />
              </div>
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Tanggal Selesai</label>
                <input type="date" className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={it.date_end || ""} onChange={(e)=>updateItem(idx, { date_end: e.target.value })} />
              </div>
              <div className="md:col-span-5">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Title</label>
                <input className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={it.title} onChange={(e)=>updateItem(idx, { title: e.target.value })} />
              </div>
              <div className="md:col-span-1 flex items-end justify-end">
                <button onClick={()=>removeItem(idx)} className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 dark:border-red-900/40 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20">Remove</button>
              </div>
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Description</label>
              <textarea rows={2} className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={it.description || ""} onChange={(e)=>updateItem(idx, { description: e.target.value })} />
            </div>
            <div className="mt-3">
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">Image</label>
              <div className="flex items-center gap-3">
                {it.image_url ? (
                  <img 
                    src={it.image_url} 
                    alt="timeline" 
                    className="w-14 h-14 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : null}
                <label className="rounded-lg border border-zinc-300 px-3 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                  Upload
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden"
                    onChange={async (e)=>{
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const url = await uploadFile(f, 'timeline');
                        updateItem(idx, { image_url: url });
                      } catch (err: any) {
                        alert(err.message || "Upload failed");
                      }
                    }} 
                  />
                </label>
                <input className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-800" placeholder="https://..." value={it.image_url || ''} onChange={(e)=>updateItem(idx, { image_url: e.target.value })} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MusicEditor({ music, onSave, upload, toast }: { music?: Music, onSave: (m: Partial<Music> & { id?: number }) => Promise<void>, upload?: (file: File, folder: string)=>Promise<string>, toast?: (msg: string) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<Music>>(music || { title: "", artist: "", description: "", file_url: "", cover_image_url: "", duration: "", is_published: true });
  useEffect(()=>{ setForm(music || { title: "", artist: "", description: "", file_url: "", cover_image_url: "", duration: "", is_published: true }); }, [music]);

  // Function to get audio duration
  const getAudioDuration = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const audio = new Audio();
      const url = URL.createObjectURL(file);
      audio.src = url;
      audio.addEventListener('loadedmetadata', () => {
        const duration = audio.duration;
        const minutes = Math.floor(duration / 60);
        const seconds = Math.floor(duration % 60);
        const formatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        URL.revokeObjectURL(url);
        resolve(formatted);
      });
      audio.addEventListener('error', () => {
        URL.revokeObjectURL(url);
        resolve(""); // Return empty if can't get duration
      });
    });
  };
  return (
    <>
      <button onClick={()=>setOpen(true)} className={`rounded-lg px-4 py-2 text-sm font-medium transition-all hover:scale-105 ${music ? "border border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300" : "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md hover:shadow-lg"}`}>
        {music ? "Edit" : "➕ Add Music"}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in" onClick={()=>setOpen(false)}>
          <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-2xl transform transition-all animate-in zoom-in-95 max-h-[90vh] overflow-y-auto" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">{music ? "Edit Music" : "Add New Music"}</h3>
              <button onClick={()=>setOpen(false)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="grid gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Title *</label>
                <input placeholder="Music title" className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.title || ""} onChange={(e)=>setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Artist</label>
                <input placeholder="Artist name" className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.artist || ""} onChange={(e)=>setForm({ ...form, artist: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description</label>
                <textarea placeholder="Music description" rows={3} className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.description || ""} onChange={(e)=>setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Music File URL *</label>
                <div className="flex items-center gap-2">
                  <input placeholder="https://..." className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.file_url || ""} onChange={(e)=>setForm({ ...form, file_url: e.target.value })} />
                  {upload ? (
                    <label className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                      Upload
                      <input 
                        type="file" 
                        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm" 
                        className="hidden"
                        onChange={async (e)=>{
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            // Check file size (50MB max)
                            const maxSize = 50 * 1024 * 1024; // 50MB in bytes
                            if (f.size > maxSize) {
                              alert(`File too large. Maximum size is 50MB. Your file is ${(f.size / 1024 / 1024).toFixed(2)}MB`);
                              return;
                            }
                            // Check file type
                            const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac', 'audio/flac', 'audio/webm'];
                            const allowedExtensions = /\.(mp3|wav|ogg|m4a|aac|flac|webm)$/i;
                            if (!allowedTypes.includes(f.type) && !f.name.match(allowedExtensions)) {
                              if (toast) {
                                toast("Invalid file type. Please upload MP3, WAV, OGG, M4A, AAC, FLAC, or WEBM files.");
                              } else {
                                alert("Invalid file type. Please upload MP3, WAV, OGG, M4A, AAC, FLAC, or WEBM files.");
                              }
                              return;
                            }
                            
                            // Get duration from audio file
                            const duration = await getAudioDuration(f);
                            
                            // Upload file
                            const url = await upload(f, 'music');
                            setForm({ ...form, file_url: url, duration: duration || form.duration });
                            if (toast) {
                              toast("Music file uploaded successfully!" + (duration ? ` Duration: ${duration}` : ""));
                            } else {
                              alert("Music file uploaded successfully!" + (duration ? ` Duration: ${duration}` : ""));
                            }
                          } catch (err: any) {
                            const errorMsg = err.message || "Upload failed";
                            if (toast) {
                              toast(errorMsg);
                            } else {
                              alert(errorMsg);
                            }
                            console.error("Upload error:", err);
                          }
                        }} 
                      />
                    </label>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Upload audio file (MP3, WAV, etc.) or paste URL</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Cover Image</label>
                <div className="flex items-center gap-2">
                  {form.cover_image_url ? (
                    <img 
                      src={form.cover_image_url} 
                      alt="cover" 
                      className="w-14 h-14 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  ) : null}
                  <input placeholder="https://..." className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500" value={form.cover_image_url || ""} onChange={(e)=>setForm({ ...form, cover_image_url: e.target.value })} />
                  {upload ? (
                    <label className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
                      Upload
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden"
                        onChange={async (e)=>{
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            const url = await upload(f, 'music-covers');
                            setForm({ ...form, cover_image_url: url });
                            if (toast) {
                              toast("Cover image uploaded successfully!");
                            } else {
                              alert("Cover image uploaded successfully!");
                            }
                          } catch (err: any) {
                            const errorMsg = err.message || "Upload failed";
                            if (toast) {
                              toast(errorMsg);
                            } else {
                              alert(errorMsg);
                            }
                            console.error("Upload error:", err);
                          }
                        }} 
                      />
                    </label>
                  ) : null}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Duration</label>
                <input placeholder="Auto-detected from file (e.g. 3:45)" className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-900/50 focus:outline-none cursor-not-allowed" value={form.duration || ""} readOnly />
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Duration will be automatically detected when you upload a music file</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={()=>setOpen(false)} className="rounded-lg border border-zinc-300 px-6 py-2.5 text-sm font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors">Cancel</button>
              <button onClick={async()=>{ await onSave({ ...form, id: music?.id }); setOpen(false); }} className="rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-2.5 text-sm font-medium text-white hover:shadow-lg transition-all hover:scale-105">Save Music</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
