import { useEffect, useState } from 'react';
import { Search, Film, Tv, Bookmark, X, PlayCircle } from 'lucide-react';

const KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/w500';
type Item = { id:number; title?:string; name?:string; poster_path:string|null; backdrop_path?:string|null; overview?:string; vote_average?:number; release_date?:string; first_air_date?:string; media_type?:string };
async function tmdb(path:string) {
  if (!KEY || KEY.includes('PASTE_')) throw new Error('Add your TMDB API Key (v3) in the .env file.');
  const res = await fetch(`${BASE}${path}${path.includes('?')?'&':'?'}api_key=${KEY}`);
  if (!res.ok) throw new Error('TMDB request failed. Check your API key and connection.');
  return res.json();
}
export default function App() {
  const [movies,setMovies] = useState<Item[]>([]);
  const [shows,setShows] = useState<Item[]>([]);
  const [anime,setAnime] = useState<Item[]>([]);
  const [query,setQuery] = useState('');
  const [results,setResults] = useState<Item[]>([]);
  const [selected,setSelected] = useState<Item|null>(null);
  const [saved,setSaved] = useState<Item[]>(()=>{try{return JSON.parse(localStorage.getItem('cinevault-saved')||'[]')}catch{return[]}});
  const [error,setError] = useState('');
  useEffect(()=>{ Promise.all([
    tmdb('/trending/movie/week'), tmdb('/tv/popular'), tmdb('/discover/tv?with_genres=16&with_original_language=ja')
  ]).then(([m,s,a])=>{setMovies(m.results||[]);setShows(s.results||[]);setAnime(a.results||[])}).catch(e=>setError(e.message)); },[]);
  useEffect(()=>{localStorage.setItem('cinevault-saved',JSON.stringify(saved))},[saved]);
  async function search(e:React.FormEvent){e.preventDefault();if(!query.trim())return;try{const d=await tmdb(`/search/multi?query=${encodeURIComponent(query)}`);setResults(d.results||[])}catch(e:any){setError(e.message)}}
  function toggle(item:Item){setSaved(old=>old.some(x=>x.id===item.id)?old.filter(x=>x.id!==item.id):[item,...old])}
  const title=(x:Item)=>x.title||x.name||'Untitled';
  function shelf(label:string,items:Item[]){return <section className="shelf"><h2>{label}</h2><div className="rail">{items.slice(0,18).map(item=><button className="poster" key={item.id} onClick={()=>setSelected(item)}>{item.poster_path?<img src={IMG+item.poster_path} />:<div className="no-poster">No poster</div>}<span>{title(item)}</span></button>)}</div></section>}
  return <main>
    <header><div className="brand"><span className="mark">C</span><b>CINEVAULT</b></div><nav><a href="#movies"><Film size={16}/> Movies</a><a href="#shows"><Tv size={16}/> TV Shows</a><a href="#anime">Anime</a><a href="#saved"><Bookmark size={16}/> My List ({saved.length})</a></nav>
      <form onSubmit={search}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search movies, shows, anime..." /><button aria-label="Search"><Search size={18}/></button></form>
    </header>
    <section className="hero"><div><p className="eyebrow">YOUR PERSONAL DISCOVERY SPACE</p><h1>Every story.<br/><em>One vault.</em></h1><p>Discover movies, series and anime from around the world.</p><a href="#movies" className="explore">Explore catalogue</a></div></section>
    {error&&<div className="notice">{error}</div>}
    {results.length>0&&<section className="shelf"><h2>Search results</h2><button className="clear" onClick={()=>setResults([])}>Clear <X size={14}/></button><div className="rail">{results.map(x=><button className="poster" key={`${x.media_type}-${x.id}`} onClick={()=>setSelected(x)}>{x.poster_path?<img src={IMG+x.poster_path}/>:<div className="no-poster">No poster</div>}<span>{title(x)}</span></button>)}</div></section>}
    <div id="movies">{shelf('Trending Movies',movies)}</div><div id="shows">{shelf('Popular TV Shows',shows)}</div><div id="anime">{shelf('Anime',anime)}</div>
    <div id="saved">{shelf('My Watchlist',saved)}</div>
    <footer>Catalogue powered by TMDB metadata. CineVault does not host or stream films or episodes.</footer>
    {selected&&<div className="overlay" onClick={()=>setSelected(null)}><article className="detail" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button>{selected.backdrop_path&&<img className="backdrop" src={IMG+selected.backdrop_path}/>}<div className="detailbody"><p className="eyebrow"> {selected.media_type==='tv'?'TV SERIES':'MOVIE'} · {selected.vote_average?.toFixed(1)||'—'} ★</p><h2>{title(selected)}</h2><p>{selected.overview||'No description available.'}</p><button className="save" onClick={()=>toggle(selected)}><Bookmark size={17}/>{saved.some(x=>x.id===selected.id)?'Remove from My List':'Add to My List'}</button><p className="playnote"><PlayCircle size={17}/> Playback must use an authorized streaming provider.</p></div></article></div>}
  </main>;
}
