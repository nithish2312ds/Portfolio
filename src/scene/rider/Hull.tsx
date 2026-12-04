"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";

export type V3 = [number, number, number];

interface HullProps {
  /** Control points; with `symmetric` only the +x half needs listing. */
  points: readonly V3[];
  material: THREE.Material;
  /** Mirror every point across x (right-hand panel → left-hand panel). */
  mirrorX?: boolean;
  /** Add an x-mirrored copy of every off-centre point (centre-line bodywork). */
  symmetric?: boolean;
}

/**
 * Convex hull of a handful of points. With flat shading this gives the
 * sculpted, faceted fairing panels of a sports bike for ~20–40 triangles
 * each, without any downloaded assets.
 */
export function Hull({ points, material, mirrorX = false, symmetric = false }: HullProps) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (const [x, y, z] of points) {
      pts.push(new THREE.Vector3(mirrorX ? -x : x, y, z));
      if (symmetric && x !== 0) pts.push(new THREE.Vector3(mirrorX ? x : -x, y, z));
    }
    return new ConvexGeometry(pts);
  }, [points, mirrorX, symmetric]);

  return <mesh geometry={geometry} material={material} />;
}
