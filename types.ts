export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface SimulationState {
  incidentTheta: number; // Polar angle of incidence (0 is normal)
  incidentPhi: number;   // Azimuthal angle of incidence
  axisTheta: number;     // Polar angle of optic axis
  axisPhi: number;       // Azimuthal angle of optic axis
  no: number;            // Ordinary refractive index
  ne: number;            // Extraordinary refractive index
  showHuygens: boolean;  // Toggle Huygens surfaces
  showPrincipalPlanes: boolean; // Toggle principal planes
}

export interface RayResult {
  oDir: Vector3;
  eDir: Vector3;
  incidentDir: Vector3;
  opticAxis: Vector3;
  oExitPos: Vector3; // Exit position on the bottom of crystal
  eExitPos: Vector3; // Exit position on the bottom of crystal
}