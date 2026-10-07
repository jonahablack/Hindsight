import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  Group, Line, LineBasicMaterial, LineSegments, Material, Mesh,
  MeshBasicMaterial, MeshPhongMaterial, Object3D, PerspectiveCamera, Quaternion, Raycaster,
  Scene, Sphere, SphereGeometry, Vector2, Vector3,
} from "three";
import { WebGPURenderer } from "three/webgpu";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createHistoricalLandObject } from "./land-geometry.mjs";
import { GLOBE_RADIUS, globeCoords, graticulePositions, routePoints } from "./globe-geometry";
import type { RouteArc } from "./globe-routes";
import type { GlobeView, RouteHover } from "./globe-view";
import type { HistoricalMap } from "./historical-map";
import { routeArrowCapacity, routeArrowLayout, writeRouteArrows, ROUTE_ARROW_FLOATS, ROUTE_ARROW_COLORS, type RouteArrowLayout } from "./route-arrows";
import type { HistoricalGeometry } from "./historical-geometry";

interface RendererOptions {
  onSelect: (id: string | null) => void;
  onHover: (hover: RouteHover | null) => void;
  onError?: (error: unknown) => void;
  forceWebGL?: boolean;
}

function releaseTree(root: Object3D) {
  const materials = new Set<Material>();
  const geometries = new Set<BufferGeometry>();
  root.traverse((object) => {
    if (object instanceof Mesh || object instanceof Line) {
      geometries.add(object.geometry);
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  root.clear();
}

/** A demand-rendered globe; the renderer itself chooses WebGPU or WebGL2. */
export class GlobeRenderer implements GlobeView {
  private readonly scene = new Scene();
  private readonly viewpoint = new PerspectiveCamera(50, 1, 0.1, 2000);
  private readonly renderer: WebGPURenderer;
  private readonly orbit: OrbitControls;
  private readonly routes = new Group();
  private arrows: { mesh: Mesh; layouts: RouteArrowLayout[]; routes: RouteArc[]; slots: { capacity: number; start: number }[]; positions: Float32Array; colors: Float32Array } | undefined;
  private arrowElapsed = 0;
  private lastArrowFrame: number | undefined;
  private readonly motionQuery: MediaQueryList | undefined;
  private reducedMotion = false;
  private readonly geography = new Group();
  private readonly geographyWeights = new Map<Group, number>();
  private geographyFade: { started: number; from: Map<Group, number> } | undefined;
  private readonly raycaster = new Raycaster();
  private width = 800;
  private height = 520;
  private disposed = false;
  private initialized = false;
  private paused = false;
  private frame = 0;
  private initialization: Promise<void> | undefined;
  private cleanup: Promise<void> | undefined;
  private flight: { started: number; duration: number; from: Vector3; rotation: Quaternion; radius: number } | undefined;
  private pointer: { id: number; x: number; y: number; dragged: boolean } | undefined;
  private readonly pointers = new Set<number>();

  constructor(private readonly host: HTMLElement, private readonly options: RendererOptions) {
    this.motionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.reducedMotion = this.motionQuery?.matches ?? false;
    this.motionQuery?.addEventListener?.("change", this.onMotionChange);
    this.renderer = new WebGPURenderer({ antialias: true, alpha: true, forceWebGL: options.forceWebGL });
    this.geography.name = "historical geography";
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.onDeviceLost = (info) => {
      if (!this.disposed) { this.setPaused(true); options.onError?.(new Error(`Globe graphics device lost: ${info.message}`)); }
    };
    const canvas = this.renderer.domElement;
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    canvas.dataset.renderer = "initializing";
    this.host.appendChild(canvas);
    this.viewpoint.position.copy(globeCoords(15, 10, 2.4));
    this.viewpoint.lookAt(0, 0, 0);
    this.orbit = new OrbitControls(this.viewpoint, canvas);
    this.orbit.enablePan = false;
    this.orbit.enableDamping = true;
    this.orbit.dampingFactor = 0.1;
    this.orbit.minDistance = GLOBE_RADIUS + GLOBE_RADIUS * 0.1;
    this.orbit.maxDistance = 600;
    this.updateRotateSpeed();
    this.orbit.addEventListener("change", this.updateRotateSpeed);
    this.orbit.addEventListener("change", this.requestFrame);
    this.orbit.addEventListener("start", this.onControlStart);
    this.scene.add(new Mesh(new SphereGeometry(GLOBE_RADIUS, 96, 64), new MeshPhongMaterial({ color: "#211d16", shininess: 2 })));
    const grid = new BufferGeometry();
    grid.setAttribute("position", new Float32BufferAttribute(graticulePositions(), 3));
    this.scene.add(new LineSegments(grid, new LineBasicMaterial({ color: "lightgrey", transparent: true, opacity: 0.1 })));
    this.scene.add(new AmbientLight(0xcccccc, Math.PI), new DirectionalLight(0xffffff, 0.6 * Math.PI), this.geography, this.routes);
    canvas.addEventListener("pointerdown", this.onPointerDown);
    canvas.addEventListener("pointermove", this.onPointerMove);
    canvas.addEventListener("pointerleave", this.onPointerLeave);
    // Window listeners cover a drag released outside the canvas.
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerCancel);
    this.resize(this.width, this.height);
  }

  init(): Promise<void> {
    if (this.initialization) return this.initialization;
    if (this.disposed) return Promise.resolve();
    this.initialization = this.renderer.init().then(() => {
      if (this.disposed) return;
      this.initialized = true;
      const backend = this.renderer.backend as typeof this.renderer.backend & { isWebGPUBackend?: boolean };
      this.renderer.domElement.dataset.renderer = backend.isWebGPUBackend === true ? "webgpu" : "webgl2";
      this.requestFrame();
    });
    return this.initialization;
  }

  resize(width: number, height: number) {
    if (this.disposed) return;
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.viewpoint.aspect = this.width / this.height;
    this.viewpoint.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height);
    this.requestFrame();
  }

  setRoutes(routes: RouteArc[]) {
    if (this.disposed) return;
    this.options.onHover(null);
    this.arrows = undefined;
    releaseTree(this.routes);
    const plain = new LineBasicMaterial({ color: "#756747" });
    const selected = new LineBasicMaterial({ color: "#e0b95c" });
    const layouts: RouteArrowLayout[] = [];
    for (const route of routes) {
      const points = routePoints(route);
      layouts.push(routeArrowLayout(points));
      const line = new Line(new BufferGeometry().setFromPoints(points), route.selected ? selected : plain);
      line.userData.route = route;
      this.routes.add(line);
    }
    if (routes.length) {
      const geometry = new BufferGeometry();
      const mesh = new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide, transparent: true, depthWrite: false }));
      this.routes.add(mesh);
      // All arrowheads share one draw call, including the all-routes view.
      this.arrows = { mesh, layouts, routes, slots: [], positions: new Float32Array(), colors: new Float32Array() };
      this.updateArrows();
    }
    // Empty/unused materials have no owning object to release on replacement.
    if (!routes.some((route) => !route.selected)) plain.dispose();
    if (!routes.some((route) => route.selected)) selected.dispose();
    this.requestFrame();
  }

  setHistoricalMap(map: HistoricalMap | undefined, geometry?: HistoricalGeometry) {
    if (this.disposed) return;
    const next = map ? createHistoricalLandObject(map, geometry) : undefined;
    const now = performance.now();
    this.advanceGeographyFade(now);
    if (!next || !this.geography.children.length || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      releaseTree(this.geography);
      this.geographyWeights.clear();
      this.geographyFade = undefined;
      if (next) { this.geography.add(next); this.geographyWeights.set(next, 1); }
    } else {
      // Replace the opaque land immediately; only outline layers overlap.
      for (const group of this.geographyWeights.keys()) {
        group.traverse((object) => { if (object instanceof Mesh) object.visible = false; });
      }
      // Bound transient GPU memory when several snapshots arrive in one fade.
      while (this.geographyWeights.size >= 3) {
        const [oldest] = [...this.geographyWeights].sort((a, b) => a[1] - b[1])[0];
        releaseTree(oldest); oldest.removeFromParent(); this.geographyWeights.delete(oldest);
      }
      this.geography.add(next);
      this.geographyWeights.set(next, 0);
      this.setBorderOpacity(next, 0);
      this.geographyFade = { started: now, from: new Map(this.geographyWeights) };
    }
    this.requestFrame();
  }

  private setBorderOpacity(group: Group, weight: number) {
    group.traverse((object) => {
      if (!(object instanceof Line)) return;
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        const base = material.userData.borderFade ??= { opacity: material.opacity, transparent: material.transparent, depthWrite: material.depthWrite };
        material.opacity = base.opacity * weight;
        material.transparent = weight < 1 || base.transparent;
        material.depthWrite = weight < 1 ? false : base.depthWrite;
      }
    });
  }

  private advanceGeographyFade(now: number) {
    const fade = this.geographyFade;
    if (!fade) return;
    const t = Math.max(0, Math.min(1, (now - fade.started) / 200));
    const eased = t * t * (3 - 2 * t);
    const newest = this.geography.children.at(-1);
    for (const [group, from] of fade.from) {
      const weight = group === newest ? eased : from * (1 - eased);
      this.geographyWeights.set(group, weight);
      this.setBorderOpacity(group, weight);
      if (t === 1 && group !== newest) {
        releaseTree(group); group.removeFromParent(); this.geographyWeights.delete(group);
      }
    }
    if (t === 1) this.geographyFade = undefined;
  }

  pointOfView(point: { lat: number; lng: number; altitude: number }, duration: number) {
    if (this.disposed) return;
    const target = globeCoords(point.lat, point.lng, point.altitude);
    target.setLength(Math.max(this.orbit.minDistance, Math.min(this.orbit.maxDistance, target.length())));
    // Drain any momentum before moving the camera programmatically.
    const damping = this.orbit.enableDamping;
    this.orbit.enableDamping = false;
    this.orbit.update();
    this.orbit.enableDamping = damping;
    this.options.onHover(null);
    if (duration <= 0) {
      this.flight = undefined;
      this.viewpoint.position.copy(target);
      this.orbit.update();
    } else {
      this.flight = {
        started: performance.now(), duration, from: this.viewpoint.position.clone(), radius: target.length(),
        rotation: new Quaternion().setFromUnitVectors(this.viewpoint.position.clone().normalize(), target.normalize()),
      };
    }
    this.updateRotateSpeed();
    this.requestFrame();
  }

  setPaused(paused: boolean) {
    if (this.disposed || this.paused === paused) return;
    this.paused = paused;
    if (paused) { cancelAnimationFrame(this.frame); this.frame = 0; this.lastArrowFrame = undefined; this.options.onHover(null); }
    else this.requestFrame();
  }

  camera() { return this.viewpoint; }
  controls() { return this.orbit; }
  getGlobeRadius() { return GLOBE_RADIUS; }
  getCoords(lat: number, lng: number, altitude = 0) { return globeCoords(lat, lng, altitude); }
  getScreenCoords(lat: number, lng: number, altitude = 0) {
    this.viewpoint.updateMatrixWorld();
    const projected = globeCoords(lat, lng, altitude).project(this.viewpoint);
    return { x: (projected.x + 1) * this.width / 2, y: (1 - projected.y) * this.height / 2 };
  }

  private updateRotateSpeed = () => {
    // The same angular drag covers more of the screen near the surface.
    // Scale by surface clearance for finer control as the camera approaches.
    const altitude = this.viewpoint.position.length() / GLOBE_RADIUS - 1;
    this.orbit.rotateSpeed = Math.max(0.04, Math.min(0.6, altitude * 0.6 / 1.4));
  };

  private requestFrame = () => {
    if (!this.disposed && this.initialized && !this.paused && !this.frame) this.frame = requestAnimationFrame(this.render);
  };

  private onMotionChange = () => {
    this.reducedMotion = this.motionQuery?.matches ?? false;
    this.lastArrowFrame = undefined;
    this.requestFrame();
  };

  private updateArrows(now = performance.now()) {
    if (!this.arrows) { this.lastArrowFrame = undefined; return false; }
    if (this.lastArrowFrame !== undefined && !this.reducedMotion) this.arrowElapsed += Math.max(0, now - this.lastArrowFrame);
    this.viewpoint.updateMatrixWorld();
    const { mesh, layouts, routes } = this.arrows;
    if (this.arrows.slots.length !== layouts.length || layouts.some((layout, i) => routeArrowCapacity(layout) > this.arrows!.slots[i].capacity)) {
      let total = 0;
      this.arrows.slots = layouts.map((layout, i) => {
        const needed = routeArrowCapacity(layout);
        const capacity = Math.max(this.arrows!.slots[i]?.capacity ?? 0, needed ? 2 ** Math.ceil(Math.log2(needed)) : 0);
        const slot = { start: total, capacity };
        total += capacity;
        return slot;
      });
      const positions = new Float32Array(total * ROUTE_ARROW_FLOATS), colors = new Float32Array(total * ROUTE_ARROW_COLORS);
      const owners: RouteArc[] = [];
      this.arrows.slots.forEach(({ start, capacity }, i) => {
        const color = new Color(routes[i].selected ? "#e0b95c" : "#756747");
        for (let triangle = start; triangle < start + capacity; triangle++) {
          owners[triangle] = routes[i];
          for (let vertex = 0; vertex < 3; vertex++) color.toArray(colors, triangle * ROUTE_ARROW_COLORS + vertex * 4);
        }
      });
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new Float32BufferAttribute(positions, 3).setUsage(DynamicDrawUsage));
      geometry.setAttribute("color", new Float32BufferAttribute(colors, 4).setUsage(DynamicDrawUsage));
      mesh.geometry.dispose();
      mesh.geometry = geometry;
      mesh.userData.arrowRoutes = owners;
      this.arrows.positions = geometry.getAttribute("position").array as Float32Array;
      this.arrows.colors = geometry.getAttribute("color").array as Float32Array;
    }
    const { slots, positions, colors } = this.arrows;
    layouts.forEach((layout, i) => writeRouteArrows(layout, this.viewpoint, this.height, routes[i].selected, positions, slots[i].start * ROUTE_ARROW_FLOATS, {
      elapsedSeconds: this.reducedMotion ? undefined : this.arrowElapsed / 1000,
      capacity: slots[i].capacity, colors, colorOffset: slots[i].start * ROUTE_ARROW_COLORS,
    }));
    mesh.geometry.getAttribute("position").needsUpdate = true;
    mesh.geometry.getAttribute("color").needsUpdate = true;
    mesh.geometry.computeBoundingSphere();
    const animate = !this.reducedMotion && layouts.some((layout) => routeArrowCapacity(layout) > 0 && layout.points.some((point) => point.dot(this.viewpoint.position) > GLOBE_RADIUS ** 2));
    this.lastArrowFrame = animate ? now : undefined;
    return animate;
  }

  private render = (now: number) => {
    this.frame = 0;
    if (this.disposed || this.paused) return;
    this.advanceGeographyFade(now);
    const flight = this.flight;
    if (flight) {
      const t = Math.min(1, (now - flight.started) / flight.duration);
      const ease = t * t * (3 - 2 * t);
      this.viewpoint.position.copy(flight.from).applyQuaternion(new Quaternion().slerp(flight.rotation, ease));
      this.viewpoint.position.setLength(flight.from.length() + (flight.radius - flight.from.length()) * ease);
      if (t === 1) this.flight = undefined;
    }
    this.updateRotateSpeed();
    const moved = this.orbit.update();
    const animateArrows = this.updateArrows(now);
    try { this.renderer.render(this.scene, this.viewpoint); }
    catch (error) { this.setPaused(true); this.options.onError?.(error); return; }
    if (this.flight || moved || this.geographyFade || animateArrows) this.requestFrame();
  };

  private onControlStart = () => { this.flight = undefined; this.options.onHover(null); this.requestFrame(); };
  private onPointerDown = (event: PointerEvent) => {
    this.pointers.add(event.pointerId);
    if (this.pointers.size > 1) { if (this.pointer) this.pointer.dragged = true; return; }
    this.pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: event.button !== 0 };
  };
  private onPointerMove = (event: PointerEvent) => {
    if (this.pointer) {
      if (Math.hypot(event.clientX - this.pointer.x, event.clientY - this.pointer.y) > 5) this.pointer.dragged = true;
      this.options.onHover(null);
      return;
    }
    if (event.pointerType === "touch") return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const route = this.pickRoute(event.clientX, event.clientY);
    this.renderer.domElement.style.cursor = route ? "pointer" : "grab";
    this.options.onHover(route ? { route, x: event.clientX - rect.left, y: event.clientY - rect.top } : null);
  };
  private onPointerLeave = () => { this.options.onHover(null); };
  private onPointerUp = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    this.pointer = undefined;
    if (pointer.dragged || Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 5) return;
    const route = this.pickRoute(event.clientX, event.clientY);
    if (route) this.options.onSelect(route.caseId);
  };
  private onPointerCancel = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    if (this.pointer?.id === event.pointerId) this.pointer = undefined;
  };
  private pickRoute(x: number, y: number): RouteArc | undefined {
    if (!this.initialized || this.paused || this.disposed) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom || !rect.width || !rect.height) return;
    this.viewpoint.updateMatrixWorld();
    this.routes.updateMatrixWorld(true);
    this.raycaster.setFromCamera(new Vector2((x - rect.left) / rect.width * 2 - 1, 1 - (y - rect.top) / rect.height * 2), this.viewpoint);
    // Keep the hit target approximately five CSS pixels across zoom levels.
    this.raycaster.params.Line.threshold = 5 * 2 * this.viewpoint.position.length() * Math.tan(this.viewpoint.fov * Math.PI / 360) / rect.height;
    for (const hit of this.raycaster.intersectObjects(this.routes.children)) {
      const route = hit.object.userData.route ?? hit.object.userData.arrowRoutes?.[hit.faceIndex ?? -1];
      if (!route) continue;
      if (hit.faceIndex !== undefined && hit.faceIndex !== null && hit.object === this.arrows?.mesh && this.arrows.colors[hit.faceIndex * 12 + 3] < 0.15) continue;
      // Raycast along the hit point's direction, not the nearby pointer ray,
      // so a wide hit target cannot expose routes behind the globe's limb.
      const direction = hit.point.clone().sub(this.viewpoint.position);
      const distance = direction.length();
      const occlusion = this.raycaster.ray.clone();
      occlusion.direction.copy(direction.normalize());
      const surface = occlusion.intersectSphere(new Sphere(new Vector3(), GLOBE_RADIUS), new Vector3());
      if (!surface || this.viewpoint.position.distanceTo(surface) >= distance - 0.01) return route as RouteArc;
    }
  }

  dispose(): Promise<void> {
    if (this.cleanup) return this.cleanup;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.flight = undefined;
    this.geographyFade = undefined;
    this.geographyWeights.clear();
    this.arrows = undefined;
    this.motionQuery?.removeEventListener?.("change", this.onMotionChange);
    this.orbit.removeEventListener("change", this.updateRotateSpeed);
    this.orbit.removeEventListener("change", this.requestFrame);
    this.orbit.removeEventListener("start", this.onControlStart);
    this.orbit.dispose();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener("pointerdown", this.onPointerDown);
    canvas.removeEventListener("pointermove", this.onPointerMove);
    canvas.removeEventListener("pointerleave", this.onPointerLeave);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerCancel);
    canvas.remove();
    releaseTree(this.scene);
    // Three's dispose cannot cancel backend initialization. Wait for it before
    // freeing GPU resources, while synchronously detaching this stale canvas.
    this.cleanup = (this.initialization ?? Promise.resolve()).catch(() => {}).then(() => this.renderer.dispose()).catch((error) => this.options.onError?.(error));
    return this.cleanup;
  }
}
