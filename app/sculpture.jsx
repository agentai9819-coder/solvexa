"use client";
import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { MathUtils } from "three";

function Monolith({ pointer }) {
  const group = useRef();
  useFrame(({clock}, delta) => {
    const target = pointer.current;
    group.current.rotation.y = MathUtils.damp(group.current.rotation.y, -.46 + Math.sin(clock.elapsedTime * .37) * .25 + target.x * .32, 4, delta);
    group.current.rotation.x = MathUtils.damp(group.current.rotation.x, .14 + target.y * .2 + Math.min(window.scrollY / 1700, .28), 4, delta);
    group.current.position.y = Math.sin(clock.elapsedTime * .75) * .12;
  });
  return <group ref={group} rotation={[.15,-.55,-.29]}>
    {[-1,0,1].map((tier) => <group key={tier} position={[tier*.35,tier*.33,tier*.33]} rotation={[0,tier*.18,0]}>
      <RoundedBox args={[2.3,3.65,.34]} radius={.045}>
        <meshPhysicalMaterial color={tier === 0 ? "#34435b" : "#1d2b42"} metalness={.78} roughness={.25} clearcoat={1} />
      </RoundedBox>
      <RoundedBox args={[2.37,3.72,.05]} radius={.022} position={[0,0,.2]}>
        <MeshTransmissionMaterial samples={2} resolution={128} transmission={.7} color="#8295b3" thickness={.35} roughness={.18} chromaticAberration={.025}/>
      </RoundedBox>
      {[-1,1].map(side => <group key={side}>
        <mesh position={[side*1.165,0,.226]}><boxGeometry args={[.017,3.66,.023]}/><meshStandardMaterial color="#dbc6a0" metalness={.65} roughness={.22} emissive="#8b7556" emissiveIntensity={.27}/></mesh>
        <mesh position={[0,side*1.83,.226]}><boxGeometry args={[2.34,.017,.023]}/><meshStandardMaterial color="#dbc6a0" metalness={.65} roughness={.22} emissive="#8b7556" emissiveIntensity={.27}/></mesh>
      </group>)}
    </group>)}
  </group>;
}

function ContextRecovery({ onContextLost }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onContextLost);
    return () => canvas.removeEventListener("webglcontextlost", onContextLost);
  }, [canvas, onContextLost]);
  return null;
}

export default function Sculpture({pointer, active, onContextLost}) {
  return <Canvas frameloop={active ? "always" : "never"} dpr={[1,1.35]} camera={{position:[0,0,8.2],fov:41}} gl={{alpha:true,antialias:true,powerPreference:"high-performance"}}>
    <ContextRecovery onContextLost={onContextLost}/>
    <ambientLight intensity={1.25}/>
    <directionalLight position={[-4,4,5]} color="#e5efff" intensity={4.8}/>
    <directionalLight position={[4,0,1]} color="#adc8ff" intensity={2}/>
    <pointLight position={[0,-3,3]} color="#a4c8ff" intensity={22}/>
    <Monolith pointer={pointer}/>
  </Canvas>;
}
