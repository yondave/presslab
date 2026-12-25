import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createCycloramaTexture(theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, theme.cycloramaTop);
  grad.addColorStop(0.42, theme.cycloramaMid);
  grad.addColorStop(0.75, theme.cycloramaFloor);
  grad.addColorStop(1.0, theme.cycloramaMid);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle softbox radial glow centered behind the floating 3D words
  const glow = ctx.createRadialGradient(256, 360, 20, 256, 360, 320);
  if (theme.name === 'daylight') {
    glow.addColorStop(0, 'rgba(255,255,255,0.58)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    glow.addColorStop(0, 'rgba(255,140,66,0.12)');
    glow.addColorStop(0.55, 'rgba(96,165,250,0.06)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
  }
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class StudioScene {
  constructor(canvas, theme) {
    this.canvas = canvas;
    this.theme = theme;
    this.parallaxEnabled = true;
    this.pointerTarget = { x: 0, y: 0 };
    this.pointerCurrent = { x: 0, y: 0 };

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(theme.bgColor);
    this.scene.fog = new THREE.Fog(theme.fogColor, 19, 44);

    // Subtle studio reflection environment (zero external HDR files needed)
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = theme.envIntensity;

    // Product photography camera lens
    this.camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 120);
    this.baseCamPos = new THREE.Vector3(0, 3.85, 19.6);
    this.lookTarget = new THREE.Vector3(0, 0.25, -0.35);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.lookTarget);

    this.buildLights();
    this.buildCyclorama();
    this.buildShadowPlane();

    this.onResize = this.handleResize.bind(this);
    this.onPointerMove = this.handlePointerMove.bind(this);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove);

    this.handleResize();
  }

  buildLights() {
    this.hemiLight = new THREE.HemisphereLight(
      this.theme.hemiSky,
      this.theme.hemiGround,
      this.theme.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    // Warm main softbox key light
    this.keyLight = new THREE.DirectionalLight(this.theme.keyLightColor, this.theme.keyLightIntensity);
    this.keyLight.position.set(6.5, 11.5, 9.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 34;
    const d = 12;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.03;
    this.scene.add(this.keyLight);

    // Cool opposite fill light
    this.fillLight = new THREE.DirectionalLight(this.theme.fillLightColor, this.theme.fillLightIntensity);
    this.fillLight.position.set(-9, 5.5, 5);
    this.scene.add(this.fillLight);

    // Crisp rim light from behind to trace the beveled 3D letters & keycaps
    this.rimLight = new THREE.DirectionalLight(this.theme.rimLightColor, this.theme.rimLightIntensity);
    this.rimLight.position.set(-1.5, 6.5, -10.5);
    this.scene.add(this.rimLight);
  }

  buildCyclorama() {
    // Seamless curved studio sweep (floor curving smoothly into backdrop wall)
    const width = 56;
    const segmentsY = 36;
    const geo = new THREE.PlaneGeometry(width, 38, 1, segmentsY);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i); // +19 top -> -19 bottom
      if (y < -2.2) {
        // Forward studio floor extending beneath keyboard
        const floorDist = -2.2 - y;
        pos.setY(i, -3.55);
        pos.setZ(i, -6.5 + floorDist);
      } else if (y < 3.2) {
        // Smooth concave cyclorama curve
        const t = (y - -2.2) / 5.4;
        const angle = t * (Math.PI / 2);
        const radius = 5.4;
        pos.setY(i, -3.55 + radius - Math.cos(angle) * radius);
        pos.setZ(i, -6.5 - Math.sin(angle) * radius);
      } else {
        // Vertical studio back wall
        const wallHeight = y - 3.2;
        pos.setY(i, -3.55 + 5.4 + wallHeight);
        pos.setZ(i, -11.9);
      }
    }
    geo.computeVertexNormals();

    this.cycTex = createCycloramaTexture(this.theme);
    this.cycMat = new THREE.MeshStandardMaterial({
      map: this.cycTex,
      roughness: 0.94,
      metalness: 0.0
    });

    const cyc = new THREE.Mesh(geo, this.cycMat);
    cyc.receiveShadow = true;
    this.scene.add(cyc);
  }

  buildShadowPlane() {
    // Subtle desk contact mat right beneath the keyboard for rich grounding
    const matGeo = new THREE.PlaneGeometry(24, 11.5);
    this.shadowMat = new THREE.ShadowMaterial({
      opacity: this.theme.shadowOpacity
    });
    const shadowPlane = new THREE.Mesh(matGeo, this.shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -3.53, 1.4);
    shadowPlane.receiveShadow = true;
    this.scene.add(shadowPlane);
  }

  setParallax(enabled) {
    this.parallaxEnabled = enabled;
    if (!enabled) {
      this.pointerTarget.x = 0;
      this.pointerTarget.y = 0;
    }
  }

  handlePointerMove(e) {
    if (!this.parallaxEnabled) return;
    this.pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
  }

  handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    this.camera.aspect = aspect;

    // Ensure full 16u keyboard width + breathing room fits horizontally at every aspect ratio
    const halfFovV = THREE.MathUtils.degToRad(this.camera.fov / 2);
    const neededHalfWidth = 9.4; // keyboard half-width (~8.0) + generous studio side margins
    const distForWidth = neededHalfWidth / (Math.tan(halfFovV) * Math.max(0.55, aspect));
    const camZ = Math.max(19.6, distForWidth + 2.4);
    const camY = 3.85 + Math.max(0, camZ - 19.6) * 0.14;
    this.baseCamPos.set(0, camY, camZ);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  update(dt) {
    const lerp = Math.min(1, dt * 4.5);
    this.pointerCurrent.x = THREE.MathUtils.lerp(this.pointerCurrent.x, this.pointerTarget.x, lerp);
    this.pointerCurrent.y = THREE.MathUtils.lerp(this.pointerCurrent.y, this.pointerTarget.y, lerp);

    this.camera.position.x = this.baseCamPos.x + this.pointerCurrent.x * 0.65;
    this.camera.position.y = this.baseCamPos.y - this.pointerCurrent.y * 0.35;
    this.camera.position.z = this.baseCamPos.z;
    this.camera.lookAt(this.lookTarget);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  applyTheme(theme) {
    this.theme = theme;
    this.scene.background.setHex(theme.bgColor);
    this.scene.fog.color.setHex(theme.fogColor);
    this.scene.environmentIntensity = theme.envIntensity;

    this.hemiLight.color.setHex(theme.hemiSky);
    this.hemiLight.groundColor.setHex(theme.hemiGround);
    this.hemiLight.intensity = theme.hemiIntensity;

    this.keyLight.color.setHex(theme.keyLightColor);
    this.keyLight.intensity = theme.keyLightIntensity;

    this.fillLight.color.setHex(theme.fillLightColor);
    this.fillLight.intensity = theme.fillLightIntensity;

    this.rimLight.color.setHex(theme.rimLightColor);
    this.rimLight.intensity = theme.rimLightIntensity;

    this.shadowMat.opacity = theme.shadowOpacity;

    if (this.cycTex) this.cycTex.dispose();
    this.cycTex = createCycloramaTexture(theme);
    this.cycMat.map = this.cycTex;
    this.cycMat.needsUpdate = true;
  }

  dispose() {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    if (this.cycTex) this.cycTex.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
  }
}
