"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import IVisualEventService = powerbi.extensibility.IVisualEventService;
import IVisualHost = powerbi.extensibility.visual.IVisualHost;
import ISelectionManager = powerbi.extensibility.ISelectionManager;
import ISelectionId = powerbi.visuals.ISelectionId;
import DataView = powerbi.DataView;

import { VisualFormattingSettingsModel } from "./settings";

interface Cell {
    x: string;
    z: string;
    height: number;
    colour: number | null;
    selectionId: ISelectionId;
}

interface BarInfo {
    mesh: THREE.Mesh;
    cell: Cell;
    targetHeight: number;
    label: HTMLDivElement;
}

const BG = 0xffffff;
const RED = new THREE.Color(0xd93b3b);
const PALE_RED = new THREE.Color(0xf2a7a7);
const PALE_BLUE = new THREE.Color(0xa9d3f5);
const BLUE = new THREE.Color(0x1f6fb5);
const MARGIN_MAX = 0.45;
const MAX_BAR = 6;      // world units for the tallest bar
const SPACING = 1.6;    // distance between bar centres
const BAR = 1.05;       // bar footprint

export class Visual implements IVisual {
    private host: IVisualHost;
    private events: IVisualEventService;
    private selectionManager: ISelectionManager;
    private root: HTMLElement;
    private overlay: HTMLDivElement;
    private tooltip: HTMLDivElement;
    private legend: HTMLDivElement;
    private message: HTMLDivElement;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;

    private renderer: THREE.WebGLRenderer | null = null;
    private scene = new THREE.Scene();
    private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 500);
    private group = new THREE.Group();
    private raycaster = new THREE.Raycaster();
    private pointer = new THREE.Vector2(-10, -10);

    private bars: BarInfo[] = [];
    private axisLabels: { el: HTMLDivElement; pos: THREE.Vector3 }[] = [];
    private hovered: BarInfo | null = null;
    private width = 300;
    private height = 300;

    // orbit state
    private theta = Math.PI / 4;
    private phi = 1.0;
    private radius = 22;
    private target = new THREE.Vector3(0, 1.5, 0);
    private dragging = false;
    private lastX = 0;
    private lastY = 0;
    private pointerInside = false;
    private growStart = 0;
    private heightFormat = "";
    private colourFormat = "";
    private heightName = "Value";
    private colourName = "Colour";
    private lastThreshold = -1;

    constructor(options: VisualConstructorOptions) {
        this.host = options.host;
        this.events = options.host.eventService;
        this.selectionManager = this.host.createSelectionManager();
        this.formattingSettingsService = new FormattingSettingsService();
        this.root = options.element;
        this.root.classList.add("pl3d-root");

        try {
            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            this.renderer.setClearColor(BG, 1);
            this.root.appendChild(this.renderer.domElement);
        } catch (e) {
            this.renderer = null;
        }

        this.overlay = this.div("pl3d-overlay", this.root);
        this.legend = this.div("pl3d-legend", this.root);
        this.tooltip = this.div("pl3d-tooltip", this.root);
        this.message = this.div("pl3d-message", this.root);
        this.tooltip.style.display = "none";
        if (!this.renderer) {
            this.message.textContent = "3D rendering (WebGL) is not available in this environment.";
        }

        this.scene.background = new THREE.Color(BG);
        this.scene.add(this.group);
        this.scene.add(new THREE.AmbientLight(0xffffff, 0.75));
        const key = new THREE.DirectionalLight(0xffffff, 1.1);
        key.position.set(8, 14, 10);
        this.scene.add(key);
        const rim = new THREE.DirectionalLight(0x88aaff, 0.35);
        rim.position.set(-10, 6, -8);
        this.scene.add(rim);

        this.bindEvents();
        this.loop();
    }

    private div(cls: string, parent: HTMLElement): HTMLDivElement {
        const d = document.createElement("div");
        d.className = cls;
        parent.appendChild(d);
        return d;
    }

    private bindEvents(): void {
        const el = this.root;
        el.addEventListener("pointerenter", () => { this.pointerInside = true; });
        el.addEventListener("pointerleave", () => {
            this.pointerInside = false;
            this.dragging = false;
            this.pointer.set(-10, -10);
            this.setHover(null);
        });
        el.addEventListener("pointerdown", (e: PointerEvent) => {
            this.dragging = true;
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        });
        window.addEventListener("pointerup", () => { this.dragging = false; });
        el.addEventListener("pointermove", (e: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            if (this.dragging) {
                this.theta -= (e.clientX - this.lastX) * 0.008;
                this.phi = Math.min(1.45, Math.max(0.25, this.phi - (e.clientY - this.lastY) * 0.006));
                this.lastX = e.clientX;
                this.lastY = e.clientY;
            }
            this.tooltip.style.left = Math.min(e.clientX - rect.left + 14, this.width - 230) + "px";
            this.tooltip.style.top = Math.max(e.clientY - rect.top - 10, 4) + "px";
        });
        el.addEventListener("wheel", (e: WheelEvent) => {
            e.preventDefault();
            this.radius = Math.min(60, Math.max(8, this.radius * (1 + Math.sign(e.deltaY) * 0.08)));
        }, { passive: false });
        el.addEventListener("click", () => {
            if (this.hovered) {
                this.selectionManager.select(this.hovered.cell.selectionId);
            } else {
                this.selectionManager.clear();
            }
        });
        el.addEventListener("contextmenu", (e: MouseEvent) => {
            e.preventDefault();
            this.selectionManager.showContextMenu(this.hovered ? this.hovered.cell.selectionId : {} as ISelectionId,
                { x: e.clientX, y: e.clientY });
        });
    }

    public update(options: VisualUpdateOptions): void {
        this.events.renderingStarted(options);
        try {
            const dv: DataView | undefined = options.dataViews && options.dataViews[0];
            this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(VisualFormattingSettingsModel, dv);
            this.width = Math.max(50, options.viewport.width);
            this.height = Math.max(50, options.viewport.height);
            if (this.renderer) {
                this.renderer.setSize(this.width, this.height, false);
                this.renderer.domElement.style.width = this.width + "px";
                this.renderer.domElement.style.height = this.height + "px";
            }
            this.camera.aspect = this.width / this.height;
            this.camera.updateProjectionMatrix();

            const dataChanged = options.type === undefined || (options.type & powerbi.VisualUpdateType.Data) !== 0;
            const thr = this.threshold();
            if (dataChanged || this.bars.length === 0) {
                this.build(this.readCells(dv));
            } else if (thr !== this.lastThreshold) {
                this.bars.forEach(b => (b.mesh.material as THREE.MeshStandardMaterial).color.copy(this.colourFor(b.cell.colour)));
                this.buildLegend();
            }
            this.lastThreshold = thr;
            this.events.renderingFinished(options);
        } catch (error) {
            this.events.renderingFailed(options, String(error));
        }
    }

    private readCells(dv: DataView | undefined): Cell[] {
        const cells: Cell[] = [];
        if (!dv || !dv.table || !dv.table.rows) { return cells; }
        const cols = dv.table.columns;
        const idx = (role: string) => cols.findIndex(c => !!(c.roles && c.roles[role]));
        const ix = idx("xAxis"), iz = idx("zAxis"), ih = idx("height"), ic = idx("colour");
        if (ix < 0 || ih < 0) { return cells; }
        this.heightFormat = cols[ih].format || "";
        this.heightName = cols[ih].displayName;
        if (ic >= 0) {
            this.colourFormat = cols[ic].format || "";
            this.colourName = cols[ic].displayName;
        }
        dv.table.rows.forEach((row, r) => {
            const h = Number(row[ih]);
            if (!isFinite(h)) { return; }
            cells.push({
                x: String(row[ix]),
                z: iz >= 0 ? String(row[iz]) : "",
                height: h,
                colour: ic >= 0 && row[ic] !== null && row[ic] !== undefined ? Number(row[ic]) : null,
                selectionId: this.host.createSelectionIdBuilder().withTable(dv.table, r).createSelectionId()
            });
        });
        return cells;
    }

    private clearScene(): void {
        this.bars.forEach(b => {
            this.group.remove(b.mesh);
            b.mesh.geometry.dispose();
            (b.mesh.material as THREE.Material).dispose();
            b.label.remove();
        });
        this.bars = [];
        this.axisLabels.forEach(a => a.el.remove());
        this.axisLabels = [];
        while (this.group.children.length) {
            const o = this.group.children.pop() as THREE.Object3D;
            const m = o as THREE.Mesh;
            if (m.geometry) { m.geometry.dispose(); }
        }
        this.hovered = null;
    }

    private build(cells: Cell[]): void {
        this.clearScene();
        this.message.textContent = this.renderer ? "" : this.message.textContent;
        if (!cells.length) {
            if (this.renderer) { this.message.textContent = "Add fields to Row, Column, Bar height and Bar colour."; }
            this.legend.style.display = "none";
            return;
        }
        const xs: string[] = [];
        const zs: string[] = [];
        cells.forEach(c => {
            if (xs.indexOf(c.x) < 0) { xs.push(c.x); }
            if (zs.indexOf(c.z) < 0) { zs.push(c.z); }
        });
        const maxH = Math.max(...cells.map(c => Math.abs(c.height)), 1e-9);
        const x0 = -((xs.length - 1) * SPACING) / 2;
        const z0 = -((zs.length - 1) * SPACING) / 2;
        const showLabels = this.formattingSettings ? this.formattingSettings.sceneCard.showLabels.value : true;

        // floor
        const fw = xs.length * SPACING + 1.2, fd = zs.length * SPACING + 1.2;
        const floor = new THREE.Mesh(new THREE.BoxGeometry(fw, 0.12, fd),
            new THREE.MeshStandardMaterial({ color: 0xe3effa, roughness: 0.9 }));
        floor.position.y = -0.06;
        this.group.add(floor);
        // no floor gridlines (clean, modern look)

        cells.forEach(c => {
            const xi = xs.indexOf(c.x), zi = zs.indexOf(c.z);
            const target = Math.max(Math.abs(c.height) / maxH * MAX_BAR, 0.04);
            // rounded tower built at its final height; it grows by scaling from the floor
            const radius = Math.min(0.14, target / 2.2);
            const geo = new RoundedBoxGeometry(BAR, target, BAR, 4, radius);
            geo.translate(0, target / 2, 0);
            const mat = new THREE.MeshStandardMaterial({
                color: this.colourFor(c.colour), roughness: 0.45, metalness: 0.1,
                emissive: new THREE.Color(0x000000)
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x0 + xi * SPACING, 0, z0 + zi * SPACING);
            mesh.scale.y = 0.001;
            this.group.add(mesh);
            const label = this.div("pl3d-value", this.overlay);
            label.textContent = this.shortNumber(c.height);
            label.style.display = showLabels ? "block" : "none";
            this.bars.push({ mesh, cell: c, targetHeight: target, label });
        });

        // axis labels: x categories along the front edge, z categories along the left edge
        const front = z0 + (zs.length - 1) * SPACING + 1.1;
        xs.forEach((x, i) => this.axisLabel(x, new THREE.Vector3(x0 + i * SPACING, 0, front), "pl3d-axis pl3d-axis-x"));
        const side = x0 - 1.1;
        zs.forEach((z, i) => this.axisLabel(z, new THREE.Vector3(side, 0, z0 + i * SPACING), "pl3d-axis pl3d-axis-z"));

        this.radius = Math.max(14, Math.max(fw, fd) * 1.55);
        this.target.set(0, 1.6, 0);
        this.growStart = performance.now();
        this.buildLegend();
    }

    private axisLabel(text: string, pos: THREE.Vector3, cls: string): void {
        const el = this.div(cls, this.overlay);
        el.textContent = text;
        this.axisLabels.push({ el, pos });
    }

    private buildLegend(): void {
        while (this.legend.firstChild) { this.legend.removeChild(this.legend.firstChild); }
        this.legend.style.display = "block";
        const title = this.div("pl3d-legend-title", this.legend);
        title.textContent = this.colourName;
        const thr = this.threshold();
        const bar = this.div("pl3d-legend-bar", this.legend);
        bar.style.background = "linear-gradient(90deg, #D93B3B 0%, #F2A7A7 49.9%, #A9D3F5 50.1%, #1F6FB5 100%)";
        const ticks = this.div("pl3d-legend-ticks", this.legend);
        ["below " + Math.round(thr * 100) + "%", Math.round(thr * 100) + "% threshold", Math.round(MARGIN_MAX * 100) + "%+"].forEach(txt => {
            const t = document.createElement("span");
            t.textContent = txt;
            ticks.appendChild(t);
        });
        const hint = this.div("pl3d-legend-hint", this.legend);
        hint.textContent = "Height = " + this.heightName + " · drag to rotate · scroll to zoom";
    }

    private threshold(): number {
        const s = this.formattingSettings ? Number(this.formattingSettings.sceneCard.threshold.value) : 10;
        return (isFinite(s) ? s : 10) / 100;
    }

    // below the threshold: red (deeper the further below); at or above: light to strong blue
    private colourFor(v: number | null): THREE.Color {
        const thr = this.threshold();
        if (v === null || !isFinite(v)) { return PALE_BLUE.clone(); }
        if (v < thr) {
            const t = Math.min(1, (thr - v) / Math.max(thr + 0.3, 0.05));
            return PALE_RED.clone().lerp(RED, 0.45 + 0.55 * t);
        }
        const t = Math.min(1, (v - thr) / Math.max(MARGIN_MAX - thr, 0.05));
        return PALE_BLUE.clone().lerp(BLUE, 0.35 + 0.65 * Math.sqrt(t));
    }

    private shortNumber(v: number): string {
        const euro = this.heightFormat.indexOf("€") >= 0 ? "€" : "";
        const a = Math.abs(v);
        const s = a >= 1e6 ? (a / 1e6).toFixed(2) + "M" : a >= 1e3 ? Math.round(a / 1e3) + "K" : a.toFixed(0);
        return (v < 0 ? "-" : "") + euro + s;
    }

    private fullNumber(v: number, format: string): string {
        if (format.indexOf("%") >= 0) { return (v * 100).toFixed(1) + "%"; }
        const euro = format.indexOf("€") >= 0 ? "€" : "";
        return (v < 0 ? "-" : "") + euro + Math.round(Math.abs(v)).toLocaleString("en-US");
    }

    private setHover(bar: BarInfo | null): void {
        if (this.hovered === bar) { return; }
        if (this.hovered) {
            (this.hovered.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x000000);
        }
        this.hovered = bar;
        if (!bar) {
            this.tooltip.style.display = "none";
            return;
        }
        (bar.mesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x1b2f45);
        while (this.tooltip.firstChild) { this.tooltip.removeChild(this.tooltip.firstChild); }
        const head = this.div("pl3d-tip-head", this.tooltip);
        head.textContent = bar.cell.z ? bar.cell.x + "  ·  " + bar.cell.z : bar.cell.x;
        const row1 = this.div("pl3d-tip-row", this.tooltip);
        row1.textContent = this.heightName + ": " + this.fullNumber(bar.cell.height, this.heightFormat);
        if (bar.cell.colour !== null) {
            const row2 = this.div("pl3d-tip-row", this.tooltip);
            row2.textContent = this.colourName + ": " + this.fullNumber(bar.cell.colour, this.colourFormat || "%");
            row2.style.color = bar.cell.colour < this.threshold() ? "#D93B3B" : "#1F6FB5";
        }
        this.tooltip.style.display = "block";
    }

    private loop = (): void => {
        requestAnimationFrame(this.loop);
        if (!this.renderer) { return; }
        const s = this.formattingSettings ? this.formattingSettings.sceneCard : null;
        const auto = s ? s.autoRotate.value : true;
        const speed = s ? Number(s.rotateSpeed.value) : 3;
        if (auto && !this.pointerInside && !this.dragging) {
            this.theta += 0.0006 * speed;
        }

        // grow animation
        const t = Math.min(1, (performance.now() - this.growStart) / 900);
        const ease = 1 - Math.pow(1 - t, 3);
        this.bars.forEach((b, i) => {
            const delay = Math.min(1, Math.max(0, ease * 1.3 - i * 0.01));
            b.mesh.scale.y = Math.max(0.001, Math.min(1, delay));
        });

        this.camera.position.set(
            this.target.x + this.radius * Math.sin(this.phi) * Math.sin(this.theta),
            this.target.y + this.radius * Math.cos(this.phi),
            this.target.z + this.radius * Math.sin(this.phi) * Math.cos(this.theta));
        this.camera.lookAt(this.target);

        // hover
        if (this.pointerInside && !this.dragging && this.bars.length) {
            this.raycaster.setFromCamera(this.pointer, this.camera);
            const hits = this.raycaster.intersectObjects(this.bars.map(b => b.mesh), false);
            this.setHover(hits.length ? this.bars.find(b => b.mesh === hits[0].object) || null : null);
        }

        this.renderer.render(this.scene, this.camera);
        this.placeLabels();
    };

    private project(p: THREE.Vector3): { x: number; y: number; visible: boolean } {
        const v = p.clone().project(this.camera);
        return { x: (v.x + 1) / 2 * this.width, y: (1 - v.y) / 2 * this.height, visible: v.z < 1 };
    }

    private placeLabels(): void {
        this.bars.forEach(b => {
            if (b.label.style.display === "none") { return; }
            const top = new THREE.Vector3(b.mesh.position.x, b.targetHeight * b.mesh.scale.y + 0.35, b.mesh.position.z);
            const p = this.project(top);
            b.label.style.transform = "translate(" + (p.x - 24).toFixed(0) + "px," + (p.y - 9).toFixed(0) + "px)";
        });
        this.axisLabels.forEach(a => {
            const p = this.project(a.pos);
            a.el.style.transform = "translate(" + (p.x - 45).toFixed(0) + "px," + (p.y - 8).toFixed(0) + "px)";
            a.el.style.display = p.visible ? "block" : "none";
        });
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }

    public destroy(): void {
        this.clearScene();
        if (this.renderer) { this.renderer.dispose(); }
    }
}
