import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { BPS_METADATA, getDistrictStats } from "./data/bpsData";
import { translations } from "./data/translations";
import DistrictPanel from "./components/DistrictPanel";
import MapLegend from "./components/MapLegend";
import LanguageToggle from "./components/LanguageToggle";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const MAP_CONFIG = {
  style: "mapbox://styles/mapbox/dark-v11",
  projection: "mercator",
  center: [120.62, -0.24],
  zoom: 7.8,
  minZoom: 7.3,
  maxZoom: 12.5,
  pitch: 0,
  maxPitch: 0,
  bearing: 0,
  dragRotate: false,
  pitchWithRotate: false,
  touchPitch: false,
  maxBounds: [
    [119.3, -1.45],
    [122.0, 0.95],
  ],
};

export const CHOROPLETH_STEPS = [
  { threshold: 0, color: "#0f2942", labelId: "< 10.000", labelEn: "< 10,000" },
  { threshold: 10000, color: "#154c79", labelId: "10.000 – 14.999", labelEn: "10,000 – 14,999" },
  { threshold: 15000, color: "#1e7898", labelId: "15.000 – 19.999", labelEn: "15,000 – 19,999" },
  { threshold: 20000, color: "#2ea4b8", labelId: "20.000 – 24.999", labelEn: "20,000 – 24,999" },
  { threshold: 25000, color: "#67e8f9", labelId: "≥ 25.000", labelEn: "≥ 25,000" },
];

const SOURCE_ID = "parigi-moutong-districts";

function extractDistrictName(props = {}) {
  return (
    props.adm3_name ||
    props.NAMOBJ ||
    props.WADMKC ||
    props.NAME_3 ||
    props.kecamatan ||
    props.name ||
    ""
  );
}

function computeGeoJsonBounds(geojson) {
  const bounds = new mapboxgl.LngLatBounds();

  const extendCoords = (coords) => {
    if (typeof coords[0] === "number") {
      bounds.extend(coords);
      return;
    }
    coords.forEach(extendCoords);
  };

  geojson.features.forEach((feature) => {
    if (feature.geometry?.coordinates) {
      extendCoords(feature.geometry.coordinates);
    }
  });

  return bounds;
}

function joinGeoJsonWithBps(geojson) {
  return {
    ...geojson,
    features: geojson.features.map((feature, index) => {
      const rawName = extractDistrictName(feature.properties);
      const stats = getDistrictStats(rawName);

      return {
        ...feature,
        id: index + 1,
        properties: {
          ...feature.properties,
          districtName: stats?.name ?? rawName,
          population: stats?.population ?? 0,
          areaKm2: stats?.areaKm2 ?? 0,
          villages: stats?.villages ?? 0,
          density: stats?.density ?? 0,
          growthRate: stats?.growthRate ?? 0,
          sexRatio: stats?.sexRatio ?? 0,
        },
      };
    }),
  };
}

function buildFillColorExpression() {
  const expr = ["step", ["get", "population"], CHOROPLETH_STEPS[0].color];
  for (let i = 1; i < CHOROPLETH_STEPS.length; i += 1) {
    expr.push(CHOROPLETH_STEPS[i].threshold, CHOROPLETH_STEPS[i].color);
  }
  return expr;
}

export default function App() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const hoveredIdRef = useRef(null);
  const selectedIdRef = useRef(null);

  const [lang, setLang] = useState("id");
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [error, setError] = useState(null);

  const t = translations[lang];

  const [hoveredDistrict, setHoveredDistrict] = useState(null);

  const formatNumber = (value, decimals = 0) =>
    new Intl.NumberFormat(t.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value ?? 0);

  const handleClearSelection = () => {
    const map = mapRef.current;
    if (map && selectedIdRef.current !== null && map.getSource(SOURCE_ID)) {
      map.setFeatureState(
        { source: SOURCE_ID, id: selectedIdRef.current },
        { selected: false }
      );
    }
    selectedIdRef.current = null;
    setSelectedDistrict(null);
  };

  useEffect(() => {
    if (!mapboxgl.accessToken) {
      setError("VITE_MAPBOX_TOKEN is missing.");
      return undefined;
    }

    const controller = new AbortController();
    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      ...MAP_CONFIG,
    });

    map.touchZoomRotate.disableRotation();
    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );
    mapRef.current = map;

    map.on("load", async () => {
      try {
        const response = await fetch("/data/districts.geojson", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load districts.geojson (${response.status})`);
        }

        const rawGeoJson = await response.json();
        const joinedGeoJson = joinGeoJsonWithBps(rawGeoJson);

        map.addSource(SOURCE_ID, {
          type: "geojson",
          data: joinedGeoJson,
        });

        map.addLayer({
          id: "districts-fill",
          type: "fill",
          source: SOURCE_ID,
          paint: {
            "fill-color": buildFillColorExpression(),
            "fill-opacity": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              0.92,
              ["boolean", ["feature-state", "hover"], false],
              0.86,
              0.76,
            ],
          },
        });

        map.addLayer({
          id: "districts-outline",
          type: "line",
          source: SOURCE_ID,
          paint: {
            "line-color": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              "#f59e0b",
              ["boolean", ["feature-state", "hover"], false],
              "#fbbf24",
              "#0f172a",
            ],
            "line-width": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              2.5,
              ["boolean", ["feature-state", "hover"], false],
              2,
              0.9,
            ],
          },
        });

        map.addLayer({
          id: "districts-amber-glow",
          type: "fill",
          source: SOURCE_ID,
          paint: {
            "fill-color": "#f59e0b",
            "fill-opacity": [
              "case",
              ["boolean", ["feature-state", "selected"], false],
              0.24,
              ["boolean", ["feature-state", "hover"], false],
              0.14,
              0,
            ],
          },
        });

        const isDesktop = window.innerWidth >= 768;
        map.fitBounds(computeGeoJsonBounds(joinedGeoJson), {
          padding: isDesktop
            ? { top: 72, bottom: 48, left: 48, right: 340 }
            : { top: 80, bottom: 260, left: 24, right: 24 },
          duration: 0,
        });

        map.on("mousemove", "districts-fill", (e) => {
  const feature = e.features?.[0];
  if (!feature) return;

  map.getCanvas().style.cursor = "pointer";

  if (hoveredIdRef.current !== null && hoveredIdRef.current !== feature.id) {
    map.setFeatureState(
      { source: SOURCE_ID, id: hoveredIdRef.current },
      { hover: false }
    );
  }

  hoveredIdRef.current = feature.id;
  map.setFeatureState(
    { source: SOURCE_ID, id: feature.id },
    { hover: true }
  );

  setHoveredDistrict({
    name: feature.properties.districtName,
    population: Number(feature.properties.population),
    x: e.point.x,
    y: e.point.y,
  });
});

map.on("mouseleave", "districts-fill", () => {
  map.getCanvas().style.cursor = "";
  if (hoveredIdRef.current !== null) {
    map.setFeatureState(
      { source: SOURCE_ID, id: hoveredIdRef.current },
      { hover: false }
    );
    hoveredIdRef.current = null;
  }
  setHoveredDistrict(null);
});

        map.on("click", "districts-fill", (e) => {
          const feature = e.features?.[0];
          if (!feature) return;

          if (selectedIdRef.current !== null) {
            map.setFeatureState(
              { source: SOURCE_ID, id: selectedIdRef.current },
              { selected: false }
            );
          }

          selectedIdRef.current = feature.id;
          map.setFeatureState(
            { source: SOURCE_ID, id: feature.id },
            { selected: true }
          );

          const p = feature.properties;
          setSelectedDistrict({
            name: p.districtName,
            population: Number(p.population),
            areaKm2: Number(p.areaKm2),
            villages: Number(p.villages),
            density: Number(p.density),
            growthRate: Number(p.growthRate),
            sexRatio: Number(p.sexRatio),
          });
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      }
    });

    return () => {
      controller.abort();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <div ref={mapContainerRef} className="h-full w-full" />

      <header className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-xl border border-slate-800/80 bg-slate-900/90 px-4 py-3 backdrop-blur-md shadow-xl">
          <h1 className="text-base font-semibold tracking-tight text-white">
            {t.appTitle}
          </h1>
          <p className="text-xs text-slate-400">{t.appSubtitle}</p>
        </div>

        <div className="pointer-events-auto">
          <LanguageToggle lang={lang} onChange={setLang} />
        </div>
      </header>

      {error && (
        <div className="absolute top-20 left-1/2 z-20 -translate-x-1/2 rounded-lg border border-red-500/40 bg-red-950/90 px-4 py-2 text-xs text-red-200 backdrop-blur-md">
          {error}
        </div>
      )}

      <DistrictPanel
        district={selectedDistrict}
        totals={BPS_METADATA.totals}
        t={t}
        formatNumber={formatNumber}
        onClose={handleClearSelection}
      />

      {hoveredDistrict && (
  <div
    className="pointer-events-none absolute z-20 rounded-lg border border-amber-500/40 bg-slate-900/95 px-3 py-2 shadow-xl backdrop-blur-md"
    style={{
      left: hoveredDistrict.x + 14,
      top: hoveredDistrict.y - 12,
    }}
  >
    <p className="text-xs font-semibold text-white">
      {hoveredDistrict.name}
    </p>
    <p className="text-[11px] text-amber-400">
      {formatNumber(hoveredDistrict.population)} {t.metrics.populationUnit}
    </p>
  </div>
)}

      <MapLegend steps={CHOROPLETH_STEPS} lang={lang} t={t} />
    </div>
  );
}