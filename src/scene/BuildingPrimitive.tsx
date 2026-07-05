import { Clone, Sparkles, useGLTF } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { Group, MeshBasicMaterial, PointLight } from "three";
import type { BuildingInstance } from "../city/cityTypes";
import { BUILDING_SPAWN_MS } from "./animationPresets";
import {
  BUILDING_MODEL_URLS,
  getBuildingModelAsset,
  getBuildingModelUrl,
  type BuildingModelAsset,
} from "./buildingModelAssets";

type BuildingPrimitiveProps = {
  building: BuildingInstance;
  isRecentlyUpgraded?: boolean;
  isSelected?: boolean;
  isDragging?: boolean;
  onPointerDown?: (event: ThreeEvent<PointerEvent>) => void;
};

const CATEGORY_COLORS = {
  study: {
    body: "#f4d678",
    roof: "#3f7cc9",
    trim: "#fff0b8",
    accent: "#ff9d58",
  },
  work: {
    body: "#f0a06c",
    roof: "#d55246",
    trim: "#ffe2be",
    accent: "#6b8d9f",
  },
  exercise: {
    body: "#72b86f",
    roof: "#2e7d4f",
    trim: "#d8f1a5",
    accent: "#8ad7cf",
  },
  reading: {
    body: "#d8b2e7",
    roof: "#8060c8",
    trim: "#fff2cf",
    accent: "#f0b75a",
  },
  rest: {
    body: "#95d8c6",
    roof: "#3d8f8a",
    trim: "#f3ffe8",
    accent: "#9fb7ff",
  },
  custom: {
    body: "#f5a9b8",
    roof: "#8f71dc",
    trim: "#ffe6ef",
    accent: "#ffd15c",
  },
} as const;

function easeOutBack(t: number) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

function SpawnHalo({
  color,
  boosted = false,
}: {
  color: string;
  boosted?: boolean;
}) {
  const opacity = boosted ? 0.52 : 0.32;
  const radius = boosted ? 0.92 : 0.72;

  return (
    <group position={[0, 0.018, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, boosted ? 0.034 : 0.025, 8, 42]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} />
      </mesh>
      {[-0.42, 0, 0.42].map((x, index) => (
        <mesh key={x} position={[x, 0.08 + index * 0.03, -0.62]}>
          <octahedronGeometry args={[boosted ? 0.08 : 0.06, 0]} />
          <meshBasicMaterial
            color="#fff4a5"
            transparent
            opacity={0.82}
          />
        </mesh>
      ))}
      {boosted ? (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.08, 0.015, 8, 52]} />
          <meshBasicMaterial color="#fff0a3" transparent opacity={0.36} />
        </mesh>
      ) : null}
    </group>
  );
}

function SelectionRing({
  color,
  dragging,
}: {
  color: string;
  dragging: boolean;
}) {
  const opacity = dragging ? 0.66 : 0.42;
  const radius = dragging ? 0.96 : 0.88;

  return (
    <group position={[0, 0.034, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.028, 8, 54]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.14, 0.012, 8, 54]} />
        <meshBasicMaterial
          color="#fff0a3"
          transparent
          opacity={dragging ? 0.38 : 0.24}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function UpgradeFlash({ color }: { color: string }) {
  const ringRef = useRef<Group>(null);
  const ringMaterialRef = useRef<MeshBasicMaterial>(null);
  const coreMaterialRef = useRef<MeshBasicMaterial>(null);
  const lightRef = useRef<PointLight>(null);
  const birthTime = useMemo(() => performance.now(), []);

  useFrame(() => {
    const elapsed = (performance.now() - birthTime) % 1400;
    const t = elapsed / 1400;
    const fade = 1 - t;
    const pulse = Math.sin(t * Math.PI);

    if (ringRef.current) {
      ringRef.current.scale.setScalar(0.72 + t * 0.82);
    }
    if (ringMaterialRef.current) {
      ringMaterialRef.current.opacity = 0.46 * fade;
    }
    if (coreMaterialRef.current) {
      coreMaterialRef.current.opacity = 0.2 * pulse;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 0.65 * pulse;
    }
  });

  return (
    <group>
      <pointLight
        ref={lightRef}
        color="#fff0a3"
        distance={2.6}
        position={[0, 1.05, 0]}
      />
      <group ref={ringRef} position={[0, 0.06, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.022, 8, 58]} />
          <meshBasicMaterial
            ref={ringMaterialRef}
            color={color}
            transparent
            opacity={0.36}
            depthWrite={false}
          />
        </mesh>
      </group>
      <mesh position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.8, 18, 12]} />
        <meshBasicMaterial
          ref={coreMaterialRef}
          color="#fff0a3"
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function HouseDetails({
  accent,
  trim,
  category,
  level,
}: {
  accent: string;
  trim: string;
  category: BuildingInstance["category"];
  level: BuildingInstance["level"];
}) {
  return (
    <>
      <mesh position={[0, 0.34, 0.43]}>
        <boxGeometry args={[0.22, 0.34, 0.035]} />
        <meshStandardMaterial color="#8f5a34" roughness={0.7} />
      </mesh>
      <mesh position={[-0.25, 0.52, 0.435]}>
        <boxGeometry args={[0.16, 0.2, 0.025]} />
        <meshStandardMaterial
          color={trim}
          emissive="#7a4a17"
          emissiveIntensity={0.08}
        />
      </mesh>
      <mesh position={[0.25, 0.52, 0.435]}>
        <boxGeometry args={[0.16, 0.2, 0.025]} />
        <meshStandardMaterial
          color={trim}
          emissive="#7a4a17"
          emissiveIntensity={0.08}
        />
      </mesh>
      {category === "study" || category === "reading" ? (
        <group position={[0, 0.12, 0.58]} rotation={[-0.18, 0, 0]}>
          <mesh position={[-0.09, 0, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.22]} />
            <meshStandardMaterial color={accent} roughness={0.78} />
          </mesh>
          <mesh position={[0.09, 0, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.22]} />
            <meshStandardMaterial color="#fff2cf" roughness={0.78} />
          </mesh>
        </group>
      ) : null}
      {category === "work" ? (
        <mesh position={[0.34, 1.22, -0.2]}>
          <boxGeometry args={[0.18, 0.42, 0.18]} />
          <meshStandardMaterial color="#8d7a67" roughness={0.8} />
        </mesh>
      ) : null}
      {category === "reading" ? (
        <mesh position={[0, 0.72, 0.56]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.68, 0.08, 0.16]} />
          <meshStandardMaterial color={accent} roughness={0.72} />
        </mesh>
      ) : null}
      {category === "custom" ? (
        <group position={[0.18, 1.42, 0.05]}>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.36, 6]} />
            <meshStandardMaterial color="#7c5c3d" />
          </mesh>
          <mesh position={[0.08, 0.02, 0]} rotation={[0, 0, -0.25]}>
            <coneGeometry args={[0.11, 0.18, 3]} />
            <meshStandardMaterial color={accent} />
          </mesh>
        </group>
      ) : null}
      {level >= 2 ? (
        <>
          <mesh position={[0.58, 0.56, -0.02]}>
            <boxGeometry args={[0.3, 0.76, 0.68]} />
            <meshStandardMaterial color={trim} roughness={0.82} />
          </mesh>
          <mesh position={[0.58, 1.04, -0.02]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.35, 0.42, 4]} />
            <meshStandardMaterial color={accent} roughness={0.74} />
          </mesh>
        </>
      ) : null}
    </>
  );
}

function ToyHouse({ building }: { building: BuildingInstance }) {
  const colors = CATEGORY_COLORS[building.category];

  return (
    <group>
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[1.08, 0.14, 1.08]} />
        <meshStandardMaterial color="#d8c79e" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.47, 0]}>
        <boxGeometry args={[0.84, 0.78, 0.84]} />
        <meshStandardMaterial color={colors.body} roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.06, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.72, 0.62, 4]} />
        <meshStandardMaterial color={colors.roof} roughness={0.72} />
      </mesh>
      <HouseDetails
        accent={colors.accent}
        trim={colors.trim}
        category={building.category}
        level={building.level}
      />
    </group>
  );
}

function ToyNature({ building }: { building: BuildingInstance }) {
  const colors = CATEGORY_COLORS[building.category];

  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.1, 12]} />
        <meshStandardMaterial color="#d5c790" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.13, 0.18, 0.62, 7]} />
        <meshStandardMaterial color="#8b623c" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <icosahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color={colors.body} roughness={0.78} />
      </mesh>
      <mesh position={[0.35, 0.72, 0.18]}>
        <icosahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color={colors.roof} roughness={0.78} />
      </mesh>
      {building.category === "rest" ? (
        <>
          <mesh position={[-0.38, 0.16, 0.28]}>
            <cylinderGeometry args={[0.18, 0.2, 0.08, 14]} />
            <meshStandardMaterial color="#bde9ed" roughness={0.5} />
          </mesh>
          <mesh position={[-0.38, 0.28, 0.28]}>
            <sphereGeometry args={[0.08, 12, 8]} />
            <meshStandardMaterial color="#f6fbff" roughness={0.4} />
          </mesh>
        </>
      ) : null}
      {building.level >= 2 ? (
        <>
          <mesh position={[0.46, 0.24, -0.36]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.5, 0.12, 0.16]} />
            <meshStandardMaterial color="#b98054" roughness={0.75} />
          </mesh>
          <mesh position={[-0.34, 0.22, -0.28]}>
            <sphereGeometry args={[0.12, 12, 8]} />
            <meshStandardMaterial color={colors.accent} roughness={0.8} />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function GlbBuildingModel({ asset }: { asset: BuildingModelAsset }) {
  const { displayOffset, displayScale, url } = asset;
  const gltf = useGLTF(url);

  return (
    <group position={displayOffset} scale={displayScale}>
      <Clone object={gltf.scene} />
    </group>
  );
}

Object.values(BUILDING_MODEL_URLS).forEach((url) => useGLTF.preload(url));

export function BuildingPrimitive({
  building,
  isRecentlyUpgraded = false,
  isSelected = false,
  isDragging = false,
  onPointerDown,
}: BuildingPrimitiveProps) {
  const groupRef = useRef<Group>(null);
  const [isHovered, setIsHovered] = useState(false);
  const birthTime = useMemo(() => performance.now(), []);
  const colors = CATEGORY_COLORS[building.category];
  const isNature =
    building.category === "exercise" || building.category === "rest";
  const levelLift = building.level >= 2 ? 0.18 : 0;
  const modelAsset = getBuildingModelAsset(building.buildingKey);
  const modelUrl = getBuildingModelUrl(building.buildingKey);
  const fallbackModel = isNature ? (
    <ToyNature building={building} />
  ) : (
    <ToyHouse building={building} />
  );

  useEffect(() => {
    if (!isHovered && !isDragging) return;

    const previousCursor = document.body.style.cursor;
    document.body.style.cursor = isDragging ? "grabbing" : "grab";

    return () => {
      document.body.style.cursor = previousCursor;
    };
  }, [isDragging, isHovered]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = performance.now() - birthTime;
    const t = clamp01(elapsed / BUILDING_SPAWN_MS);
    const spawn = easeOutBack(t);
    const idle = Math.sin(performance.now() * 0.0016 + building.position.x) * 0.018;
    const upgradePulse = isRecentlyUpgraded
      ? 1 + Math.sin(performance.now() * 0.005) * 0.035
      : 1;
    const selectedPulse = isDragging ? 1.05 : isSelected ? 1.02 : 1;
    const dragLift = isDragging ? 0.24 : 0;
    const scale =
      building.scale * upgradePulse * selectedPulse * (0.18 + 0.82 * spawn);

    group.position.set(
      building.position.x,
      building.position.y + levelLift + dragLift - (1 - t) * 0.42 + idle,
      building.position.z,
    );
    group.scale.setScalar(scale);
  });

  return (
    <group
      ref={groupRef}
      rotation={[0, building.rotationY, 0]}
      onPointerDown={onPointerDown}
      onPointerOver={(event) => {
        event.stopPropagation();
        setIsHovered(true);
      }}
      onPointerOut={() => setIsHovered(false)}
    >
      <SpawnHalo
        color={colors.accent}
        boosted={isRecentlyUpgraded}
      />
      {isSelected || isDragging || isHovered ? (
        <SelectionRing color={colors.accent} dragging={isDragging} />
      ) : null}
      {isRecentlyUpgraded ? (
        <>
          <UpgradeFlash color={colors.accent} />
          <Sparkles
            count={20}
            speed={0.35}
            size={1.9}
            scale={[1.9, 1.1, 1.9]}
            position={[0, 1.15, 0]}
            color="#fff0a3"
          />
        </>
      ) : null}
      {modelUrl ? (
        <Suspense fallback={fallbackModel}>
          {modelAsset ? <GlbBuildingModel asset={modelAsset} /> : fallbackModel}
        </Suspense>
      ) : (
        fallbackModel
      )}
    </group>
  );
}
