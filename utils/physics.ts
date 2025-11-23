import * as THREE from 'three';

// Constant matching the visual height of the CrystalBlock in BirefringenceScene
// The block is centered at y=-2 with height 4, so it spans y=0 to y=-4.
const CRYSTAL_THICKNESS = 4.0;

/**
 * Solves for the O-ray and E-ray directions based on incident light and crystal properties.
 * Interface is assumed to be the XZ plane (y=0). Light comes from Y > 0.
 */
export const calculateRays = (
  incTheta: number,
  incPhi: number,
  axisTheta: number,
  axisPhi: number,
  no: number,
  ne: number
) => {
  // Convert angles to vectors
  // Incident light vector (pointing TOWARDS the origin/surface)
  const nx = Math.sin(incTheta) * Math.sin(incPhi);
  const ny = -Math.cos(incTheta); // Downwards
  const nz = Math.sin(incTheta) * Math.cos(incPhi);
  const incidentDir = new THREE.Vector3(nx, ny, nz).normalize();

  // Optic Axis vector
  const ax = Math.sin(axisTheta) * Math.sin(axisPhi);
  const ay = Math.cos(axisTheta);
  const az = Math.sin(axisTheta) * Math.cos(axisPhi);
  const opticAxis = new THREE.Vector3(ax, ay, az).normalize();

  const normal = new THREE.Vector3(0, 1, 0); // Surface normal pointing out of crystal

  // 1. O-Ray Calculation (Standard Snell's Law)
  const oDir = incidentDir.clone();
  const refractRatioO = 1.0 / no;
  
  const cosI = -incidentDir.dot(normal);
  const sinI2 = 1.0 - cosI * cosI;
  const sinT2 = sinI2 * (refractRatioO * refractRatioO);
  
  let oRayVector = new THREE.Vector3();
  if (sinT2 <= 1.0) {
    const cosT = Math.sqrt(1.0 - sinT2);
    oRayVector.copy(incidentDir).multiplyScalar(refractRatioO)
      .add(normal.clone().multiplyScalar(refractRatioO * cosI - cosT));
  } else {
    oRayVector.set(0, 0, 0); 
  }
  oRayVector.normalize();

  // 2. E-Ray Calculation (Phase Matching / Wave Normal Method)
  const k_par = new THREE.Vector3(incidentDir.x, 0, incidentDir.z); 
  const A = (1 - (no * no) / (ne * ne));
  const kx = k_par.x;
  const kz = k_par.z;
  const cx = opticAxis.x;
  const cy = opticAxis.y;
  const cz = opticAxis.z;
  
  const K2 = kx*kx + kz*kz;
  const S = kx*cx + kz*cz;
  
  const qa = 1 - A * cy * cy;
  const qb = -2 * A * S * cy;
  const qc = K2 - A * S * S - no * no;
  
  let eWaveVector = new THREE.Vector3();
  let validE = false;

  const det = qb * qb - 4 * qa * qc;
  if (det >= 0) {
    const sqrtDet = Math.sqrt(det);
    const y1 = (-qb + sqrtDet) / (2 * qa);
    const y2 = (-qb - sqrtDet) / (2 * qa);
    const ky = (y1 < 0) ? y1 : y2;
    eWaveVector.set(kx, ky, kz);
    validE = true;
  }

  // 3. E-Ray Direction
  let eRayVector = new THREE.Vector3();
  if (validE) {
    const factor = (eWaveVector.dot(opticAxis));
    eRayVector.copy(eWaveVector).sub(opticAxis.clone().multiplyScalar(A * factor)).normalize();
  }

  // 4. Calculate Exit Positions
  // Ray equation: P = Origin + dir * t.
  // Exit plane is y = -CRYSTAL_THICKNESS.
  // -thickness = 0 + dir.y * t  =>  t = -thickness / dir.y
  
  let oExitPos = new THREE.Vector3(0, 0, 0);
  if (Math.abs(oRayVector.y) > 1e-6) {
    const t = -CRYSTAL_THICKNESS / oRayVector.y;
    oExitPos = oRayVector.clone().multiplyScalar(t);
  }

  let eExitPos = new THREE.Vector3(0, 0, 0);
  if (Math.abs(eRayVector.y) > 1e-6) {
      const t = -CRYSTAL_THICKNESS / eRayVector.y;
      eExitPos = eRayVector.clone().multiplyScalar(t);
  }

  return {
    incidentDir,
    opticAxis,
    oDir: oRayVector,
    eDir: eRayVector,
    oExitPos,
    eExitPos
  };
};