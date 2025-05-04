import React, { useRef, useEffect } from 'react'

const WebGL2Component = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2') // Request WebGL 2 context

    if (!gl) {
      console.error('WebGL 2 not supported')
      return
    }

    // Basic setup: Clear color and viewport
    gl.clearColor(0.0, 0.0, 0.0, 1.0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    
    // Example: Draw a triangle
    const vertexShaderSource = `
      #version 300 es
      in vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `

    const fragmentShaderSource = `
      #version 300 es
      precision mediump float;
      out vec4 outColor;
      void main() {
        outColor = vec4(1.0, 0.0, 0.0, 1.0); // Red color
      }
    `

    // Compile shaders and link program (omitted for brevity)
    // ...

    // Set up vertex buffer and attributes
    const positionBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
    const positions = [
      0, 0.5,
      -0.5, -0.5,
      0.5, -0.5,
    ]
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW)

    // Render loop
    const render = () => {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      
      // Draw triangle
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      
      requestAnimationFrame(render)
    }
    render()

    // Cleanup
    return () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext() // Handle context loss [[7]]
      gl.deleteBuffer(positionBuffer)
    }
  }, [])

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%' }} />
}

export default WebGL2Component