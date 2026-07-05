import { ContactShadows, OrbitControls, Sparkles } from "@react-three/drei";
import {
  Canvas,
  useFrame,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Plane, Vector2, Vector3 } from "three";
import type { Group } from "three";
import type { BuildingInstance, CityState } from "../city/cityTypes";
import { BuildingPrimitive } from "./BuildingPrimitive";
import { DEFAULT_CAMERA_POSITION } from "./cameraRig";
import { ISLAND_STATIC_PROPS } from "./islandDecor";

type CitySceneProps = {
  city: CityState;
  selectedBuildingId?: string | null;
  onSelectBuilding?: (buildingId: string) => void;
  onSetBuildingPosition?: (
    buildingId: string,
    position: BuildingInstance["position"],
  ) => void;
  onCommitBuildingPosition?: (
    buildingId: string,
    position: BuildingInstance["position"],
    previousPosition?: BuildingInstance["position"],
  ) => void;
};

type DragControllerProps = {
  draggingBuildingId: string | null;
  onDragPosition: (
    buildingId: string,
    position: BuildingInstance["position"],
  ) => void;
  onCommitDragPosition: (
    buildingId: string,
    position: BuildingInstance["position"],
  ) => void;
  onStopDragging: () => void;
};

function IslandBase() {
  const islandRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (!islandRef.current) return;
    islandRef.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.025;
  });

  return (
    <group ref={islandRef}>
      <mesh receiveShadow position={[0, -0.2, 0]}>
        <cylinderGeometry args={[3.66, 3.86, 0.38, 28]} />
        <meshStandardMaterial color="#ccd3cd" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.47, 0]}>
        <cylinderGeometry args={[3.9, 4.08, 0.28, 28]} />
        <meshStandardMaterial color="#8fa3a7" roughness={0.86} />
      </mesh>
      <mesh receiveShadow position={[0, -0.03, 0]}>
        <cylinderGeometry args={[3.26, 3.42, 0.18, 28]} />
        <meshStandardMaterial color="#f1dfbd" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[2.84, 3.02, 0.08, 28]} />
        <meshStandardMaterial color="#f7ead2" roughness={0.82} />
      </mesh>
      <IslandProps />
    </group>
  );
}

function WaterSurface() {
  const waterRef = useRef<Group>(null);
  const rippleRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y = -0.58 + Math.sin(clock.elapsedTime * 0.55) * 0.015;
    }
    if (rippleRef.current) {
      const pulse = 1 + Math.sin(clock.elapsedTime * 0.8) * 0.018;
      rippleRef.current.scale.set(pulse, 1, pulse);
      rippleRef.current.rotation.y = clock.elapsedTime * 0.025;
    }
  });

  return (
    <group ref={waterRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <circleGeometry args={[15.5, 96]} />
        <meshStandardMaterial
          color="#73e6ef"
          roughness={0.42}
          metalness={0.02}
          transparent
          opacity={0.62}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.065, 0]}>
        <circleGeometry args={[7.0, 72]} />
        <meshBasicMaterial color="#d4ffff" transparent opacity={0.18} />
      </mesh>
      <group ref={rippleRef} position={[0, -0.035, 0]}>
        {[4.02, 4.36, 4.76].map((radius, index) => (
          <mesh key={radius} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[radius, 0.018 + index * 0.004, 8, 96]} />
            <meshBasicMaterial
              color="#efffff"
              transparent
              opacity={0.42 - index * 0.08}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, -0.03, 1.7]}>
        <circleGeometry args={[2.45, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.8, -0.025, -1.2]}>
        <circleGeometry args={[1.85, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
      </mesh>
    </group>
  );
}

function LowpolyTree({
  position,
  color = "#79b965",
}: {
  position: [number, number, number];
  color?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.58, 6]} />
        <meshStandardMaterial color="#8b623c" />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
    </group>
  );
}

function IslandProps() {
  return (
    <group>
      {ISLAND_STATIC_PROPS.map((tree) => (
        <LowpolyTree key={tree.position.join(",")} {...tree} />
      ))}
    </group>
  );
}

function SceneLights() {
  return (
    <>
      <ambientLight intensity={1.05} />
      <hemisphereLight args={["#fff8dc", "#72d8e6", 1.08]} />
      <directionalLight
        castShadow
        position={[3.6, 8.5, 5.2]}
        intensity={2.28}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </>
  );
}

function DragController({
  draggingBuildingId,
  onDragPosition,
  onCommitDragPosition,
  onStopDragging,
}: DragControllerProps) {
  const { camera, gl, raycaster } = useThree();
  const pointer = useMemo(() => new Vector2(), []);
  const groundPlane = useMemo(() => new Plane(new Vector3(0, 1, 0), 0), []);
  const hitPoint = useMemo(() => new Vector3(), []);

  useEffect(() => {
    if (!draggingBuildingId) return;

    const activeBuildingId = draggingBuildingId;
    let lastPosition: BuildingInstance["position"] | null = null;

    function projectPointer(event: PointerEvent) {
      const bounds = gl.domElement.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;

      pointer.set(x * 2 - 1, -(y * 2 - 1));
      raycaster.setFromCamera(pointer, camera);

      const hit = raycaster.ray.intersectPlane(groundPlane, hitPoint);
      if (!hit) return null;

      return {
        x: hit.x,
        y: 0,
        z: hit.z,
      };
    }

    function handlePointerMove(event: PointerEvent) {
      const position = projectPointer(event);
      if (!position) return;

      event.preventDefault();
      lastPosition = position;
      onDragPosition(activeBuildingId, position);
    }

    function finishDrag(event: PointerEvent) {
      const position = projectPointer(event) ?? lastPosition;
      if (position) {
        onCommitDragPosition(activeBuildingId, position);
      }
      onStopDragging();
    }

    window.addEventListener("pointermove", handlePointerMove, {
      passive: false,
    });
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, [
    camera,
    draggingBuildingId,
    gl.domElement,
    groundPlane,
    hitPoint,
    onCommitDragPosition,
    onDragPosition,
    onStopDragging,
    pointer,
    raycaster,
  ]);

  return null;
}

export function CityScene({
  city,
  selectedBuildingId = null,
  onSelectBuilding,
  onSetBuildingPosition,
  onCommitBuildingPosition,
}: CitySceneProps) {
  const [draggingBuildingId, setDraggingBuildingId] = useState<string | null>(
    null,
  );
  const dragStartPositionRef = useRef<BuildingInstance["position"] | null>(null);
  const startBuildingDrag = useCallback(
    (buildingId: string, event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      event.nativeEvent.preventDefault();
      onSelectBuilding?.(buildingId);

      if (onSetBuildingPosition && onCommitBuildingPosition) {
        dragStartPositionRef.current =
          city.buildings.find((building) => building.id === buildingId)
            ?.position ?? null;
        setDraggingBuildingId(buildingId);
      }
    },
    [
      city.buildings,
      onCommitBuildingPosition,
      onSelectBuilding,
      onSetBuildingPosition,
    ],
  );
  const stopBuildingDrag = useCallback(() => {
    setDraggingBuildingId(null);
    dragStartPositionRef.current = null;
  }, []);
  const setDragPosition = useCallback(
    (buildingId: string, position: BuildingInstance["position"]) => {
      onSetBuildingPosition?.(buildingId, position);
    },
    [onSetBuildingPosition],
  );
  const commitDragPosition = useCallback(
    (buildingId: string, position: BuildingInstance["position"]) => {
      onCommitBuildingPosition?.(
        buildingId,
        position,
        dragStartPositionRef.current ?? undefined,
      );
    },
    [onCommitBuildingPosition],
  );

  return (
    <div className="city-scene" aria-label="专注城市 3D 场景">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: DEFAULT_CAMERA_POSITION, fov: 43 }}
      >
        <color attach="background" args={["#dffaff"]} />
        <fog attach="fog" args={["#dffaff", 9, 19]} />
        <SceneLights />
        <WaterSurface />
        <IslandBase />
        <DragController
          draggingBuildingId={draggingBuildingId}
          onDragPosition={setDragPosition}
          onCommitDragPosition={commitDragPosition}
          onStopDragging={stopBuildingDrag}
        />
        {city.buildings.map((building) => (
          <BuildingPrimitive
            key={building.id}
            building={building}
            isRecentlyUpgraded={city.lastUpgradeBuildingIds?.includes(building.id)}
            isSelected={selectedBuildingId === building.id}
            isDragging={draggingBuildingId === building.id}
            onPointerDown={(event) => startBuildingDrag(building.id, event)}
          />
        ))}
        <Sparkles
          count={28}
          speed={0.24}
          size={2.2}
          scale={[6, 1.2, 6]}
          position={[0, 1.6, 0]}
          color="#fff0a3"
        />
        <ContactShadows
          position={[0, -0.02, 0]}
          opacity={0.18}
          scale={8}
          blur={2.2}
          far={4.5}
        />
        <OrbitControls
          enabled={!draggingBuildingId}
          enablePan={false}
          minDistance={5}
          maxDistance={11}
          maxPolarAngle={Math.PI / 2.12}
        />
      </Canvas>
    </div>
  );
}
