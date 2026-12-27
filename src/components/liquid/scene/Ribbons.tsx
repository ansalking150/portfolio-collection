"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { buildRibbonGeometry, patchRibbonMaterial, type RibbonShape } from "./ribbon";

type Finish = "chrome" | "satin" | "glass";
type RibbonDef = RibbonShape & { finish: Finish; amp: number; freq: number; priority: number };

/**
 * Hand-composed ribbon field. Heavy chrome mass sits top-centre/right so the
 * hero headline on the left stays calm (matches the art direction frame).
 * `priority` decides which ribbons survive on lower quality tiers.
 */
const RIBBONS: RibbonDef[] = [
  // the draped chrome sheet, top centre
  {
    finish: "chrome",
    points: [[-2.6, 8.6, -2.5], [-0.8, 6.0, -1.2], [1.2, 5.1, -1.6], [2.9, 6.3, -2.6], [4.2, 8.8, -3.4]],
    width: 2.6, twist: Math.PI * 0.9, twistOffset: 0.4, curl: 0.55, taper: 0.35, amp: 0.14, freq: 0.32, priority: 1,
  },
  // long chrome sweep across the sky
  {
    finish: "chrome",
    points: [[-10, 1.6, -5], [-5.5, 4.6, -2.6], [-1.2, 6.1, -3.2], [3.2, 5.2, -5], [8.5, 2.4, -6.5]],
    width: 0.95, twist: Math.PI * 2.2, curl: 0.3, amp: 0.1, freq: 0.4, priority: 1,
  },
  // clear glass ribbon low across the dunes
  {
    finish: "glass",
    points: [[-9, -0.6, 0.6], [-4.6, 1.0, 0.2], [-0.4, 0.5, -0.4], [3.6, 1.5, -1.3], [9.5, 0.4, -2.4]],
    width: 1.15, twist: Math.PI * 1.4, twistOffset: 1.2, curl: 0.4, amp: 0.12, freq: 0.38, priority: 1,
  },
  // tall glass arc, right
  {
    finish: "glass",
    points: [[2.6, -1.2, -1.2], [5.2, 2.4, -2.2], [6.4, 6.4, -3.1], [4.4, 9.4, -4.2]],
    width: 1.5, twist: Math.PI * 1.1, curl: 0.5, amp: 0.13, freq: 0.34, priority: 2,
  },
  // vertical satin pillar, centre
  {
    finish: "satin",
    points: [[0.8, -1.4, -4.4], [0.3, 2.0, -4.8], [1.0, 5.0, -4.3], [0.4, 8.4, -5.2]],
    width: 0.5, twist: Math.PI * 3, curl: 0.2, amp: 0.06, freq: 0.6, priority: 1,
  },
  // vertical chrome pillar, right
  {
    finish: "chrome",
    points: [[2.4, -1.4, -5.6], [2.8, 3.0, -6.0], [2.1, 7.4, -6.4]],
    width: 0.42, twist: Math.PI * 2.4, curl: 0.2, amp: 0.05, freq: 0.6, priority: 2,
  },
  // floor sweep, front right
  {
    finish: "satin",
    points: [[0.6, -0.9, 3.4], [4.6, -0.4, 1.6], [7.6, 1.4, -1.6], [9.5, 3.8, -3.6]],
    width: 0.7, twist: Math.PI * 1.6, curl: 0.35, amp: 0.08, freq: 0.5, priority: 2,
  },
  // far glass veil
  {
    finish: "glass",
    points: [[-7, 2.6, -11], [-1.6, 6.4, -12.5], [5.6, 4.2, -11.5], [10, 6.5, -12]],
    width: 3.2, twist: Math.PI * 0.8, curl: 0.6, amp: 0.2, freq: 0.22, priority: 3,
  },
  // high wisp, upper left
  {
    finish: "glass",
    points: [[-10, 6.2, -3.4], [-6.4, 7.4, -2.4], [-3.4, 9.2, -2.8], [-0.6, 10.4, -3.6]],
    width: 0.8, twist: Math.PI * 1.8, curl: 0.4, amp: 0.1, freq: 0.45, priority: 3,
  },
  // chrome ribbon wrapping the glass arc
  {
    finish: "chrome",
    points: [[3.4, 0.2, -0.6], [6.0, 3.0, -1.4], [5.6, 6.6, -2.2], [7.8, 9.2, -3.2]],
    width: 0.38, twist: Math.PI * 3.2, curl: 0.15, amp: 0.07, freq: 0.55, priority: 2,
  },
];

export function Ribbons({
  segments,
  count,
  transmission,
}: {
  segments: [number, number];
  count: number;
  transmission: boolean;
}) {
  const defs = useMemo(
    () => [...RIBBONS].sort((a, b) => a.priority - b.priority).slice(0, count),
    [count],
  );

  const items = useMemo(
    () =>
      defs.map((d, i) => {
        const long = d.points.length >= 5 ? 1 : 0.75;
        const geo = buildRibbonGeometry(d, Math.round(segments[0] * long), segments[1]);
        let mat: THREE.Material;
        if (d.finish === "chrome") {
          mat = new THREE.MeshPhysicalMaterial({
            color: "#eef1f4",
            metalness: 1,
            roughness: 0.12,
            envMapIntensity: 1.2,
            side: THREE.DoubleSide,
          });
        } else if (d.finish === "satin") {
          mat = new THREE.MeshPhysicalMaterial({
            color: "#ddd6cc",
            metalness: 1,
            roughness: 0.3,
            envMapIntensity: 1.1,
            side: THREE.DoubleSide,
          });
        } else if (transmission) {
          mat = new THREE.MeshPhysicalMaterial({
            color: "#ffffff",
            metalness: 0,
            roughness: 0.05,
            transmission: 1,
            thickness: 0.55,
            ior: 1.42,
            attenuationColor: new THREE.Color("#d6e8ff"),
            attenuationDistance: 3,
            iridescence: 0.45,
            iridescenceIOR: 1.25,
            specularIntensity: 1,
            envMapIntensity: 1.5,
            side: THREE.DoubleSide,
          });
        } else {
          mat = new THREE.MeshPhysicalMaterial({
            color: "#f4f8ff",
            metalness: 0.2,
            roughness: 0.06,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
            envMapIntensity: 2.2,
            iridescence: 0.4,
            side: THREE.DoubleSide,
          });
        }
        patchRibbonMaterial(mat, { amp: d.amp, freq: d.freq, phase: i * 1.7 });
        return { geo, mat, key: `${d.finish}-${i}` };
      }),
    [defs, segments, transmission],
  );

  useEffect(
    () => () => {
      items.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
    },
    [items],
  );

  return (
    <group>
      {items.map(({ geo, mat, key }) => (
        <mesh key={key} geometry={geo} material={mat} frustumCulled />
      ))}
    </group>
  );
}

/** Two taut cables, the "structural" lines from the reference. */
export function Cables() {
  const geos = useMemo(() => {
    const lines: [number, number, number][][] = [
      [[-9, 11, -2], [-2.4, 5.4, -1.4], [3.2, -0.9, 0.6]],
      [[-6, 12, -3.5], [0.4, 6.4, -2.6], [7.5, 0.6, -1.4]],
    ];
    return lines.map((pts) => {
      const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
      return new THREE.TubeGeometry(c, 64, 0.014, 6, false);
    });
  }, []);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#5b6068", metalness: 1, roughness: 0.28 }),
    [],
  );
  useEffect(() => () => {
    geos.forEach((g) => g.dispose());
    mat.dispose();
  }, [geos, mat]);
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} />
      ))}
    </group>
  );
}
