import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const U = 1.0;
const KEY_GAP = 0.085;
const KEY_HEIGHT = 0.42;
const KEY_PRESS_DEPTH = 0.16;

// 60% ANSI layout matching physical KeyboardEvent.code
const KEY_ROWS = [
  [
    { code: 'Backquote', label: '`', shift: '~', width: 1, char: '`', shiftChar: '~' },
    { code: 'Digit1', label: '1', shift: '!', width: 1, char: '1', shiftChar: '!' },
    { code: 'Digit2', label: '2', shift: '@', width: 1, char: '2', shiftChar: '@' },
    { code: 'Digit3', label: '3', shift: '#', width: 1, char: '3', shiftChar: '#' },
    { code: 'Digit4', label: '4', shift: '$', width: 1, char: '4', shiftChar: '$' },
    { code: 'Digit5', label: '5', shift: '%', width: 1, char: '5', shiftChar: '%' },
    { code: 'Digit6', label: '6', shift: '^', width: 1, char: '6', shiftChar: '^' },
    { code: 'Digit7', label: '7', shift: '&', width: 1, char: '7', shiftChar: '&' },
    { code: 'Digit8', label: '8', shift: '*', width: 1, char: '8', shiftChar: '*' },
    { code: 'Digit9', label: '9', shift: '(', width: 1, char: '9', shiftChar: '(' },
    { code: 'Digit0', label: '0', shift: ')', width: 1, char: '0', shiftChar: ')' },
    { code: 'Minus', label: '-', shift: '_', width: 1, char: '-', shiftChar: '_' },
    { code: 'Equal', label: '=', shift: '+', width: 1, char: '=', shiftChar: '+' },
    { code: 'Backspace', label: '⌫', width: 2, kind: 'mod' }
  ],
  [
    { code: 'Tab', label: 'TAB', width: 1.5, kind: 'mod' },
    { code: 'KeyQ', label: 'Q', width: 1, char: 'q', shiftChar: 'Q' },
    { code: 'KeyW', label: 'W', width: 1, char: 'w', shiftChar: 'W' },
    { code: 'KeyE', label: 'E', width: 1, char: 'e', shiftChar: 'E' },
    { code: 'KeyR', label: 'R', width: 1, char: 'r', shiftChar: 'R' },
    { code: 'KeyT', label: 'T', width: 1, char: 't', shiftChar: 'T' },
    { code: 'KeyY', label: 'Y', width: 1, char: 'y', shiftChar: 'Y' },
    { code: 'KeyU', label: 'U', width: 1, char: 'u', shiftChar: 'U' },
    { code: 'KeyI', label: 'I', width: 1, char: 'i', shiftChar: 'I' },
    { code: 'KeyO', label: 'O', width: 1, char: 'o', shiftChar: 'O' },
    { code: 'KeyP', label: 'P', width: 1, char: 'p', shiftChar: 'P' },
    { code: 'BracketLeft', label: '[', shift: '{', width: 1, char: '[', shiftChar: '{' },
    { code: 'BracketRight', label: ']', shift: '}', width: 1, char: ']', shiftChar: '}' },
    { code: 'Backslash', label: '\\', shift: '|', width: 1.5, kind: 'mod', char: '\\', shiftChar: '|' }
  ],
  [
    { code: 'CapsLock', label: 'CAPS', width: 1.75, kind: 'mod' },
    { code: 'KeyA', label: 'A', width: 1, char: 'a', shiftChar: 'A' },
    { code: 'KeyS', label: 'S', width: 1, char: 's', shiftChar: 'S' },
    { code: 'KeyD', label: 'D', width: 1, char: 'd', shiftChar: 'D' },
    { code: 'KeyF', label: 'F', width: 1, char: 'f', shiftChar: 'F', homing: true },
    { code: 'KeyG', label: 'G', width: 1, char: 'g', shiftChar: 'G' },
    { code: 'KeyH', label: 'H', width: 1, char: 'h', shiftChar: 'H' },
    { code: 'KeyJ', label: 'J', width: 1, char: 'j', shiftChar: 'J', homing: true },
    { code: 'KeyK', label: 'K', width: 1, char: 'k', shiftChar: 'K' },
    { code: 'KeyL', label: 'L', width: 1, char: 'l', shiftChar: 'L' },
    { code: 'Semicolon', label: ';', shift: ':', width: 1, char: ';', shiftChar: ':' },
    { code: 'Quote', label: "'", shift: '"', width: 1, char: "'", shiftChar: '"' },
    { code: 'Enter', label: 'ENTER', width: 2.25, kind: 'accent' }
  ],
  [
    { code: 'ShiftLeft', label: 'SHIFT', width: 2.25, kind: 'mod' },
    { code: 'KeyZ', label: 'Z', width: 1, char: 'z', shiftChar: 'Z' },
    { code: 'KeyX', label: 'X', width: 1, char: 'x', shiftChar: 'X' },
    { code: 'KeyC', label: 'C', width: 1, char: 'c', shiftChar: 'C' },
    { code: 'KeyV', label: 'V', width: 1, char: 'v', shiftChar: 'V' },
    { code: 'KeyB', label: 'B', width: 1, char: 'b', shiftChar: 'B' },
    { code: 'KeyN', label: 'N', width: 1, char: 'n', shiftChar: 'N' },
    { code: 'KeyM', label: 'M', width: 1, char: 'm', shiftChar: 'M' },
    { code: 'Comma', label: ',', shift: '<', width: 1, char: ',', shiftChar: '<' },
    { code: 'Period', label: '.', shift: '>', width: 1, char: '.', shiftChar: '>' },
    { code: 'Slash', label: '/', shift: '?', width: 1, char: '/', shiftChar: '?' },
    { code: 'ShiftRight', label: 'SHIFT', width: 2.75, kind: 'mod' }
  ],
  [
    { code: 'ControlLeft', label: 'CTRL', width: 1.25, kind: 'mod' },
    { code: 'MetaLeft', label: 'CMD', width: 1.25, kind: 'mod' },
    { code: 'AltLeft', label: 'OPT', width: 1.25, kind: 'mod' },
    { code: 'Space', label: '', width: 6.25, kind: 'alpha', char: ' ' },
    { code: 'AltRight', label: 'OPT', width: 1.25, kind: 'mod' },
    { code: 'MetaRight', label: 'FN', width: 1.25, kind: 'mod' },
    { code: 'ContextMenu', label: 'MENU', width: 1.25, kind: 'mod' },
    { code: 'ControlRight', label: 'CTRL', width: 1.25, kind: 'mod' }
  ]
];

function drawKeycapTexture(spec, theme) {
  const pxW = Math.round(spec.width * 180);
  const pxH = 180;
  const canvas = document.createElement('canvas');
  canvas.width = pxW;
  canvas.height = pxH;
  const ctx = canvas.getContext('2d');

  const isAccent = spec.kind === 'accent';
  const isMod = spec.kind === 'mod';

  const bg = isAccent ? theme.keyAccentBg : isMod ? theme.keyModBg : theme.keyAlphaBg;
  const fg = isAccent ? theme.keyAccentText : isMod ? theme.keyModText : theme.keyAlphaText;

  // Base fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, pxW, pxH);

  // Subtle top bevel dish shading
  const grad = ctx.createRadialGradient(pxW / 2, pxH * 0.42, 10, pxW / 2, pxH / 2, pxW * 0.72);
  if (theme.name === 'daylight') {
    grad.addColorStop(0, isAccent ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.45)');
    grad.addColorStop(1, isAccent ? 'rgba(0,0,0,0.08)' : 'rgba(15,23,42,0.05)');
  } else {
    grad.addColorStop(0, isAccent ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0.22)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, pxW, pxH);

  // Subtle inner key rim border
  ctx.strokeStyle =
    theme.name === 'daylight'
      ? isAccent
        ? 'rgba(255,255,255,0.22)'
        : 'rgba(15,23,42,0.06)'
      : 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, pxW - 20, pxH - 20);

  // Draw legend
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (spec.code === 'Space') {
    // Sleek minimal bar mark on spacebar
    ctx.fillStyle = isAccent ? fg : theme.name === 'daylight' ? 'rgba(20,24,31,0.18)' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.roundRect(pxW * 0.32, pxH * 0.48, pxW * 0.36, 9, 5);
    ctx.fill();
  } else if (spec.shift) {
    ctx.font = '600 42px Inter, system-ui, sans-serif';
    ctx.globalAlpha = 0.62;
    ctx.fillText(spec.shift, pxW / 2, pxH * 0.32);
    ctx.globalAlpha = 1;
    ctx.font = '700 54px Inter, system-ui, sans-serif';
    ctx.fillText(spec.label, pxW / 2, pxH * 0.66);
  } else if (spec.label.length > 1) {
    ctx.font = '700 32px Inter, system-ui, sans-serif';
    ctx.fillText(spec.label, pxW / 2, pxH / 2 + 2);
  } else {
    ctx.font = '700 66px Inter, system-ui, sans-serif';
    ctx.fillText(spec.label, pxW / 2, pxH / 2 + 2);
  }

  // Homing bar on F and J
  if (spec.homing) {
    ctx.fillStyle = theme.name === 'daylight' ? 'rgba(232,93,36,0.75)' : 'rgba(255,140,66,0.85)';
    ctx.beginPath();
    ctx.roundRect(pxW * 0.35, pxH - 34, pxW * 0.3, 8, 4);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export class Keyboard3D {
  constructor(theme) {
    this.theme = theme;
    this.group = new THREE.Group();
    this.tiltPivot = new THREE.Group();
    this.group.add(this.tiltPivot);

    this.keys = new Map(); // code -> entry
    this.charToKey = new Map(); // char -> { code, needsShift }
    this.raycastMeshes = [];
    this.hintCodes = new Set();
    this.showHints = true;
    this.tiltDeg = 28;
    this.baseTiltRad = THREE.MathUtils.degToRad(this.tiltDeg);
    this.recoil = 0;

    this.buildChassis();
    this.buildKeys();
    this.applyTilt(this.tiltDeg);
  }

  buildChassis() {
    const innerW = 15 * U;
    const innerD = 5 * U;
    const outerW = innerW + 0.88;
    const outerD = innerD + 0.84;

    // Machined aluminum outer frame
    const caseGeo = new RoundedBoxGeometry(outerW, 0.72, outerD, 5, 0.16);
    this.caseMat = new THREE.MeshStandardMaterial({
      color: this.theme.caseColor,
      metalness: this.theme.caseMetalness,
      roughness: this.theme.caseRoughness
    });
    const caseMesh = new THREE.Mesh(caseGeo, this.caseMat);
    caseMesh.position.set(0, -0.38, 0);
    caseMesh.castShadow = true;
    caseMesh.receiveShadow = true;
    this.tiltPivot.add(caseMesh);

    // Recessed inner switch plate
    const plateGeo = new RoundedBoxGeometry(innerW + 0.18, 0.14, innerD + 0.16, 3, 0.04);
    this.plateMat = new THREE.MeshStandardMaterial({
      color: this.theme.plateColor,
      metalness: 0.4,
      roughness: 0.65
    });
    const plateMesh = new THREE.Mesh(plateGeo, this.plateMat);
    plateMesh.position.set(0, -0.04, 0);
    plateMesh.receiveShadow = true;
    this.tiltPivot.add(plateMesh);

    // Subtle accent status bar along front bezel
    const bezelGeo = new RoundedBoxGeometry(1.5, 0.055, 0.08, 2, 0.02);
    this.badgeMat = new THREE.MeshStandardMaterial({
      color: this.theme.badgeColor,
      emissive: this.theme.badgeColor,
      emissiveIntensity: 0.25,
      roughness: 0.3,
      metalness: 0.3
    });
    const badge = new THREE.Mesh(bezelGeo, this.badgeMat);
    badge.position.set(-outerW * 0.5 + 1.35, -0.01, outerD * 0.5 - 0.18);
    this.tiltPivot.add(badge);

    // Back desk riser feet
    const footGeo = new RoundedBoxGeometry(outerW - 1.2, 0.28, 0.35, 3, 0.08);
    const footMat = new THREE.MeshStandardMaterial({ color: 0x1a1e25, roughness: 0.85, metalness: 0.1 });
    const foot = new THREE.Mesh(footGeo, footMat);
    foot.position.set(0, -0.78, -outerD * 0.36);
    foot.castShadow = true;
    this.tiltPivot.add(foot);
  }

  buildKeys() {
    const startZ = -2 * U;

    KEY_ROWS.forEach((row, rowIdx) => {
      const totalWidth = row.reduce((sum, item) => sum + item.width * U, 0);
      let cursorX = -totalWidth / 2;
      const z = startZ + rowIdx * U;

      // Subtle sculpted profile angle per row like a real mechanical keyboard
      const rowAngle = (rowIdx - 2) * 0.032 - 0.035;

      row.forEach((spec) => {
        const keyW = spec.width * U - KEY_GAP;
        const keyD = U - KEY_GAP;

        const keyGroup = new THREE.Group();
        const centerX = cursorX + (spec.width * U) / 2;
        keyGroup.position.set(centerX, 0.22, z);
        keyGroup.rotation.x = rowAngle;

        // Keycap body
        const bodyGeo = new RoundedBoxGeometry(keyW, KEY_HEIGHT, keyD, 4, 0.075);
        const sideColor =
          spec.kind === 'accent'
            ? this.theme.keyAccentSide
            : spec.kind === 'mod'
              ? this.theme.keyModSide
              : this.theme.keyAlphaSide;

        const bodyMat = new THREE.MeshStandardMaterial({
          color: sideColor,
          roughness: spec.kind === 'accent' ? 0.36 : 0.48,
          metalness: 0.06,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0
        });

        const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
        bodyMesh.castShadow = true;
        bodyMesh.receiveShadow = true;
        bodyMesh.userData.keyCode = spec.code;
        keyGroup.add(bodyMesh);
        this.raycastMeshes.push(bodyMesh);

        // Top legend plate with crisp canvas texture
        const topGeo = new THREE.PlaneGeometry(keyW - 0.09, keyD - 0.09);
        const topTex = drawKeycapTexture(spec, this.theme);
        const topMat = new THREE.MeshStandardMaterial({
          map: topTex,
          roughness: 0.44,
          metalness: 0.04,
          emissive: new THREE.Color(0x000000),
          emissiveIntensity: 0
        });

        const topMesh = new THREE.Mesh(topGeo, topMat);
        topMesh.rotation.x = -Math.PI / 2;
        topMesh.position.y = KEY_HEIGHT / 2 + 0.002;
        topMesh.receiveShadow = true;
        topMesh.userData.keyCode = spec.code;
        keyGroup.add(topMesh);
        this.raycastMeshes.push(topMesh);

        this.tiltPivot.add(keyGroup);

        const entry = {
          spec,
          group: keyGroup,
          bodyMat,
          topMat,
          baseY: 0.22,
          currentY: 0.22,
          targetY: 0.22,
          isHeld: false,
          flashTimer: 0,
          flashDuration: 0.19,
          flashColor: new THREE.Color(this.theme.pressOkEmissive)
        };
        this.keys.set(spec.code, entry);

        if (spec.char !== undefined) {
          this.charToKey.set(spec.char, { code: spec.code, needsShift: false });
        }
        if (spec.shiftChar !== undefined) {
          this.charToKey.set(spec.shiftChar, { code: spec.code, needsShift: true });
        }

        cursorX += spec.width * U;
      });
    });
  }

  applyTilt(deg) {
    this.tiltDeg = deg;
    this.baseTiltRad = THREE.MathUtils.degToRad(deg);
    this.tiltPivot.rotation.x = this.baseTiltRad;
  }

  setShowHints(enabled) {
    this.showHints = enabled;
  }

  setTargetChar(ch) {
    this.hintCodes.clear();
    if (!ch) return false;
    const mapped = this.charToKey.get(ch);
    if (!mapped) return false;
    this.hintCodes.add(mapped.code);
    if (mapped.needsShift) {
      this.hintCodes.add('ShiftLeft');
      this.hintCodes.add('ShiftRight');
    }
    return mapped.needsShift;
  }

  triggerKeyDown(code, state = 'neutral') {
    const entry = this.keys.get(code);
    if (!entry) return;
    entry.isHeld = true;
    entry.targetY = entry.baseY - KEY_PRESS_DEPTH;
    entry.flashTimer = entry.flashDuration;

    if (state === 'correct') {
      entry.flashColor.setHex(this.theme.pressOkEmissive);
    } else if (state === 'wrong') {
      entry.flashColor.setHex(this.theme.pressBadEmissive);
    } else {
      entry.flashColor.setHex(this.theme.pressModEmissive);
    }

    // Subtle physical chassis bump
    this.recoil = Math.min(0.025, this.recoil + 0.011);
  }

  triggerKeyUp(code) {
    const entry = this.keys.get(code);
    if (!entry) return;
    entry.isHeld = false;
    entry.targetY = entry.baseY;
  }

  pulseKey(code, state = 'neutral') {
    this.triggerKeyDown(code, state);
    setTimeout(() => this.triggerKeyUp(code), 65);
  }

  update(dt, elapsed) {
    const lerpSpeed = Math.min(1, dt * 42);
    const pulse = 0.72 + Math.sin(elapsed * 5.2) * 0.28;

    // Tiny micro-recoil when typing hard/fast
    this.recoil = THREE.MathUtils.lerp(this.recoil, 0, Math.min(1, dt * 26));
    this.tiltPivot.rotation.x = this.baseTiltRad - this.recoil * 0.28;
    this.tiltPivot.position.y = -this.recoil * 0.65;

    this.keys.forEach((entry, code) => {
      entry.currentY = THREE.MathUtils.lerp(entry.currentY, entry.targetY, lerpSpeed);
      entry.group.position.y = entry.currentY;

      if (entry.flashTimer > 0) {
        entry.flashTimer = Math.max(0, entry.flashTimer - dt);
      }

      const isHint = this.showHints && this.hintCodes.has(code);
      const isFlashing = entry.flashTimer > 0 || entry.isHeld;

      if (isFlashing) {
        const strength = entry.isHeld ? 0.65 : (entry.flashTimer / entry.flashDuration) * 0.75;
        entry.bodyMat.emissive.copy(entry.flashColor);
        entry.bodyMat.emissiveIntensity = strength * 0.9;
        entry.topMat.emissive.copy(entry.flashColor);
        entry.topMat.emissiveIntensity = strength * 0.48;
      } else if (isHint) {
        entry.bodyMat.emissive.setHex(this.theme.hintEmissive);
        entry.bodyMat.emissiveIntensity = this.theme.hintIntensity * pulse;
        entry.topMat.emissive.setHex(this.theme.hintEmissive);
        entry.topMat.emissiveIntensity = this.theme.hintIntensity * 0.52 * pulse;
      } else {
        entry.bodyMat.emissiveIntensity = THREE.MathUtils.lerp(entry.bodyMat.emissiveIntensity, 0, dt * 14);
        entry.topMat.emissiveIntensity = THREE.MathUtils.lerp(entry.topMat.emissiveIntensity, 0, dt * 14);
      }
    });
  }

  applyTheme(theme) {
    this.theme = theme;
    this.caseMat.color.setHex(theme.caseColor);
    this.caseMat.metalness = theme.caseMetalness;
    this.caseMat.roughness = theme.caseRoughness;
    this.plateMat.color.setHex(theme.plateColor);
    this.badgeMat.color.setHex(theme.badgeColor);
    this.badgeMat.emissive.setHex(theme.badgeColor);

    this.keys.forEach((entry) => {
      const { spec, bodyMat, topMat } = entry;
      const sideColor =
        spec.kind === 'accent'
          ? theme.keyAccentSide
          : spec.kind === 'mod'
            ? theme.keyModSide
            : theme.keyAlphaSide;
      bodyMat.color.setHex(sideColor);
      bodyMat.roughness = spec.kind === 'accent' ? 0.36 : 0.48;

      if (topMat.map) topMat.map.dispose();
      topMat.map = drawKeycapTexture(spec, theme);
      topMat.needsUpdate = true;
    });
  }

  dispose() {
    this.keys.forEach((entry) => {
      if (entry.topMat.map) entry.topMat.map.dispose();
      entry.topMat.dispose();
      entry.bodyMat.dispose();
    });
  }
}
