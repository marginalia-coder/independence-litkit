
import { useEffect, useRef, useState } from 'react'
import { Map, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'

setWorkerUrl(workerUrl)

const places = [
  { id: 'calcutta-kolkata', name: 'Calcutta (Kolkata)', lat: 22.5675, lon: 88.37 },
  { id: 'dacca-dhaka', name: 'Dacca (Dhaka)', lat: 23.804, lon: 90.436 },
  { id: 'noakhali', name: 'Noakhali district', lat: 22.70, lon: 91.10 },
  { id: 'philadelphia', name: 'Philadelphia', lat: 39.95, lon: -75.16 },
]
const commons = 'https://commons.wikimedia.org/wiki/File:'
const images = {
  'map-1946': {
    title: 'Political divisions of the Indian Empire, 1909',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/36/British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg',
    source: `${commons}British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg`,
    credit: 'Imperial Gazetteer of India, 1909 · Wikimedia Commons',
    note: 'An earlier illustration of British-administered territories and princely states, not the exact boundaries of 1947.',
  },
  'map-partition': {
    title: 'Partition of India, 1947',
    local: 'maps/partition-1947.svg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/3/3b/Partition_of_India_1947_en.svg',
    source: `${commons}Partition_of_India_1947_en.svg`,
    credit: 'The Partition of 1947 · Wikimedia Commons',
    author: 'Superbenjamin and contributors',
    licence: 'https://creativecommons.org/licenses/by-sa/4.0/',
    note: 'Some princely-state boundaries are simplified.',
  },
  'map-bengal-1948': {
    title: 'Bengal and Assam — Partition boundaries',
    url: 'https://upload.wikimedia.org/wikipedia/commons/1/1f/Map_of_the_partition_boundaries_in_Bengal_and_Assam%2C_Research_Dept.%2C_F.O.%2C_September%2C_1948.jpg',
    source: `${commons}Map_of_the_partition_boundaries_in_Bengal_and_Assam,_Research_Dept.,_F.O.,_September,_1948.jpg`,
    credit: 'British Foreign Office, September 1948 · Wikimedia Commons',
    note: 'Shows the proposed and final boundary lines; East Bengal is now largely Bangladesh.',
  },
}

export function HistoricalMap({ item, source }) {
  const image = images[item.id]
  const [expanded, setExpanded] = useState(true)
  const [remote, setRemote] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!image) return <p className="ht-map-caption">{source && <a href={source.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a>} · {item.note}</p>
  const src = image.local && !remote ? `${import.meta.env.BASE_URL}${image.local}` : image.url
  return <figure className="ht-map-figure">
    <h4>{image.title}</h4>
    {!failed && <>
      <button type="button" className="ht-map-image" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
        <img src={src} alt={image.title} loading="lazy" className={expanded ? 'ht-map-expanded' : ''} onError={() => image.local && !remote ? setRemote(true) : setFailed(true)} />
        <span>{expanded ? 'Reduce map' : 'Enlarge map'}</span>
      </button>
    </>}
    <figcaption className="ht-map-caption"><a href={image.source} target="_blank" rel="noopener noreferrer">{image.credit} ↗</a> · <a href={image.url} target="_blank" rel="noopener noreferrer">{failed ? 'View original map' : 'Full-size map'}</a></figcaption>
    {item.id !== 'map-partition' && <p className="ht-map-caption">{image.note}{item.id === 'map-1946' && source && <> · <a href={source.url} target="_blank" rel="noopener noreferrer">1946 reference map ↗</a></>}</p>}
  </figure>
}

export function NovelPlacesMap() {
  const [selected, setSelected] = useState(places[0])
  const [retry, setRetry] = useState(0)
  const [error, setError] = useState(false)
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const selectionRef = useRef(places[0])

  useEffect(() => {
    if (!containerRef.current) return
    const controller = new AbortController()
    let map
    let cancelled = false
    async function initialize() {
      try {
        const response = await fetch('https://tiles.openfreemap.org/styles/liberty', { signal: controller.signal })
        if (!response.ok) throw new Error('Map style unavailable')
        const style = await response.json()
        // Use only English name fields. Untranslated labels are omitted rather than shown in another script.
        for (const layer of style.layers) {
          if (layer.type === 'symbol' && layer.layout?.['text-field'] !== undefined) {
            layer.layout['text-field'] = ['coalesce', ['get', 'name:en'], ['get', 'name_en'], '']
          }
        }
        if (cancelled || !containerRef.current) return
        const place = selectionRef.current
        map = new Map({ container: containerRef.current, style, center: [place.lon, place.lat], zoom: place.id === 'noakhali' ? 8 : 10, cooperativeGestures: true })
        mapRef.current = map
        map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
        for (const location of places) {
          const element = document.createElement('button')
          element.type = 'button'
          element.className = 'ht-place-marker'
          element.textContent = location.name
          element.addEventListener('click', () => setSelected(location))
          new Marker({ element, anchor: 'bottom' }).setLngLat([location.lon, location.lat]).addTo(map)
        }
      } catch (err) {
        if (!cancelled && err.name !== 'AbortError') setError(true)
      }
    }
    initialize()
    return () => { cancelled = true; controller.abort(); map?.remove(); mapRef.current = null }
  }, [retry])

  useEffect(() => {
    selectionRef.current = selected
    mapRef.current?.flyTo({ center: [selected.lon, selected.lat], zoom: selected.id === 'noakhali' ? 8 : 10 })
  }, [selected])

  return <section className="ht-places-map" aria-label="Present-day location map">
    <h4>Explore real locations</h4>
    <div className="ht-map-options">{places.map(place => <button key={place.id} type="button" aria-pressed={selected.id === place.id} onClick={() => setSelected(place)}>{place.name}</button>)}</div>
    <div ref={containerRef} className="ht-dark-map" aria-label={`Present-day map of ${selected.name}`} />
    {error && <><p className="ht-map-caption" role="status">Map unavailable. Use the location link below or retry.</p><button className="ht-map-load" type="button" onClick={() => { setError(false); setRetry(value => value + 1) }}>Retry map</button></>}
    <p className="ht-map-caption">Present-day boundaries and approximate location references. <a href={`https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lon}#map=10/${selected.lat}/${selected.lon}`} target="_blank" rel="noopener noreferrer">Open selected location ↗</a></p>
  </section>
}
