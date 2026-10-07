import type { PerspectiveCamera, Vector3 } from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { RouteArc } from "./globe-routes";

// The DOM marker overlay only needs camera projection and control events.
export interface GlobeView {
  camera(): PerspectiveCamera;
  controls(): OrbitControls;
  getGlobeRadius(): number;
  getCoords(lat: number, lng: number, altitude?: number): Vector3;
  getScreenCoords(lat: number, lng: number, altitude?: number): { x: number; y: number };
}

export interface RouteHover {
  route: RouteArc;
  x: number;
  y: number;
}
