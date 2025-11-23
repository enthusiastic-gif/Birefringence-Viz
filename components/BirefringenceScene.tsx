import React, { useMemo } from 'react';
import { Canvas, extend, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Line, Sphere, Plane, Cylinder, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { calculateRays } from '../utils/physics';
import { SimulationState } from '../types';

// Extend Three elements if necessary
extend({ Line_: THREE.Line });

interface SceneProps {
  config: SimulationState;
}

// Updated VectorArrow to optionally accept endPoint directly instead of length
const VectorArrow = ({ 
    dir, 
    origin, 
    endPoint, // Optional: specific end point override
    color, 
    length = 3, 
    label, 
    labelColor = 'black',
    showArrowHead = true
}: { 
    dir?: THREE.Vector3, 
    origin: THREE.Vector3, 
    endPoint?: THREE.Vector3,
    color: string, 
    length?: number, 
    label?: string, 
    labelColor?: string,
    showArrowHead?: boolean
}) => {
  
  // Determine end position: either explicit endPoint or calculated from dir + length
  let end = new THREE.Vector3();
  let direction = new THREE.Vector3();

  if (endPoint) {
      end.copy(endPoint);
      direction.subVectors(endPoint, origin).normalize();
  } else if (dir) {
      direction.copy(dir).normalize();
      end = direction.clone().multiplyScalar(length).add(origin);
  } else {
      return null; // Invalid props
  }
  
  const mid = new THREE.Vector3().addVectors(origin, end).multiplyScalar(0.5);
  
  // Calculate rotation for cone
  const coneOrient = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(coneOrient, direction);

  return (
    <group>
      {/* Shaft */}
      <Line points={[origin, end]} color={color} lineWidth={3} />
      {/* Arrow Head */}
      {showArrowHead && (
          <mesh position={end} quaternion={quaternion}>
            <coneGeometry args={[0.08, 0.3, 12]} />
            <meshStandardMaterial color={color} />
          </mesh>
      )}
      {/* Label - Uses Billboard to always face camera */}
      {label && (
        <Billboard position={mid.clone().add(new THREE.Vector3(0.2, 0.2, 0.2))}>
          <Text
            color={labelColor}
            fontSize={0.35}
            anchorX="left"
            anchorY="middle"
            outlineWidth={0.03}
            outlineColor="white"
            fontWeight={700}
          >
            {label}
          </Text>
        </Billboard>
      )}
    </group>
  );
};

const PrincipalPlane = ({ normal, axis, rayDir, color, label }: { normal: THREE.Vector3, axis: THREE.Vector3, rayDir: THREE.Vector3, color: string, label: string }) => {
  // Principal plane contains Optic Axis and the Ray Direction (or wave normal).
  // Cross product gives normal to the plane.
  const planeNormal = new THREE.Vector3().crossVectors(axis, rayDir).normalize();
  
  // If axis and ray are parallel, plane is undefined (or any plane).
  // We handle this by checking length.
  if (planeNormal.lengthSq() < 0.001) return null;

  // Create a plane geometry aligned with this normal.
  // Default plane is XY. Normal Z.
  const defaultNormal = new THREE.Vector3(0, 0, 1);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(defaultNormal, planeNormal);

  return (
    <group>
        <mesh quaternion={quaternion} position={[0, 0, 0]}>
            {/* Increased size to cover the full depth of crystal (-4) and upwards */}
            <planeGeometry args={[12, 12]} />
            {/* Increased opacity and use DoubleSide to ensure visibility from top/bottom */}
            <meshBasicMaterial color={color} side={THREE.DoubleSide} transparent opacity={0.4} depthWrite={false} />
        </mesh>
        <Billboard position={rayDir.clone().multiplyScalar(2.5).add(new THREE.Vector3(0.1, -1.0, 0))}>
           <Text fontSize={0.3} color={color} outlineWidth={0.04} outlineColor="white" fontWeight="bold">
              {label}
          </Text>
        </Billboard>
    </group>
  );
};

const HuygensSurfaces = ({ no, ne, opticAxis }: { no: number, ne: number, opticAxis: THREE.Vector3 }) => {
  const scaleRef = 2.5; // Base visual scale
  const radiusO = scaleRef * (1 / no);
  
  // E-Ellipsoid dimensions
  // Parallel to axis: 1/no
  // Perpendicular to axis: 1/ne
  const axisScale = scaleRef * (1 / no);
  const perpScale = scaleRef * (1 / ne);

  const defaultUp = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(defaultUp, opticAxis.normalize());

  return (
    <group position={[0, 0, 0]}>
        {/* O-Wave Sphere */}
        <mesh>
            <sphereGeometry args={[radiusO, 32, 32]} />
            {/* Added DoubleSide so it doesn't disappear when camera is inside or at grazing angles */}
            <meshBasicMaterial color="#ff0000" wireframe side={THREE.DoubleSide} transparent opacity={0.5} />
        </mesh>
        
        {/* E-Wave Ellipsoid */}
        <mesh quaternion={quaternion} scale={[perpScale, axisScale, perpScale]}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color="#00aa00" wireframe side={THREE.DoubleSide} transparent opacity={0.5} />
        </mesh>
    </group>
  );
};

const CrystalBlock = () => {
    return (
        <mesh position={[0, -2, 0]}>
            <boxGeometry args={[8, 4, 8]} />
            {/* Important: depthWrite={false} prevents this transparent block from occluding internal structures like Huygens surfaces */}
            <meshStandardMaterial 
              color="#e0f7fa" 
              transparent 
              opacity={0.3} 
              roughness={0.1} 
              metalness={0.1} 
              side={THREE.DoubleSide} 
              depthWrite={false} 
            />
            <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(8, 4, 8)]} />
                <lineBasicMaterial color="#b2ebf2" transparent opacity={0.5} />
            </lineSegments>
        </mesh>
    );
}

const SceneContent = ({ config }: SceneProps) => {
  const { incidentTheta, incidentPhi, axisTheta, axisPhi, no, ne, showHuygens, showPrincipalPlanes } = config;

  const { incidentDir, oDir, eDir, opticAxis, oExitPos, eExitPos } = useMemo(() => {
    // Convert degrees to radians for physics calc
    const d2r = Math.PI / 180;
    return calculateRays(
        incidentTheta * d2r, 
        incidentPhi * d2r, 
        axisTheta * d2r, 
        axisPhi * d2r, 
        no, 
        ne
    );
  }, [incidentTheta, incidentPhi, axisTheta, axisPhi, no, ne]);

  // Origin point
  const origin = new THREE.Vector3(0, 0, 0);
  // Source point for incident light (visual only)
  const sourcePos = incidentDir.clone().negate().multiplyScalar(3);

  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 10, 5]} intensity={1} />
      <OrbitControls makeDefault minDistance={2} maxDistance={20} />

      {/* Grid on Surface */}
      <gridHelper args={[10, 10, 0xdddddd, 0xeeeeee]} position={[0, 0.01, 0]} />
      <Billboard position={[4, 0.3, 4]}>
        <Text fontSize={0.3} color="#999">
          晶体表面 (Surface)
        </Text>
      </Billboard>

      {/* Crystal Block */}
      <CrystalBlock />

      {/* Rays */}
      
      {/* Incident */}
      <VectorArrow origin={sourcePos} endPoint={origin} color="#fbbf24" label="入射光" />
      
      {/* INTERNAL O-Ray (From Origin to Bottom Surface) */}
      <VectorArrow 
          origin={origin} 
          endPoint={oExitPos} 
          color="#ff3333" 
          label="o光" 
          labelColor="#cc0000" 
          showArrowHead={false} // Continuous line to exit
      />
      {/* EXITING O-Ray (From Bottom Surface out) */}
      {/* Exiting ray is parallel to incident ray */}
      <VectorArrow 
          origin={oExitPos} 
          dir={incidentDir} 
          length={3} 
          color="#ff3333" 
      />


      {/* INTERNAL E-Ray (From Origin to Bottom Surface) */}
      <VectorArrow 
          origin={origin} 
          endPoint={eExitPos} 
          color="#00cc44" 
          label="e光" 
          labelColor="#008800" 
          showArrowHead={false} 
      />
      {/* EXITING E-Ray */}
      <VectorArrow 
          origin={eExitPos} 
          dir={incidentDir} 
          length={3} 
          color="#00cc44" 
      />

      {/* Optic Axis Visualization (Line through origin) */}
      <Line 
        points={[opticAxis.clone().multiplyScalar(-5), opticAxis.clone().multiplyScalar(5)]} 
        color="#000000" 
        dashed 
        dashSize={0.2} 
        gapSize={0.1} 
        lineWidth={1.5}
      />
      <Billboard position={opticAxis.clone().multiplyScalar(5.2)}>
        <Text color="black" fontSize={0.35} outlineWidth={0.03} outlineColor="white">
           光轴
        </Text>
      </Billboard>

      {/* Huygens Surfaces */}
      {showHuygens && (
        <HuygensSurfaces no={no} ne={ne} opticAxis={opticAxis} />
      )}

      {/* Principal Planes */}
      {showPrincipalPlanes && (
        <>
            {/* O-Ray Principal Plane: Contains Optic Axis and O-Ray */}
            <PrincipalPlane 
                normal={new THREE.Vector3(0,0,0)} // computed inside
                axis={opticAxis} 
                rayDir={oDir} 
                color="#ff4444" 
                label="o光主平面" 
            />
             {/* E-Ray Principal Plane: Contains Optic Axis and E-Ray */}
             <PrincipalPlane 
                normal={new THREE.Vector3(0,0,0)} 
                axis={opticAxis} 
                rayDir={eDir} 
                color="#00dd00" 
                label="e光主平面" 
            />
        </>
      )}

    </>
  );
};

export const BirefringenceScene = ({ config }: SceneProps) => {
  return (
    <Canvas camera={{ position: [8, 6, 8], fov: 45 }} className="w-full h-full bg-white">
      <SceneContent config={config} />
    </Canvas>
  );
};