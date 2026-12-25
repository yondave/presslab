import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import helvetikerBoldJson from 'three/examples/fonts/helvetiker_bold.typeface.json';

const FONT_SIZE = 1.55;
const TEXT_DEPTH = 0.4;
const LETTER_TRACKING = 0.13;
const SPACE_WIDTH = 0.88;
const LINE_HEIGHT = 2.32;
const MAX_STAGE_WIDTH = 13.4;

export class Words3D {
  constructor(theme) {
    this.theme = theme;
    this.group = new THREE.Group();
    this.textContainer = new THREE.Group();
    this.group.add(this.textContainer);

    const loader = new FontLoader();
    this.font = loader.parse(helvetikerBoldJson);
    this.geoCache = new Map(); // char -> { geometry, width }

    this.chars = []; // { char, isSpace, mesh, material, basePos, state, animY, shake, targetZ, pop }
    this.activeIndex = 0;
    this.introProgress = 1;

    // Floating glowing 3D cursor bar beneath the active letter
    const cursorGeo = new RoundedBoxGeometry(1, 0.13, 0.24, 3, 0.05);
    this.cursorMat = new THREE.MeshStandardMaterial({
      color: theme.cursorColor,
      emissive: theme.cursorColor,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.2
    });
    this.cursorMesh = new THREE.Mesh(cursorGeo, this.cursorMat);
    this.cursorMesh.castShadow = true;
    this.cursorTargetPos = new THREE.Vector3(0, -1, 0.15);
    this.cursorTargetWidth = 0.8;
    this.textContainer.add(this.cursorMesh);

    this.spacePipGeo = new RoundedBoxGeometry(0.46, 0.11, 0.18, 2, 0.04);
  }

  getCharEntry(ch) {
    if (this.geoCache.has(ch)) return this.geoCache.get(ch);

    const geometry = new TextGeometry(ch, {
      font: this.font,
      size: FONT_SIZE,
      depth: TEXT_DEPTH,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: 0.048,
      bevelSize: 0.032,
      bevelOffset: 0,
      bevelSegments: 4
    });

    geometry.computeBoundingBox();
    const bb = geometry.boundingBox;
    const width = Math.max(0.32, bb.max.x - bb.min.x);
    // Center horizontally around 0; preserve native typography baseline (y = 0)
    // so descenders (g, j, p, q, y, comma, semicolon) drop naturally below the line
    geometry.translate(-bb.min.x - width / 2, 0, -TEXT_DEPTH / 2);

    const entry = { geometry, width, minY: bb.min.y };
    this.geoCache.set(ch, entry);
    return entry;
  }

  setText(text, activeIndex = 0) {
    // Clear previous glyphs
    this.chars.forEach((item) => {
      this.textContainer.remove(item.mesh);
      item.material.dispose();
    });
    this.chars = [];

    const words = text.split(' ');
    // Keep 1-3 words on one clean horizontal row so they never climb into the top HUD/strips
    const maxLineUnits = words.length <= 3 ? 999 : 18.5;
    const lines = [];
    let currentLine = [];
    let currentLineWidth = 0;

    words.forEach((word, wIdx) => {
      const wordWidth = this.measureWord(word);
      const extraSpace = currentLine.length > 0 ? SPACE_WIDTH : 0;

      if (currentLine.length > 0 && currentLineWidth + extraSpace + wordWidth > maxLineUnits && lines.length < 2) {
        lines.push({ words: currentLine, width: currentLineWidth });
        currentLine = [{ word, wordWidth, isFirstOverall: wIdx === 0 }];
        currentLineWidth = wordWidth;
      } else {
        currentLine.push({ word, wordWidth, isFirstOverall: wIdx === 0 });
        currentLineWidth += extraSpace + wordWidth;
      }
    });
    if (currentLine.length > 0) {
      lines.push({ words: currentLine, width: currentLineWidth });
    }

    const widestLine = Math.max(...lines.map((l) => l.width), 2);
    const totalHeight = lines.length * LINE_HEIGHT;
    const baseYOffset = (totalHeight - FONT_SIZE) / 2 - 0.15;

    lines.forEach((line, lineIdx) => {
      let cursorX = -line.width / 2;
      const lineY = baseYOffset - lineIdx * LINE_HEIGHT;

      line.words.forEach((item, wInLineIdx) => {
        // Space character before this word if it's not the very first word overall
        if (!item.isFirstOverall) {
          const isLineBreakSpace = wInLineIdx === 0;
          const pipMat = new THREE.MeshStandardMaterial({
            color: this.theme.spacePipPending,
            roughness: 0.4,
            metalness: 0.15,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0
          });
          const pip = new THREE.Mesh(this.spacePipGeo, pipMat);
          const pipX = isLineBreakSpace ? -line.width / 2 - 0.65 : cursorX + SPACE_WIDTH / 2;
          const pipY = isLineBreakSpace ? lineY + 0.35 : lineY + 0.16;
          pip.position.set(pipX, pipY, 0);
          pip.visible = !isLineBreakSpace;
          this.textContainer.add(pip);

          this.chars.push({
            char: ' ',
            isSpace: true,
            width: isLineBreakSpace ? 0.45 : SPACE_WIDTH,
            mesh: pip,
            material: pipMat,
            basePos: new THREE.Vector3(pipX, pipY, 0),
            state: 'pending',
            animY: 0,
            shake: 0,
            pop: 0
          });

          if (!isLineBreakSpace) {
            cursorX += SPACE_WIDTH;
          }
        }

        // Actual letters of the word
        for (let i = 0; i < item.word.length; i++) {
          const ch = item.word[i];
          const glyph = this.getCharEntry(ch);
          const mat = new THREE.MeshStandardMaterial({
            color: this.theme.textPending,
            roughness: 0.28,
            metalness: 0.18,
            emissive: new THREE.Color(0x000000),
            emissiveIntensity: 0
          });

          const mesh = new THREE.Mesh(glyph.geometry, mat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;

          const charX = cursorX + glyph.width / 2;
          mesh.position.set(charX, lineY, 0);
          this.textContainer.add(mesh);

          this.chars.push({
            char: ch,
            isSpace: false,
            width: glyph.width,
            minY: glyph.minY,
            mesh,
            material: mat,
            basePos: new THREE.Vector3(charX, lineY, 0),
            state: 'pending',
            animY: 0,
            shake: 0,
            pop: 0
          });

          cursorX += glyph.width + LETTER_TRACKING;
        }
        // trim trailing tracking for last char
        cursorX -= LETTER_TRACKING;
      });
    });

    // Scale dramatically so 1 word is BIG and heroic, and multi-word fits cleanly in frame
    const widthScale = MAX_STAGE_WIDTH / Math.max(widestLine, 4.8);
    const wordBonusScale = words.length === 1 ? 1.2 : words.length === 2 ? 1.0 : 0.9;
    const heightClamp = lines.length > 1 ? 0.78 : 1.22;
    const targetScale = Math.min(heightClamp, Math.min(widthScale, wordBonusScale));
    this.textContainer.scale.setScalar(targetScale);

    // Subtle vertical centering offset (slight downward tuck keeps Para+Coach strips clear)
    this.textContainer.position.y = lines.length > 1 ? -0.04 : -0.34;

    this.introProgress = 0;
    this.setActiveIndex(activeIndex);
    this.snapCursor();
  }

  measureWord(word) {
    let total = 0;
    for (let i = 0; i < word.length; i++) {
      total += this.getCharEntry(word[i]).width;
      if (i < word.length - 1) total += LETTER_TRACKING;
    }
    return total;
  }

  setActiveIndex(idx) {
    this.activeIndex = idx;
    this.chars.forEach((item, i) => {
      if (i < idx) {
        this.applyState(item, 'correct', false);
      } else if (i === idx) {
        this.applyState(item, 'current', false);
      } else {
        this.applyState(item, 'pending', false);
      }
    });
    this.updateCursorTarget();
  }

  markChar(idx, state) {
    const item = this.chars[idx];
    if (!item) return;
    this.applyState(item, state, true);
  }

  applyState(item, state, animate) {
    item.state = state;
    if (item.isSpace) {
      if (state === 'correct') {
        item.material.color.setHex(this.theme.spacePipDone);
        item.material.emissive.setHex(this.theme.spacePipDone);
        item.material.emissiveIntensity = 0.35;
      } else if (state === 'current') {
        item.material.color.setHex(this.theme.spacePipCurrent);
        item.material.emissive.setHex(this.theme.spacePipCurrent);
        item.material.emissiveIntensity = 0.6;
      } else if (state === 'wrong') {
        item.material.color.setHex(this.theme.textWrong);
        item.material.emissive.setHex(this.theme.textWrong);
        item.material.emissiveIntensity = 0.6;
        if (animate) item.shake = 1;
      } else {
        item.material.color.setHex(this.theme.spacePipPending);
        item.material.emissiveIntensity = 0;
      }
      return;
    }

    if (state === 'correct') {
      item.material.color.setHex(this.theme.textCorrect);
      item.material.emissive.setHex(this.theme.textCorrect);
      item.material.emissiveIntensity = this.theme.name === 'darkroom' ? 0.24 : 0.06;
      if (animate) {
        item.animY = 0.38;
        item.pop = 0.16;
      }
    } else if (state === 'current') {
      item.material.color.setHex(this.theme.textCurrent);
      item.material.emissive.setHex(this.theme.textEmissiveCurrent);
      item.material.emissiveIntensity = this.theme.name === 'darkroom' ? 0.42 : 0.16;
    } else if (state === 'wrong') {
      item.material.color.setHex(this.theme.textWrong);
      item.material.emissive.setHex(this.theme.textWrong);
      item.material.emissiveIntensity = 0.45;
      if (animate) {
        item.shake = 1;
      }
    } else {
      item.material.color.setHex(this.theme.textPending);
      item.material.emissiveIntensity = 0;
    }
  }

  updateCursorTarget() {
    const active = this.chars[this.activeIndex];
    if (!active) {
      this.cursorMesh.visible = false;
      return;
    }
    this.cursorMesh.visible = true;
    const yOffset = active.isSpace
      ? -0.22
      : Math.min(-0.26, (active.minY || 0) - 0.16);
    this.cursorTargetPos.set(active.basePos.x, active.basePos.y + yOffset, 0.16);
    this.cursorTargetWidth = Math.max(0.45, active.width * (active.isSpace ? 0.9 : 0.96));
  }

  snapCursor() {
    this.updateCursorTarget();
    this.cursorMesh.position.copy(this.cursorTargetPos);
    this.cursorMesh.scale.x = this.cursorTargetWidth;
  }

  update(dt, elapsed) {
    // Snappy pop-in transition for fresh word batch
    if (this.introProgress < 1) {
      this.introProgress = Math.min(1, this.introProgress + dt * 8.8);
    }
    const ease = 1 - Math.pow(1 - this.introProgress, 3);
    const floatY = Math.sin(elapsed * 1.65) * 0.06;
    this.group.position.y = 1.68 + floatY - (1 - ease) * 0.32;
    this.group.rotation.x = 0.04 + (1 - ease) * 0.14;

    // Snappy cursor slide & pulse
    const cursorLerp = Math.min(1, dt * 36);
    this.cursorMesh.position.lerp(this.cursorTargetPos, cursorLerp);
    this.cursorMesh.scale.x = THREE.MathUtils.lerp(this.cursorMesh.scale.x, this.cursorTargetWidth, cursorLerp);
    this.cursorMat.emissiveIntensity = 0.5 + Math.sin(elapsed * 7.2) * 0.24;

    // Per-character tactile physics
    this.chars.forEach((item) => {
      item.animY = THREE.MathUtils.lerp(item.animY, 0, Math.min(1, dt * 21));
      item.pop = THREE.MathUtils.lerp(item.pop, 0, Math.min(1, dt * 24));
      if (item.shake > 0) {
        item.shake = Math.max(0, item.shake - dt * 6.5);
      }

      const shakeX = Math.sin(item.shake * Math.PI * 6) * item.shake * 0.22;
      const currentLift = item.state === 'current' ? 0.18 + Math.sin(elapsed * 5.6) * 0.03 : 0;
      const doneRecess = item.state === 'correct' ? -0.14 : 0;
      const targetZ = item.state === 'current' ? 0.36 : doneRecess;

      item.mesh.position.x = item.basePos.x + shakeX;
      item.mesh.position.y = item.basePos.y + item.animY + currentLift;
      item.mesh.position.z = THREE.MathUtils.lerp(item.mesh.position.z, targetZ, Math.min(1, dt * 26));

      const scaleTarget = (item.state === 'current' ? 1.07 : 1.0) + item.pop;
      const s = THREE.MathUtils.lerp(item.mesh.scale.x, scaleTarget, Math.min(1, dt * 26));
      item.mesh.scale.setScalar(s);
    });
  }

  applyTheme(theme) {
    this.theme = theme;
    this.cursorMat.color.setHex(theme.cursorColor);
    this.cursorMat.emissive.setHex(theme.cursorColor);
    this.chars.forEach((item) => this.applyState(item, item.state, false));
  }

  dispose() {
    this.chars.forEach((item) => item.material.dispose());
    this.geoCache.forEach((entry) => entry.geometry.dispose());
    this.spacePipGeo.dispose();
    this.cursorMesh.geometry.dispose();
    this.cursorMat.dispose();
  }
}
