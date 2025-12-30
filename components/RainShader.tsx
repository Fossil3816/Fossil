
import React, { useEffect, useRef } from 'react';

interface RainShaderProps {
  backgroundTexture: HTMLImageElement | HTMLVideoElement | null;
  rainAmount: number;
  fogAmount: number;
  refraction: number;
}

export const RainShader: React.FC<RainShaderProps> = ({ 
  backgroundTexture, 
  rainAmount, 
  fogAmount, 
  refraction 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(0);
  const startTime = useRef<number>(Date.now());

  const vertexShaderSource = `
    attribute vec2 position;
    varying vec2 vUv;
    void main() {
      vUv = position * 0.5 + 0.5;
      vUv.y = 1.0 - vUv.y;
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const fragmentShaderSource = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform sampler2D uBackground;
    uniform float uRainAmount;
    uniform float uFogAmount;
    uniform float uRefraction;
    uniform bool uHasTexture;

    // --- 噪声与随机辅助函数 ---
    float Hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
    }

    vec3 Hash13(float p) {
       vec3 p3 = fract(vec3(p) * vec3(.1031, .1136, .1378));
       p3 += dot(p3, p3.yzx + 19.19);
       return fract(vec3((p3.x + p3.y) * p3.z, (p3.x + p3.z) * p3.y, (p3.y + p3.z) * p3.x));
    }

    // --- 1. 极细冷凝水雾层 ---
    vec2 MistLayer(vec2 uv) {
        vec2 st = uv * 80.0; // 极高频
        vec2 id = floor(st);
        st = fract(st) - 0.5;
        float h = Hash21(id);
        
        // 随机偏移
        vec2 p = (vec2(Hash21(id + 1.0), Hash21(id + 2.0)) - 0.5) * 0.4;
        float d = length(st - p);
        
        // 微型圆珠，极其细小
        float mask = smoothstep(0.2, 0.1, d) * smoothstep(0.0, 0.5, h);
        return (st - p) * mask * 0.05; // 极小的扰动
    }

    // --- 2. 静态中型圆润水滴 ---
    vec2 StaticDrops(vec2 uv, float t) {
        vec2 st = uv * 35.0; 
        vec2 id = floor(st);
        st = fract(st) - 0.5;
        vec3 n = Hash13(id.x * 107.1 + id.y * 593.2);
        
        vec2 p = (n.xy - 0.5) * 0.7;
        float d = length(st - p);
        
        // 圆润的边缘，更清晰的遮罩
        float mask = smoothstep(0.3, 0.25, d) * n.z;
        mask *= (0.4 + 0.6 * sin(t * 0.5 + n.z * 10.0)); // 呼吸感微动
        
        return (st - p) * mask * 0.25;
    }

    // --- 3. 动态滑落雨痕层 ---
    vec4 DropLayer(vec2 uv, float t) {
        vec2 grid = vec2(6.0, 1.0); 
        vec2 st = uv * grid;
        vec2 id = floor(st);
        st = fract(st) - 0.5;

        vec3 n = Hash13(id.x * 342.1);
        float speed = n.y * 0.4 + 0.3;
        float y = t * speed;
        float p = fract(y + n.z); 
        
        float wiggle = sin(y + sin(y * 0.5)) * 0.3; 
        float dropY = p - 0.5;
        vec2 dropPos = vec2(wiggle, dropY);
        
        float d = length(st - dropPos);
        
        // 核心大雨滴 - 圆润头部
        float mainDrop = smoothstep(0.12, 0.1, d);
        
        // 拖尾轨迹 - 逐渐变细且带断开
        float trailMask = smoothstep(-0.02, 0.02, (st.y - dropPos.y)); 
        trailMask *= smoothstep(0.12, 0.08, abs(st.x - dropPos.x)); 
        // 距离衰减让尾部变细
        trailMask *= smoothstep(0.5, -0.2, st.y - dropPos.y); 
        
        // 在轨迹上产生不均匀的“断连”小珠
        float tinyDrops = smoothstep(0.06, 0.02, length(vec2(st.x - dropPos.x, fract(st.y * 12.0) - 0.5)));
        float finalMask = mainDrop + trailMask * tinyDrops * 0.8;

        vec2 normal = (st - dropPos) * finalMask;
        
        return vec4(normal, finalMask, d);
    }

    void main() {
        vec2 uv = vUv;
        float t = uTime * 0.8;
        float aspect = uResolution.x / uResolution.y;
        vec2 correctedUv = uv * vec2(aspect, 1.0);
        
        // 计算各层扰动
        vec4 activeDrops = DropLayer(correctedUv, t);
        vec4 activeDrops2 = DropLayer(correctedUv * 2.1 + 15.4, t * 1.25);
        vec2 staticN = StaticDrops(correctedUv, t);
        vec2 mistN = MistLayer(correctedUv);
        
        // 合并法线
        vec2 totalNormal = activeDrops.xy + activeDrops2.xy + staticN + mistN;
        
        // 物理折射偏移
        // 在水珠中心减少偏移，边缘增加偏移，模拟凸透镜
        float dropMask = clamp(activeDrops.z + activeDrops2.z + length(staticN)*4.0, 0.0, 1.0);
        vec2 refractionOffset = totalNormal * uRefraction;
        vec2 finalUv = uv + refractionOffset;

        // 背景采样与模糊逻辑
        vec4 col;
        if(uHasTexture) {
            float baseBlur = uFogAmount * 0.02;
            // 水滴内部由于清洗作用，模糊度大幅降低，呈现清透感
            float clarity = (activeDrops.y + activeDrops2.y + length(staticN)*3.0);
            float blur = baseBlur * (1.0 - clamp(clarity * 1.5, 0.0, 1.0));
            blur = max(0.0005, blur);

            // 4-tap Box Blur
            vec4 blurred = vec4(0.0);
            blurred += texture2D(uBackground, finalUv + vec2(blur, 0.0));
            blurred += texture2D(uBackground, finalUv + vec2(-blur, 0.0));
            blurred += texture2D(uBackground, finalUv + vec2(0.0, blur));
            blurred += texture2D(uBackground, finalUv + vec2(0.0, -blur));
            col = blurred / 4.0;
        } else {
            float noise = sin(vUv.x * 5.0 + uTime) * cos(vUv.y * 5.0 - uTime) * 0.5 + 0.5;
            col = vec4(mix(vec3(0.08, 0.05, 0.15), vec3(0.15, 0.08, 0.3), noise), 1.0);
        }
        
        // --- 核心增强：电影级光照 ---
        vec3 lightDir = normalize(vec3(0.2, 0.8, 0.5)); // 斜上方光源
        // 构建3D法线
        float nz = sqrt(clamp(1.0 - dot(totalNormal, totalNormal), 0.0, 1.0));
        vec3 normal3D = normalize(vec3(totalNormal * 2.5, nz));
        
        // 1. 锐利高光 (Specular) - 水滴顶部的反光点
        float spec = pow(max(0.0, dot(normal3D, lightDir)), 64.0);
        col.rgb += spec * 0.6 * uRainAmount;
        
        // 2. 第二层微弱高光 - 增加立体感
        float spec2 = pow(max(0.0, dot(normal3D, lightDir)), 8.0);
        col.rgb += spec2 * 0.1 * uRainAmount;
        
        // 3. 菲涅尔反射 (Fresnel) - 边缘清透感
        float fresnel = pow(1.0 - max(0.0, normal3D.z), 4.0);
        col.rgb += fresnel * vec3(0.6, 0.7, 1.0) * 0.15;
        
        // 4. 暗部增强 - 增加深度
        float shadow = smoothstep(0.0, 0.5, length(totalNormal));
        col.rgb *= (1.0 - shadow * 0.1);

        // 5. 整体质感微调
        float vignette = 1.0 - length(uv - 0.5) * 0.6;
        col.rgb *= vignette;
        col.rgb *= (0.95 + 0.05 * Hash21(uv + uTime)); // 轻微胶片颗粒感

        gl_FragColor = col;
    }
  `;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl');
    if (!gl) return;

    const createShader = (gl: WebGLRenderingContext, type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, vertexShaderSource));
    gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'uTime');
    const resLoc = gl.getUniformLocation(program, 'uResolution');
    const rainLoc = gl.getUniformLocation(program, 'uRainAmount');
    const fogLoc = gl.getUniformLocation(program, 'uFogAmount');
    const refLoc = gl.getUniformLocation(program, 'uRefraction');
    const hasTexLoc = gl.getUniformLocation(program, 'uHasTexture');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      const elapsed = (Date.now() - startTime.current) / 1000;
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(resLoc, width, height);
      gl.uniform1f(rainLoc, rainAmount);
      gl.uniform1f(fogLoc, fogAmount);
      gl.uniform1f(refLoc, refraction);

      if (backgroundTexture) {
        gl.uniform1i(hasTexLoc, 1);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, backgroundTexture);
      } else {
        gl.uniform1i(hasTexLoc, 0);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestRef.current = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(requestRef.current);
  }, [backgroundTexture, rainAmount, fogAmount, refraction]);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
};
