import { useFrame } from "@react-three/fiber";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";

// Default shaders if none are provided or fetch fails
const defaultVertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const defaultFragmentShader = `
  uniform float u_time;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    // Add basic lighting
    vec3 lightPos = vec3(2.0 * cos(u_time), 2.0, 2.0 * sin(u_time));
    vec3 lightDir = normalize(lightPos - vPosition);
    
    // Calculate diffuse lighting
    float diff = max(dot(vNormal, lightDir), 0.0);
    vec3 diffuse = vec3(0.7, 0.8, 1.0) * diff;
    
    // Add ambient light
    vec3 ambient = vec3(0.3);
    
    // Combine lighting with a base color that changes over time
    vec3 color = vec3(vUv.x, abs(cos(u_time)), vUv.y);
    vec3 finalColor = color * (ambient + diffuse);
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

interface DynamicShaderMeshProps {
  vertexShader?: string;
  fragmentShader?: string;
  uniforms?: { [key: string]: { value: any } };
  geometry?: THREE.BufferGeometry;
  meshProps?: any;
  onShaderError?: (error: string) => void;
}

/**
 * DynamicShaderMesh Component
 * Renders a mesh with dynamically provided shaders and uniforms.
 */
export function DynamicShaderMesh({
    vertexShader = defaultVertexShader,
    fragmentShader = defaultFragmentShader,
    uniforms = { u_time: { value: 0.0 }, u_frame: { value: 0 } },
    geometry,
    meshProps,
    onShaderError
  }: DynamicShaderMeshProps) {
    // Ref to access the material directly
    const materialRef = useRef<THREE.ShaderMaterial | null>(null);
    const [shaderError, setShaderError] = useState<string | null>(null);
  
    // Memoize the shader material arguments to prevent unnecessary recreation
    const shaderArgs = useMemo(() => ({
      uniforms: uniforms,
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
    }), [uniforms, vertexShader, fragmentShader]);

    // Test shader compilation
    useEffect(() => {
      try {
        // Create a temporary shader material to test compilation
        const testMaterial = new THREE.ShaderMaterial({
          vertexShader,
          fragmentShader,
          uniforms
        });
        
        // Force compilation
        const renderer = new THREE.WebGLRenderer();
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera();
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(), testMaterial);
        scene.add(mesh);
        renderer.compile(scene, camera);
        
        // If we get here, compilation succeeded
        setShaderError(null);
        renderer.dispose();
      } catch (error) {
        console.error('Shader compilation error:', error);
        setShaderError(error instanceof Error ? error.message : 'Unknown shader error');
        onShaderError?.(error instanceof Error ? error.message : 'Unknown shader error');
      }
    }, [vertexShader, fragmentShader]);
  
    // Use useFrame to update uniforms (e.g., time for animation)
    useFrame(({ clock }) => {
      if (!shaderError && materialRef.current?.uniforms) {
        materialRef.current.uniforms.u_time.value = clock.getElapsedTime();
        materialRef.current.uniforms.u_frame.value += 1;
      }
    });

    // Default to a BoxGeometry if none is provided
    const meshGeometry = useMemo(() => geometry || new THREE.BoxGeometry(1, 1, 1), [geometry]);
  
    if (shaderError) {
      // Render a red wireframe box to indicate shader error
      return (
        <mesh geometry={meshGeometry} {...meshProps}>
          <meshBasicMaterial color="red" wireframe={true} />
        </mesh>
      );
    }
  
    return (
      <mesh geometry={meshGeometry} {...meshProps}>
        <shaderMaterial
          key={vertexShader + fragmentShader}
          ref={materialRef}
          args={[shaderArgs]}
          side={THREE.DoubleSide}
          needsUpdate={true}
        />
      </mesh>
    );
  }
  