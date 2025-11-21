import Image from "next/image";
import { ImageWithFallback } from "./components/ImageWithFallback";
import { ThreeBackground } from "./components/ThreeBackground";
import { BackgroundDimmer } from "./components/BackgroundDimmer";
import { GridOverlay } from "./components/GridOverlay";
import { RetroOverlay } from "./components/RetroOverlay";
import { MusicPlayer } from "./components/MusicPlayer";
import { CompanyCarousel } from "./components/CompanyCarousel";
import { Navbar } from "./components/Navbar";
import { ClientWrapper, FadeInSection, StaggerChildren, StaggerItem } from "./components/ClientWrapper";

type Project = {
  id: number;
  title: string;
  description?: string | null;
  link?: string | null;
  image_url?: string | null;
  tags?: string | null;
  is_published: boolean | number;
};

type Profile = {
  id: number;
  name?: string | null;
  role?: string | null;
  bio?: string | null;
  contact?: Record<string, any> | null;
};

async function getProjects(): Promise<Project[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  try {
    const res = await fetch(`${baseUrl}/api/projects?is_published=1`, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      console.error('Failed to fetch projects:', res.status, res.statusText);
      return [];
    }

    const projects = await res.json();
    if (!Array.isArray(projects)) {
      console.error('Projects response is not an array:', projects);
      return [];
    }
    
    const publishedProjects = projects.filter((p: Project) => {
      const isPublished = p.is_published;
      return isPublished === true || isPublished === 1;
    });
    return publishedProjects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    return [];
  }
}

type TimelineItem = {
  id: number;
  date: string | null;
  date_end: string | null;
  title: string;
  description?: string | null;
  image_url?: string | null;
  order: number;
};

async function getProfile(): Promise<Profile | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const res = await fetch(`${baseUrl}/api/profile`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return null;
  return res.json();
}

async function getTimelines(): Promise<TimelineItem[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const res = await fetch(`${baseUrl}/api/timelines`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function Home() {
  const [projects, profile, timelines] = await Promise.all([getProjects(), getProfile(), getTimelines()]);
  const contact = profile?.contact || {};
  const company = contact?.company || {};
  const services: string[] = Array.isArray(company.services) ? company.services : [];
  const subsidiaries: string[] = Array.isArray(company.subsidiaries) ? company.subsidiaries : [];
  const images: string[] = Array.isArray(company.images) ? company.images : [];

  const techStack = Array.from(
    new Set(
      projects
        .flatMap((p) => (p.tags ? p.tags.split(',') : []))
        .map((t) => t.trim())
        .filter(Boolean)
    )
  ).slice(0, 20);

  return (
    <ClientWrapper>
      <ThreeBackground />
      <BackgroundDimmer />
      <GridOverlay />
      <RetroOverlay />
      <MusicPlayer />
      
      <div className="relative min-h-screen z-10 pr-0 lg:pr-80">
        {/* Minimal Header */}
        <header className="fixed top-0 left-0 right-0 lg:right-80 z-50 glass-header">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border border-white/20 flex items-center justify-center text-xs font-light tracking-wider pixel-numbers">P</div>
                <span className="text-xs font-light tracking-widest uppercase pixel-text">Portfolio</span>
              </div>
              <div className="flex items-center gap-6">
                <Navbar />
                <a 
                  href="/admin/login" 
                  className="text-xs font-light tracking-wider uppercase text-white/60 hover:text-white transition-colors duration-300 pixel-text"
                >
                  Admin
                </a>
              </div>
            </div>
          </div>
        </header>

        <main className="relative pt-16 max-w-7xl mx-auto">
          {/* Hero Section with Parallax */}
          <section id="home" className="min-h-screen flex items-center justify-center px-6 sm:px-8 lg:px-12 py-24 relative overflow-hidden">
            {/* Parallax Background Elements */}
            <div className="absolute inset-0 pointer-events-none">
              <div 
                data-scroll-speed="0.3" 
                className="absolute top-20 left-10 w-64 h-64 border border-white/5 rounded-full"
              />
              <div 
                data-scroll-speed="0.5" 
                className="absolute bottom-40 right-20 w-96 h-96 border border-white/5"
              />
            </div>

            <div className="max-w-7xl w-full relative z-10">
              <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-16 items-center">
                <div data-scroll-fade>
                  <div className="space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-5xl sm:text-6xl lg:text-8xl font-light tracking-tight leading-none">
                      {profile?.name || "Portfolio"}
                    </h1>
                    {profile?.role && (
                      <p className="text-lg sm:text-xl font-light text-white/60 tracking-wide uppercase pixel-text">
                        {profile.role}
                      </p>
                    )}
                  </div>
                  {profile?.bio && (
                    <p className="text-base sm:text-lg font-light text-white/70 leading-relaxed max-w-xl">
                      {profile.bio}
                    </p>
                  )}
                  
                  {/* Social Links - Minimal */}
                  <div className="flex flex-wrap gap-4 pt-4">
                    {contact?.email && (
                      <a 
                        href={`mailto:${contact.email}`}
                        className="group flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors duration-300 pixel-text"
                      >
                        <span className="w-px h-4 bg-white/20 group-hover:bg-white/40 transition-colors"></span>
                        Email
                      </a>
                    )}
                    {contact?.github && (
                      <a 
                        href={contact.github} 
                        target="_blank" 
                        rel="noreferrer"
                        className="group flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors duration-300 pixel-text"
                      >
                        <span className="w-px h-4 bg-white/20 group-hover:bg-white/40 transition-colors"></span>
                        GitHub
                      </a>
                    )}
                    {contact?.linkedin && (
                      <a 
                        href={contact.linkedin} 
                        target="_blank" 
                        rel="noreferrer"
                        className="group flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors duration-300 pixel-text"
                      >
                        <span className="w-px h-4 bg-white/20 group-hover:bg-white/40 transition-colors"></span>
                        LinkedIn
                      </a>
                    )}
                    {contact?.portfolio && (
                      <a 
                        href={contact.portfolio} 
                        target="_blank" 
                        rel="noreferrer"
                        className="group flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors duration-300 pixel-text"
                      >
                        <span className="w-px h-4 bg-white/20 group-hover:bg-white/40 transition-colors"></span>
                        Website
                      </a>
                    )}
                  </div>
                  </div>
                </div>
                
                {/* Avatar with Parallax */}
                <div className="justify-self-center lg:justify-self-end" data-scroll-speed="0.2">
                  <div className="relative w-48 h-48 sm:w-64 sm:h-64 lg:w-80 lg:h-80 glass-card p-2" data-scroll-scale>
                  {contact?.avatar_url ? (
                    <ImageWithFallback 
                      src={contact.avatar_url} 
                      alt="Avatar" 
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <div className="w-full h-full rounded-md flex items-center justify-center bg-black/50">
                      <span className="text-4xl font-light text-white/20">P</span>
                    </div>
                  )}
                  </div>
                </div>
              </div>

              {/* Scroll Indicator */}
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2" data-scroll-fade>
                <span className="text-xs font-light text-white/40 uppercase tracking-widest pixel-text">Scroll</span>
                <div className="w-px h-16 bg-gradient-to-b from-white/40 to-transparent"></div>
              </div>
            </div>
          </section>

          {/* Company Profile Section */}
          {(company.name || company.description || services.length > 0 || images.length > 0) && (
            <section id="company" className="py-32 px-6 sm:px-8 lg:px-12 border-t border-white/5 relative overflow-hidden">
              {/* Parallax Decoration */}
              <div 
                data-scroll-speed="0.4" 
                className="absolute top-20 right-0 w-72 h-72 border border-white/5"
              />
              
              <div className="max-w-7xl mx-auto relative z-10">
                <div className="mb-16" data-scroll-fade>
                  <span className="text-xs font-light uppercase tracking-widest text-white/40 pixel-text">Company</span>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light mt-4 tracking-tight">
                    {company.name || "Company Profile"}
                  </h2>
                </div>

                {/* Company Images Carousel */}
                {images.length > 0 && (
                  <CompanyCarousel images={images} />
                )}

                <div className="mt-16 max-w-4xl" data-scroll-fade>
                  {company.description && (
                    <p className="text-base sm:text-lg font-light text-white/70 leading-relaxed mb-12">
                      {company.description}
                    </p>
                  )}
                  
                  {/* Contact and Address - Side by Side */}
                  <div className="grid md:grid-cols-2 gap-8 mb-12">
                    {/* Contact Info */}
                    {(company.whatsapp || company.phone || company.instagram || company.website || company.email) && (
                      <div className="space-y-8 glass-section p-6">
                        <span className="text-xs font-light uppercase tracking-widest text-white/40 pixel-text">Contact</span>
                        <div className="space-y-6">
                          {(company.whatsapp || company.phone) && (
                            <div className="flex items-start gap-4">
                              <span className="text-xs font-light uppercase tracking-wider text-white/40 w-20 flex-shrink-0 pixel-text">Phone</span>
                              <a 
                                href={`https://wa.me/${(company.whatsapp || company.phone)?.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-light text-white/60 hover:text-white transition-colors"
                              >
                                {company.whatsapp || company.phone}
                              </a>
                            </div>
                          )}
                          {company.instagram && (
                            <div className="flex items-start gap-4">
                              <span className="text-xs font-light uppercase tracking-wider text-white/40 w-20 flex-shrink-0 pixel-text">Instagram</span>
                              <a 
                                href={`https://instagram.com/${company.instagram.replace('@', '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-light text-white/60 hover:text-white transition-colors"
                              >
                                {company.instagram.startsWith('@') ? company.instagram : `@${company.instagram}`}
                              </a>
                            </div>
                          )}
                          {company.website && (
                            <div className="flex items-start gap-4">
                              <span className="text-xs font-light uppercase tracking-wider text-white/40 w-20 flex-shrink-0 pixel-text">Website</span>
                              <a 
                                href={company.website}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-light text-white/60 hover:text-white transition-colors break-all"
                              >
                                {company.website}
                              </a>
                            </div>
                          )}
                          {company.email && (
                            <div className="flex items-start gap-4">
                              <span className="text-xs font-light uppercase tracking-wider text-white/40 w-20 flex-shrink-0 pixel-text">Email</span>
                              <a 
                                href={`mailto:${company.email}`}
                                className="text-sm font-light text-white/60 hover:text-white transition-colors break-all"
                              >
                                {company.email}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Address */}
                    {company.address && (
                      <div className="glass-section p-6">
                        <span className="text-xs font-light uppercase tracking-widest text-white/40 block mb-6 pixel-text">Address</span>
                        <p className="text-sm font-light text-white/60 mb-6 whitespace-pre-line">{company.address}</p>
                        {company.location_map_url && (
                          <a 
                            href={company.location_map_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors"
                          >
                            <span>View Location</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                            </svg>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Services and Subsidiaries - Side by Side */}
                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Services */}
                    {services.length > 0 && (
                      <div className="glass-section p-6">
                        <span className="text-xs font-light uppercase tracking-widest text-white/40 block mb-6 pixel-text">Services</span>
                        <div className="flex flex-wrap gap-3">
                          {services.map((s, i) => (
                            <span 
                              key={i} 
                              className="text-xs font-light uppercase tracking-wider text-white/50 glass px-4 py-2 pixel-text hover:bg-white/10 transition-colors"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Subsidiaries */}
                    {subsidiaries.length > 0 && (
                      <div className="glass-section p-6">
                        <span className="text-xs font-light uppercase tracking-widest text-white/40 block mb-6 pixel-text">Subsidiaries</span>
                        <ul className="space-y-2">
                          {subsidiaries.map((s, i) => (
                            <li key={i} className="text-sm font-light text-white/60">— {s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Projects Section */}
          <section id="projects" className="py-32 px-6 sm:px-8 lg:px-12 border-t border-white/5 relative overflow-hidden">
            {/* Large Background Text */}
            <div 
              data-scroll-speed="0.3" 
              className="absolute top-32 left-1/2 -translate-x-1/2 text-[12rem] font-light text-white/[0.02] pointer-events-none whitespace-nowrap"
            >
              PROJECTS
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
              <div className="mb-20" data-scroll-fade>
                <span className="text-xs font-light uppercase tracking-widest text-white/40 pixel-text">Work</span>
                <div className="flex items-baseline justify-between mt-4">
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight">Projects</h2>
                  <span className="text-xs font-light text-white/40 pixel-numbers">{projects.length} projects</span>
                </div>
              </div>

              {projects.length === 0 ? (
                <div className="text-center py-32" data-scroll-fade>
                  <p className="text-sm font-light text-white/40">No projects yet.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-12">
                  {projects.map((p, idx) => (
                    <article key={p.id} className="group glass-card p-4" data-scroll-fade>
                      <div className="relative aspect-video mb-6 overflow-hidden rounded-md group-hover:shadow-lg group-hover:shadow-white/10 transition-shadow duration-500">
                        {p.image_url ? (
                          <ImageWithFallback 
                            src={p.image_url} 
                            alt={p.title} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                          />
                        ) : (
                          <div className="w-full h-full bg-black flex items-center justify-center">
                            <span className="text-white/10 text-2xl font-light">P</span>
                          </div>
                        )}
                        {/* Overlay on hover */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                          <span className="text-xs font-light uppercase tracking-widest text-white pixel-text">View</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-xl sm:text-2xl font-light tracking-tight group-hover:text-white/80 transition-colors">
                          {p.title}
                        </h3>
                        {p.description && (
                          <p className="text-sm font-light text-white/60 leading-relaxed line-clamp-2">
                            {p.description}
                          </p>
                        )}
                        {p.tags && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            {p.tags.split(',').slice(0, 3).map((tag, i) => (
                              <span 
                                key={i} 
                                className="text-xs font-light uppercase tracking-wider text-white/40 glass px-3 py-1 pixel-text hover:bg-white/10 hover:text-white/60 transition-all"
                              >
                                {tag.trim()}
                              </span>
                            ))}
                          </div>
                        )}
                        {p.link && (
                          <a 
                            href={p.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-light uppercase tracking-wider text-white/50 hover:text-white transition-colors pt-2 pixel-text group/link"
                          >
                            <span>View Project</span>
                            <svg className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Tech Stack */}
          {techStack.length > 0 && (
            <section id="tech-stack" className="py-32 px-6 sm:px-8 lg:px-12 border-t border-white/5 relative overflow-hidden">
              <div 
                data-scroll-speed="0.2" 
                className="absolute bottom-20 left-10 w-96 h-96 border border-white/5 rounded-full"
              />
              
              <div className="max-w-7xl mx-auto relative z-10">
                <div className="mb-12" data-scroll-fade>
                  <span className="text-xs font-light uppercase tracking-widest text-white/40 block pixel-text">Technologies</span>
                  <h2 className="text-4xl sm:text-5xl font-light mt-4 tracking-tight">Tech Stack</h2>
                </div>
                
                <div className="flex flex-wrap gap-4" data-scroll-reveal>
                  {techStack.map((t, i) => (
                    <span 
                      key={t} 
                      className="text-xs sm:text-sm font-light uppercase tracking-wider text-white/50 glass px-6 py-3 pixel-text hover:bg-white/10 hover:text-white transition-all duration-300 hover:scale-105"
                      style={{ animationDelay: `${i * 50}ms` }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Timeline */}
          {timelines.length > 0 && (
            <section id="timeline" className="py-32 px-6 sm:px-8 lg:px-12 border-t border-white/5 relative overflow-hidden">
              {/* Vertical line decoration */}
              <div 
                data-scroll-speed="0.3"
                className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/10 to-transparent"
              />
              
              <div className="max-w-7xl mx-auto relative z-10">
                <div className="mb-20" data-scroll-fade>
                  <span className="text-xs font-light uppercase tracking-widest text-white/40 block pixel-text">Experience</span>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight mt-4">Timeline</h2>
                </div>
                
                <div className="space-y-16">
                  {timelines.map((item, idx) => (
                    <div key={item.id} className="flex gap-12 relative" data-scroll-fade>
                      {/* Date */}
                      <div className="flex-shrink-0 w-32">
                        <div className="glass px-4 py-2 text-xs font-light uppercase tracking-wider text-white/40 pixel-numbers sticky top-24 inline-block">
                          {item.date ? (
                            item.date_end 
                              ? `${new Date(item.date).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })} — ${new Date(item.date_end).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}`
                              : new Date(item.date).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
                          ) : null}
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 space-y-6 pb-16 border-b border-white/5 last:border-0 glass-section p-6">
                        <h4 className="text-2xl sm:text-3xl font-light tracking-tight">{item.title}</h4>
                        {item.description && (
                          <p className="text-sm sm:text-base font-light text-white/60 leading-relaxed max-w-2xl">{item.description}</p>
                        )}
                        {item.image_url && (
                          <div className="mt-8 max-w-2xl glass-card p-2 overflow-hidden" data-scroll-scale>
                            <ImageWithFallback 
                              src={item.image_url} 
                              alt={item.title} 
                              className="w-full h-80 object-cover rounded-md hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className="py-24 px-6 sm:px-8 lg:px-12 border-t border-white/5 relative overflow-hidden">
            <div 
              data-scroll-speed="0.2" 
              className="absolute top-0 left-0 w-full h-full border-t border-white/5 pointer-events-none"
            />
            
            <div className="max-w-7xl mx-auto text-center relative z-10" data-scroll-fade>
              <div className="mb-6">
                <div className="w-12 h-12 glass mx-auto flex items-center justify-center text-sm font-light tracking-wider pixel-numbers">
                  P
                </div>
              </div>
              <p className="text-xs font-light text-white/40 uppercase tracking-widest pixel-text">
                © {new Date().getFullYear()} Portfolio · Made with Three.js & GSAP
              </p>
            </div>
          </footer>
        </main>
      </div>
    </ClientWrapper>
  );
}
