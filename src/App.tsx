import { useEffect, useMemo, useState } from "react";

type Media = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: "movie" | "tv";
  genre_ids?: number[];
};

const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const API = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/w500";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";

function label(item: Media) {
  return item.title || item.name || "Untitled";
}
function year(item: Media) {
  const date = item.release_date || item.first_air_date || "";
  return date ? date.slice(0, 4) : "—";
}

async function tmdb<T>(path: string): Promise<T> {
  if (!API_KEY) throw new Error("Add your TMDB API Key (v3) in Vercel Environment Variables.");
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${API}${path}${separator}api_key=${encodeURIComponent(API_KEY)}&language=en-US`);
  if (!response.ok) throw new Error(`TMDB request failed (${response.status}). Check your API key and try again.`);
  return response.json() as Promise<T>;
}

function PosterCard({ item, onOpen }: { item: Media; onOpen: (item: Media) => void }) {
  return (
    <button className="poster-card" onClick={() => onOpen(item)} aria-label={`Open ${label(item)}`}>
      <div className="poster-wrap">
        {item.poster_path ? <img src={`${IMG}${item.poster_path}`} alt="" loading="lazy" /> : <div className="no-poster">CINEVAULT</div>}
        <span className="rating">★ {item.vote_average ? item.vote_average.toFixed(1) : "—"}</span>
      </div>
      <strong>{label(item)}</strong>
      <small>{year(item)} · {item.media_type === "tv" ? "Series" : "Movie"}</small>
    </button>
  );
}

export default function App() {
  const [trending, setTrending] = useState<Media[]>([]);
  const [movies, setMovies] = useState<Media[]>([]);
  const [series, setSeries] = useState<Media[]>([]);
  const [anime, setAnime] = useState<Media[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Media[]>([]);
  const [active, setActive] = useState<Media | null>(null);
  const [details, setDetails] = useState<any>(null);
  const [watchlist, setWatchlist] = useState<Media[]>(() => {
    try { return JSON.parse(localStorage.getItem("cinevault-watchlist") || "[]") as Media[]; }
    catch { return []; }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([
      tmdb<{ results: Media[] }>("/trending/all/week"),
      tmdb<{ results: Media[] }>("/movie/popular"),
      tmdb<{ results: Media[] }>("/tv/popular"),
      tmdb<{ results: Media[] }>("/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc")
    ]).then(([t, m, s, a]) => {
      if (!alive) return;
      setTrending(t.results || []);
      setMovies((m.results || []).map(x => ({ ...x, media_type: "movie" })));
      setSeries((s.results || []).map(x => ({ ...x, media_type: "tv" })));
      setAnime((a.results || []).map(x => ({ ...x, media_type: "tv" })));
    }).catch(e => alive && setError(e instanceof Error ? e.message : "Could not load titles."))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    localStorage.setItem("cinevault-watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    if (!active) { setDetails(null); return; }
    const type = active.media_type || (active.name ? "tv" : "movie");
    tmdb<any>(`/${type}/${active.id}`).then(setDetails).catch(() => setDetails(null));
  }, [active]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!query.trim()) { setResults([]); return; }
      tmdb<{ results: Media[] }>(`/search/multi?query=${encodeURIComponent(query.trim())}&include_adult=false`)
        .then(data => setResults((data.results || []).filter(x => x.media_type === "movie" || x.media_type === "tv")))
        .catch(e => setError(e instanceof Error ? e.message : "Search failed."));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [query]);

  const hero = useMemo(() => trending.find(x => x.backdrop_path) || movies[0], [trending, movies]);
  const inList = active ? watchlist.some(x => x.id === active.id && x.media_type === active.media_type) : false;

  function open(item: Media) {
    setActive({ ...item, media_type: item.media_type || (item.name ? "tv" : "movie") });
  }
  function toggleWatchlist(item: Media) {
    const type = item.media_type || (item.name ? "tv" : "movie");
    setWatchlist(current => current.some(x => x.id === item.id && x.media_type === type)
      ? current.filter(x => !(x.id === item.id && x.media_type === type))
      : [...current, { ...item, media_type: type }]);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">C</span>CINE<span>VAULT</span></a>
        <nav><a href="#movies">Movies</a><a href="#series">Series</a><a href="#anime">Anime</a><a href="#watchlist">My List</a></nav>
        <div className="search-box"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies, shows..." /></div>
      </header>

      {query.trim() ? (
        <main className="content search-content">
          <div className="section-heading"><div><p className="eyebrow">DISCOVER</p><h2>Search results</h2></div><span>{results.length} titles</span></div>
          {results.length ? <div className="poster-grid">{results.map(item => <PosterCard key={`${item.media_type}-${item.id}`} item={item} onOpen={open} />)}</div> : <p className="muted">{loading ? "Loading catalogue..." : "No results yet. Try another title."}</p>}
        </main>
      ) : (
        <>
          <section className="hero" style={hero?.backdrop_path ? { backgroundImage: `linear-gradient(90deg, #090b10 0%, rgba(9,11,16,.82) 43%, rgba(9,11,16,.18) 100%), linear-gradient(0deg,#090b10 0%,transparent 55%), url(${BACKDROP}${hero.backdrop_path})` } : undefined}>
            <div className="hero-copy">
              <p className="eyebrow">YOUR PERSONAL CINEMA</p>
              <h1>{hero ? label(hero) : "A universe of stories."}</h1>
              <p className="hero-description">{hero?.overview || "Explore movies, series and anime. Save the titles you want to watch next."}</p>
              {hero && <button className="primary-button" onClick={() => open(hero)}>View details <span>↗</span></button>}
            </div>
            <div className="hero-tag">CINEVAULT ORIGINAL EXPERIENCE</div>
          </section>
          <main className="content">
            {error && <div className="notice">{error} {error.includes("API Key") && "Add VITE_TMDB_API_KEY in Vercel → Project Settings → Environment Variables, then redeploy."}</div>}
            {loading && <p className="muted">Loading your catalogue…</p>}
            <section className="media-section"><div className="section-heading"><div><p className="eyebrow">WHAT'S HOT</p><h2>Trending this week</h2></div><span>01 / DISCOVER</span></div><div className="poster-grid">{trending.slice(0, 10).map(item => <PosterCard key={`${item.media_type}-${item.id}`} item={item} onOpen={open} />)}</div></section>
            <section className="media-section" id="movies"><div className="section-heading"><div><p className="eyebrow">THE BIG SCREEN</p><h2>Popular movies</h2></div><span>02 / FILMS</span></div><div className="poster-grid">{movies.slice(0, 10).map(item => <PosterCard key={item.id} item={item} onOpen={open} />)}</div></section>
            <section className="media-section" id="series"><div className="section-heading"><div><p className="eyebrow">BINGE-WORTHY</p><h2>Popular series</h2></div><span>03 / SERIES</span></div><div className="poster-grid">{series.slice(0, 10).map(item => <PosterCard key={item.id} item={item} onOpen={open} />)}</div></section>
            <section className="media-section" id="anime"><div className="section-heading"><div><p className="eyebrow">JAPANESE ANIMATION</p><h2>Anime spotlight</h2></div><span>04 / ANIME</span></div><div className="poster-grid">{anime.slice(0, 10).map(item => <PosterCard key={item.id} item={item} onOpen={open} />)}</div></section>
            <section className="media-section" id="watchlist"><div className="section-heading"><div><p className="eyebrow">SAVED FOR LATER</p><h2>My watchlist</h2></div><span>{watchlist.length} SAVED</span></div>{watchlist.length ? <div className="poster-grid">{watchlist.map(item => <PosterCard key={`${item.media_type}-${item.id}`} item={item} onOpen={open} />)}</div> : <p className="muted">Your list is empty. Open a title and add it to your list.</p>}</section>
          </main>
        </>
      )}

      {active && <div className="modal-backdrop" onClick={() => setActive(null)}><div className="detail-modal" onClick={e => e.stopPropagation()}>
        <button className="close-button" onClick={() => setActive(null)}>×</button>
        {active.backdrop_path && <img className="detail-backdrop" src={`${BACKDROP}${active.backdrop_path}`} alt="" />}
        <div className="detail-body"><p className="eyebrow">{active.media_type === "tv" ? "SERIES" : "MOVIE"} · {year(active)}</p><h2>{label(active)}</h2>
          <p className="detail-meta">★ {active.vote_average?.toFixed(1) || "—"} / 10 {details?.runtime ? ` · ${details.runtime} min` : ""}</p>
          <p>{details?.overview || active.overview || "No description available."}</p>
          {details?.genres?.length > 0 && <p className="genre-list">{details.genres.map((g: {id:number;name:string}) => g.name).join(" · ")}</p>}
          <button className="primary-button" onClick={() => toggleWatchlist(active)}>{inList ? "✓ Added to My List" : "+ Add to My List"}</button>
          <p className="provider-note">CineVault displays discovery information. It does not host or stream video.</p>
        </div>
      </div></div>}
      <footer> CINEVAULT <span>DISCOVER YOUR NEXT STORY</span> </footer>
    </div>
  );
}