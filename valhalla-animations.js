import * as THREE from 'https://esm.sh/three@0.160.0';

/**
 * Optional explicit node-name overrides if valhalla-bot.glb uses custom names
 * that do not match standard skeletal/group naming patterns.
 * Run `window.__VALHALLA_RIG__.dumpTree()` in the browser console to inspect names.
 */
export const RIG_OVERRIDES = {
  head: null,
  neck: null,
  torso: null,
  legs: null,
  spear: null,
  beard: null,
  eyes: null,
  brows: null,
  faceMeshes: null,
  leftArm: { shoulder: null, upperArm: null, forearm: null, wristJoint: null, hand: null, shoulderRaven: null, fingers: null },
  rightArm: { shoulder: null, upperArm: null, forearm: null, wristJoint: null, hand: null, shoulderRaven: null, fingers: null },
  debugLog: false,
};

// Shared scratch math objects to prevent GC stalls during animation loops
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
const _v5 = new THREE.Vector3();
const _v6 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _q4 = new THREE.Quaternion();
const _q5 = new THREE.Quaternion();
const _q6 = new THREE.Quaternion();
const _e1 = new THREE.Euler();
const _m1 = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t, s = 1.35) {
  const x = clamp(t, 0, 1) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
}

function getRelativeMatrix(child, ancestor) {
  const result = new THREE.Matrix4();
  ancestor.updateMatrixWorld(true);
  child.updateMatrixWorld(true);
  result.copy(ancestor.matrixWorld).invert().multiply(child.matrixWorld);
  return result;
}

function deduplicateRoots(nodes) {
  const set = new Set(nodes);
  return nodes.filter((node) => {
    let p = node.parent;
    while (p) {
      if (set.has(p)) return false;
      p = p.parent;
    }
    return true;
  });
}

function measureObjectBoxInSpace(rootNode, targetSpaceNode, excludeSet = null) {
  const box = new THREE.Box3();
  const invTarget = new THREE.Matrix4();
  targetSpaceNode.updateMatrixWorld(true);
  invTarget.copy(targetSpaceNode.matrixWorld).invert();

  const relMat = new THREE.Matrix4();
  const tmpBox = new THREE.Box3();
  let found = false;

  rootNode.traverse((obj) => {
    if (excludeSet && excludeSet.has(obj)) return;
    if (!obj.isMesh || !obj.geometry) return;
    let p = obj.parent;
    while (p) {
      if (excludeSet && excludeSet.has(p)) return;
      p = p.parent;
    }
    if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
    if (!obj.geometry.boundingBox || obj.geometry.boundingBox.isEmpty()) return;

    obj.updateMatrixWorld(true);
    relMat.copy(invTarget).multiply(obj.matrixWorld);
    tmpBox.copy(obj.geometry.boundingBox).applyMatrix4(relMat);
    box.union(tmpBox);
    found = true;
  });

  return found ? box : null;
}

/**
 * Computes the bounding box of `node` expressed in `parentNode`'s local coordinate space.
 * Handles both child-of-parent and sibling/world-aligned nodes cleanly.
 */
function computeLocalBoxInParent(node, parentNode) {
  node.updateMatrixWorld(true);
  if (parentNode) parentNode.updateMatrixWorld(true);

  const box = new THREE.Box3();
  const toParent = new THREE.Matrix4();
  if (parentNode) {
    toParent.copy(parentNode.matrixWorld).invert();
  }
  const rel = new THREE.Matrix4();
  const tmpBox = new THREE.Box3();

  node.traverse((obj) => {
    if (!obj.isMesh || !obj.geometry) return;
    if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
    if (!obj.geometry.boundingBox || obj.geometry.boundingBox.isEmpty()) return;
    obj.updateMatrixWorld(true);
    if (parentNode) {
      rel.copy(toParent).multiply(obj.matrixWorld);
    } else {
      rel.copy(obj.matrixWorld);
    }
    tmpBox.copy(obj.geometry.boundingBox).applyMatrix4(rel);
    box.union(tmpBox);
  });

  return box;
}

/**
 * Fits a 3D model cleanly inside its viewport frame and centers its bounding box.
 * Also applies a fallback scale when bounding data is unavailable, and supports
 * fitting either the model inside its parent container (`modelGroup`) or framing
 * a `PerspectiveCamera` / `OrbitControls`.
 */
export function fitModelToFrame(model, camera = null, options = {}) {
  if (!model) return null;
  const {
    targetSize = 1.65,
    fillRatio = 0.78,
    minScale = 0.02,
    maxScale = 50.0,
    fallbackScale = 0.72,
    centerYOffset = 0,
    controls = null,
    container = null,
  } = options;

  const parent = container || model.parent || null;
  model.updateMatrixWorld(true);
  if (parent) parent.updateMatrixWorld(true);

  let box = computeLocalBoxInParent(model, parent);
  if (box.isEmpty()) {
    box = new THREE.Box3().setFromObject(model);
  }

  if (box.isEmpty()) {
    model.scale.setScalar(fallbackScale);
    model.updateMatrixWorld(true);
    return null;
  }

  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const desiredDim = targetSize * fillRatio;
  const scaleFactor = maxDim > 1e-6 ? clamp(desiredDim / maxDim, minScale, maxScale) : fallbackScale;

  model.scale.multiplyScalar(scaleFactor);
  model.updateMatrixWorld(true);

  let fittedBox = computeLocalBoxInParent(model, parent);
  if (fittedBox.isEmpty()) fittedBox = new THREE.Box3().setFromObject(model);

  const center = fittedBox.getCenter(new THREE.Vector3());
  model.position.x -= center.x;
  model.position.y -= center.y - centerYOffset;
  model.position.z -= center.z;
  model.updateMatrixWorld(true);

  let finalBox = computeLocalBoxInParent(model, parent);
  if (finalBox.isEmpty()) finalBox = new THREE.Box3().setFromObject(model);
  const finalSize = finalBox.getSize(new THREE.Vector3());
  const finalCenter = finalBox.getCenter(new THREE.Vector3());

  if (camera && camera.isPerspectiveCamera) {
    const worldBox = new THREE.Box3().setFromObject(model);
    if (!worldBox.isEmpty()) {
      const worldCenter = worldBox.getCenter(new THREE.Vector3());
      const worldSize = worldBox.getSize(new THREE.Vector3());
      const fovRad = THREE.MathUtils.degToRad(camera.fov || 45);
      const tanHalfFov = Math.tan(fovRad / 2);
      const aspect = Math.max(camera.aspect || 1, 0.35);

      const halfH = worldSize.y * 0.5;
      const halfW = worldSize.x * 0.5;
      const halfD = worldSize.z * 0.5;

      const distV = halfH / (tanHalfFov * fillRatio) + halfD;
      const distH = halfW / (tanHalfFov * aspect * fillRatio) + halfD;
      const distance = Math.max(distV, distH, 0.25);

      const viewDir = new THREE.Vector3();
      camera.getWorldDirection(viewDir);
      if (viewDir.lengthSq() < 1e-6) viewDir.set(0, 0, 1);
      else viewDir.negate().normalize();

      camera.position.copy(worldCenter).addScaledVector(viewDir, distance);
      camera.near = Math.max(0.01, distance / 100);
      camera.far = Math.max(100, distance * 25);
      camera.updateProjectionMatrix();

      if (controls && controls.target) {
        controls.target.copy(worldCenter);
        controls.update();
      } else {
        camera.lookAt(worldCenter);
      }
    }
  }

  return { box: finalBox, size: finalSize, center: finalCenter, scaleFactor };
}

/**
 * Inspects the loaded GLB scene graph, groups, bones, morph targets, and meshes.
 */
export function inspectValhallaRig(model, gltf = null, explicitRefs = {}) {
  model.updateMatrixWorld(true);

  const allNodes = [];
  const bones = [];
  const meshes = [];
  const morphBindings = {
    eyeWide: [],
    browUp: [],
    surprise: [],
    mouthOpen: [],
  };

  model.traverse((obj) => {
    allNodes.push(obj);
    if (obj.isBone) bones.push(obj);
    if (obj.isMesh) {
      meshes.push(obj);
      if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
        for (const [key, idx] of Object.entries(obj.morphTargetDictionary)) {
          if (/eye.*wide|wide.*eye|eyes?open/i.test(key)) morphBindings.eyeWide.push({ mesh: obj, index: idx, key });
          if (/brow.*up|inner.*up|outer.*up|eyebrow.*raise/i.test(key)) morphBindings.browUp.push({ mesh: obj, index: idx, key });
          if (/surprise|shock|amaze/i.test(key)) morphBindings.surprise.push({ mesh: obj, index: idx, key });
          if (/jaw.*open|mouth.*open/i.test(key)) morphBindings.mouthOpen.push({ mesh: obj, index: idx, key });
        }
      }
    }
  });

  const findByOverride = (nameOrList) => {
    if (!nameOrList) return null;
    if (Array.isArray(nameOrList)) {
      return nameOrList.map((n) => model.getObjectByName(n)).filter(Boolean);
    }
    return model.getObjectByName(nameOrList) || null;
  };

  const findBest = (patterns, filter = () => true) => {
    const candidates = [...bones, ...allNodes];
    for (const pattern of patterns) {
      const matches = candidates.filter((node) => node !== model && node.name && pattern.test(node.name) && filter(node));
      if (matches.length) {
        matches.sort((a, b) => {
          const score = (n) => (n.isBone ? 0 : !n.isMesh ? 1 : 2);
          return score(a) - score(b);
        });
        return matches[0];
      }
    }
    return null;
  };

  const head =
    findByOverride(RIG_OVERRIDES.head) ||
    explicitRefs.headGroup ||
    findBest([/^headgroup$/i, /^mixamorig.*head$/i, /^head$/i, /\bhead\b/i]);

  const neck =
    findByOverride(RIG_OVERRIDES.neck) ||
    explicitRefs.neckGroup ||
    findBest([/^neckgroup$/i, /^mixamorig.*neck$/i, /^neck$/i, /\bneck\b/i], (n) => n !== head);

  const torso =
    findByOverride(RIG_OVERRIDES.torso) ||
    findBest(
      [
        /^torsogroup$/i,
        /^torso$/i,
        /upper.?chest/i,
        /spine.?0?2/i,
        /spine.?0?1/i,
        /^spine$/i,
        /upper.?body/i,
        /^bodygroup$/i,
        /^body$/i,
        /chest/i,
      ],
      (n) => n !== head && n !== neck && !/armor|plate|pauldron|shield/i.test(n.name)
    );

  const legs =
    findByOverride(RIG_OVERRIDES.legs) ||
    findBest([/^legsgroup$/i, /^legs$/i, /pelvis/i, /^hips$/i]);

  function resolveArmSide(side) {
    const ov = RIG_OVERRIDES[`${side}Arm`] || {};
    const sideRegex =
      side === 'left'
        ? /(?:^|[_\s.-]|mixamorig)(?:left|l)(?:[_\s.-]|(?=[A-Z]))|(?:\.l$|_l$)|^left/i
        : /(?:^|[_\s.-]|mixamorig)(?:right|r)(?:[_\s.-]|(?=[A-Z]))|(?:\.r$|_r$)|^right/i;

    const excludeArmor = (n) =>
      !/armor|pauldron|shield|raven|feather|collar|fur|spear|gungnir|cuff|rivet/i.test(n.name) && n !== torso;

    const shoulder =
      findByOverride(ov.shoulder) ||
      findBest([/clavicle/i, /collar.?bone/i, /shoulder(?!.*raven)/i], (n) => sideRegex.test(n.name) && excludeArmor(n));

    const upperArm =
      findByOverride(ov.upperArm) ||
      findBest(
        [
          /^(?:left|right)armgroup$/i,
          /upper.?arm(?!or)/i,
          /arm(?!or)[_\s.-]?(?:upper|top|group)/i,
          /mixamorig.*arm$/i,
          /bicep/i,
          /\barm(?!or)\b/i,
        ],
        (n) => sideRegex.test(n.name) && excludeArmor(n) && n !== shoulder
      );

    const forearm =
      findByOverride(ov.forearm) ||
      findBest(
        [/fore.?arm(?!or)/i, /lower.?arm(?!or)/i, /elbow/i],
        (n) => sideRegex.test(n.name) && excludeArmor(n) && n !== upperArm
      );

    const wristJoint =
      findByOverride(ov.wristJoint) ||
      findBest([/wrist.?joint/i], (n) => sideRegex.test(n.name));

    const hand =
      findByOverride(ov.hand) ||
      findBest(
        [/^(?:left|right)hand$/i, /hand(?!le)/i, /wrist(?!.*cuff|.*joint)/i, /palm/i],
        (n) => sideRegex.test(n.name) && excludeArmor(n) && n !== forearm && n !== wristJoint
      );

    const shoulderRaven =
      findByOverride(ov.shoulderRaven) ||
      findBest([/shoulderraven/i, /raven/i], (n) => sideRegex.test(n.name) && !/red.?eye|head|saddle|cradle/i.test(n.name));

    let fingers = findByOverride(ov.fingers) || [];
    if (!fingers.length && hand) {
      const namedFingers = [];
      hand.traverse((child) => {
        if (child !== hand && /finger|thumb|index|middle|ring|pinky|digit|knuckle/i.test(child.name)) {
          namedFingers.push(child);
        }
      });
      if (namedFingers.length) {
        fingers = deduplicateRoots(namedFingers);
      } else {
        fingers = hand.children.filter((c) => !c.isMesh && c.children.length > 0);
      }
    }

    const fingerMeta = [];
    const palmInwardWorld = new THREE.Vector3(side === 'left' ? -1 : 1, 0, 0);
    const tmpBox = new THREE.Box3();
    const tmpCtr = new THREE.Vector3();
    const tmpPivot = new THREE.Vector3();

    if (hand && fingers.length) {
      for (const fRoot of fingers) {
        fRoot.updateMatrixWorld(true);
        fRoot.getWorldPosition(tmpPivot);
        tmpBox.setFromObject(fRoot);
        if (tmpBox.isEmpty()) continue;
        tmpBox.getCenter(tmpCtr);
        const dirWorld = tmpCtr.clone().sub(tmpPivot);
        if (dirWorld.lengthSq() < 1e-6) dirWorld.set(0, -1, 0);
        dirWorld.normalize();

        const curlAxisWorld = new THREE.Vector3().crossVectors(dirWorld, palmInwardWorld);
        if (curlAxisWorld.lengthSq() < 1e-6) curlAxisWorld.set(0, 0, side === 'left' ? -1 : 1);
        curlAxisWorld.normalize();

        const fQuatInv = fRoot.getWorldQuaternion(new THREE.Quaternion()).invert();
        const curlAxisLocal = curlAxisWorld.clone().applyQuaternion(fQuatInv).normalize();

        const distal = fRoot.children.find((c) => !c.isMesh && c.children.length > 0) || null;
        let distalAxisLocal = null;
        if (distal) {
          distal.updateMatrixWorld(true);
          const dQuatInv = distal.getWorldQuaternion(new THREE.Quaternion()).invert();
          distalAxisLocal = curlAxisWorld.clone().applyQuaternion(dQuatInv).normalize();
        }

        fingerMeta.push({ node: fRoot, curlAxisLocal, distal, distalAxisLocal });
      }
    }

    const rest = {};
    if (upperArm) {
      const pS = upperArm.getWorldPosition(new THREE.Vector3());
      const pE = forearm ? forearm.getWorldPosition(new THREE.Vector3()) : hand ? hand.getWorldPosition(new THREE.Vector3()) : null;
      const pH = hand ? hand.getWorldPosition(new THREE.Vector3()) : null;

      if (forearm && pE) {
        rest.upperLength = pS.distanceTo(pE);
        rest.upperLocalDir = upperArm.worldToLocal(pE.clone()).normalize();
        if (pH) {
          rest.forearmLength = pE.distanceTo(pH);
          rest.forearmLocalDir = forearm.worldToLocal(pH.clone()).normalize();
        }
      } else if (pH) {
        rest.upperLength = pS.distanceTo(pH);
        rest.upperLocalDir = upperArm.worldToLocal(pH.clone()).normalize();
      } else {
        rest.upperLength = 0.42;
        rest.upperLocalDir = new THREE.Vector3(0, -1, 0);
      }

      if (hand) {
        rest.handOffsetModel = model.worldToLocal(pH.clone()).sub(model.worldToLocal(pS.clone()));

        hand.updateMatrixWorld(true);
        const hPos = hand.getWorldPosition(new THREE.Vector3());
        const hQuatInv = hand.getWorldQuaternion(new THREE.Quaternion()).invert();

        let avgFingerWorld = new THREE.Vector3();
        if (fingers.length) {
          fingers.forEach((f) => avgFingerWorld.add(f.getWorldPosition(new THREE.Vector3())));
          avgFingerWorld.divideScalar(fingers.length);
        } else {
          avgFingerWorld.copy(hPos).add(new THREE.Vector3(0, -0.08, 0));
        }
        const handDirWorld = avgFingerWorld.clone().sub(hPos);
        const handDirLen = handDirWorld.length();
        if (handDirLen > 1e-4) handDirWorld.normalize();
        else handDirWorld.set(0, -1, 0);

        const palmOutWorld = palmInwardWorld.clone();
        palmOutWorld.addScaledVector(handDirWorld, -palmOutWorld.dot(handDirWorld)).normalize();
        const sideAxisWorld = new THREE.Vector3().crossVectors(palmOutWorld, handDirWorld).normalize();

        rest.handAxisLocal = handDirWorld.clone().applyQuaternion(hQuatInv).normalize();
        rest.palmNormalLocal = palmOutWorld.clone().applyQuaternion(hQuatInv).normalize();
        rest.handBasisLocal = new THREE.Matrix4().makeBasis(
          sideAxisWorld.clone().applyQuaternion(hQuatInv).normalize(),
          rest.palmNormalLocal,
          rest.handAxisLocal
        );
        rest.handBasisLocalQuat = new THREE.Quaternion().setFromRotationMatrix(rest.handBasisLocal);

        const palmDist = clamp(handDirLen * 0.72, 0.035, 0.065);
        rest.palmOffsetLocal = rest.handAxisLocal
          .clone()
          .multiplyScalar(palmDist)
          .addScaledVector(rest.palmNormalLocal, 0.038);
      }
    }

    return { side, shoulder, upperArm, forearm, wristJoint, hand, shoulderRaven, fingers, fingerMeta, rest };
  }

  const leftArm = resolveArmSide('left');
  const rightArm = resolveArmSide('right');

  let spear =
    findByOverride(RIG_OVERRIDES.spear) ||
    findBest([/^speargroup$/i, /gungnir/i, /spear/i, /lance/i, /halberd/i, /javelin/i, /pike/i, /polearm/i, /staff/i, /weapon/i]);

  if (!spear) {
    const totalBox = new THREE.Box3().setFromObject(model);
    const totalHeight = totalBox.getSize(new THREE.Vector3()).y || 1.94;
    let bestScore = 0;
    for (const m of meshes) {
      if (m.isSkinnedMesh) continue;
      if (head && (m === head || head.children.includes(m))) continue;
      if (!m.geometry) continue;
      const b = new THREE.Box3().setFromObject(m);
      const sz = b.getSize(new THREE.Vector3());
      const dims = [sz.x, sz.y, sz.z].sort((a, bVal) => bVal - a);
      const longest = dims[0];
      const thickness = Math.max(dims[1], 1e-4);
      const aspect = longest / thickness;
      if (longest >= totalHeight * 0.52 && aspect >= 5.5 && aspect > bestScore) {
        bestScore = aspect;
        spear = m;
      }
    }
  }

  let spearMeta = null;
  if (spear) {
    model.updateMatrixWorld(true);
    const spearLocalBox = new THREE.Box3();
    spear.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
      if (!child.geometry.boundingBox) return;
      const rel = getRelativeMatrix(child, spear);
      spearLocalBox.union(child.geometry.boundingBox.clone().applyMatrix4(rel));
    });

    if (!spearLocalBox.isEmpty()) {
      const sz = spearLocalBox.getSize(new THREE.Vector3());
      const center = spearLocalBox.getCenter(new THREE.Vector3());
      let localAxis = new THREE.Vector3(0, 1, 0);
      if (sz.x >= sz.y && sz.x >= sz.z) localAxis.set(1, 0, 0);
      else if (sz.z >= sz.x && sz.z >= sz.y) localAxis.set(0, 0, 1);

      const worldAxis = localAxis.clone().transformDirection(spear.matrixWorld);
      if (worldAxis.y < 0) localAxis.negate();

      const worldGrip = center.clone().applyMatrix4(spear.matrixWorld);
      const modelGrip = model.worldToLocal(worldGrip.clone());

      spearMeta = {
        node: spear,
        isBone: Boolean(spear.isBone),
        restParent: spear.parent,
        restPosition: spear.position.clone(),
        restQuaternion: spear.quaternion.clone(),
        restScale: spear.scale.clone(),
        localShaftAxis: localAxis,
        localGripCenter: center,
        length: Math.max(sz.x, sz.y, sz.z),
        restSide: modelGrip.x < 0 ? 'right' : 'left',
      };
    }
  }

  const beard =
    findByOverride(RIG_OVERRIDES.beard) ||
    findBest([/^beardgroup$/i, /^beard$/i, /beard/i, /mustache/i]);

  const headSearchRoot = head || model;
  let faceMeshes = findByOverride(RIG_OVERRIDES.faceMeshes) || [];
  let useFullFaceMesh = false;
  if (!faceMeshes.length) {
    const headMeshes = [];
    headSearchRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      if (/horn|wing|raven|spear|gungnir|fur|collar|hair|crown|shield|rivet|occiput|lame|trim|temple|emblem|bezel|crest|saddle|cradle/i.test(obj.name)) {
        return;
      }
      headMeshes.push(obj);
    });

    const ledDisplays = headMeshes.filter((m) => /led.?face.?display|face.?display|visor|screen/i.test(m.name));
    const maskMeshes = headMeshes.filter((m) => /face.?mask|face|head.?skin|skin/i.test(m.name));
    if (ledDisplays.length) {
      faceMeshes = ledDisplays;
      useFullFaceMesh = true;
    } else if (maskMeshes.length) {
      faceMeshes = maskMeshes;
      useFullFaceMesh = true;
    } else {
      faceMeshes = headMeshes.length ? headMeshes : meshes.slice(0, 1);
      useFullFaceMesh = false;
    }
  } else {
    useFullFaceMesh = true;
  }

  const faceSet = new Set(faceMeshes);

  let eyes = findByOverride(RIG_OVERRIDES.eyes) || [];
  if (!eyes.length) {
    const rawEyes = [];
    headSearchRoot.traverse((obj) => {
      if (obj === headSearchRoot || faceSet.has(obj)) return;
      if (/raven|brow|visor|screen|display|face/i.test(obj.name)) return;
      if (/(?:eye(?!brow|lash|lid)|pupil|iris)/i.test(obj.name)) {
        rawEyes.push(obj);
      }
    });
    eyes = deduplicateRoots(rawEyes);
  }

  let brows = findByOverride(RIG_OVERRIDES.brows) || [];
  if (!brows.length) {
    const rawBrows = [];
    headSearchRoot.traverse((obj) => {
      if (obj === headSearchRoot) return;
      if (/plate|wing|armor|helmet|trim/i.test(obj.name)) return;
      if (/brow|eyebrow/i.test(obj.name)) rawBrows.push(obj);
    });
    brows = deduplicateRoots(rawBrows);
  }

  const headRef = head || model;
  const excludeSpearSet = spear ? new Set([spear]) : null;
  const bodyModelBox = measureObjectBoxInSpace(model, model, excludeSpearSet) || new THREE.Box3().setFromObject(model);

  const faceBounds = { center: new THREE.Vector3(0, 0.08, 0.16), halfSize: new THREE.Vector3(0.18, 0.21, 0.16) };
  if (faceMeshes.length) {
    const headInv = new THREE.Matrix4();
    headRef.updateMatrixWorld(true);
    headInv.copy(headRef.matrixWorld).invert();
    const fBox = new THREE.Box3();
    for (const fm of faceMeshes) {
      if (!fm.geometry) continue;
      if (!fm.geometry.boundingBox) fm.geometry.computeBoundingBox();
      if (!fm.geometry.boundingBox) continue;
      fm.updateMatrixWorld(true);
      const m = headInv.clone().multiply(fm.matrixWorld);
      fBox.union(fm.geometry.boundingBox.clone().applyMatrix4(m));
    }
    if (!fBox.isEmpty()) {
      const sz = fBox.getSize(new THREE.Vector3());
      const ctr = fBox.getCenter(new THREE.Vector3());
      if (useFullFaceMesh) {
        faceBounds.center.copy(ctr);
        faceBounds.halfSize.copy(sz).multiplyScalar(0.5);
      } else {
        faceBounds.center.set(ctr.x, ctr.y + sz.y * 0.04, ctr.z + sz.z * 0.20);
        faceBounds.halfSize.set(sz.x * 0.34, sz.y * 0.32, sz.z * 0.32);
      }
    }
  }

  const restPoses = new Map();
  const trackNode = (node) => {
    if (!node || restPoses.has(node)) return;
    restPoses.set(node, {
      position: node.position.clone(),
      quaternion: node.quaternion.clone(),
      scale: node.scale.clone(),
    });
  };

  [head, neck, torso, legs, beard, ...eyes, ...brows].forEach(trackNode);
  [leftArm, rightArm].forEach((arm) => {
    if (!arm) return;
    [arm.shoulder, arm.upperArm, arm.forearm, arm.wristJoint, arm.hand, arm.shoulderRaven].forEach(trackNode);
    for (const fm of arm.fingerMeta) {
      trackNode(fm.node);
      if (fm.distal) trackNode(fm.distal);
    }
  });

  const eyeMaterials = [];
  eyes.forEach((eyeRoot) => {
    eyeRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      obj.material = obj.material.clone();
      eyeMaterials.push({
        material: obj.material,
        emissiveIntensity: obj.material.emissiveIntensity ?? 1,
        opacity: obj.material.opacity ?? 1,
        transparent: Boolean(obj.material.transparent),
      });
    });
  });

  const rig = {
    model,
    head,
    neck,
    torso,
    legs,
    leftArm,
    rightArm,
    spear: spearMeta,
    beard,
    eyes,
    eyeMaterials,
    brows,
    faceMeshes,
    useFullFaceMesh,
    faceBounds,
    bodyModelBox,
    morphBindings,
    animationsCount: gltf?.animations?.length || 0,
    bonesCount: bones.length,
    meshesCount: meshes.length,
    restPoses,
    capabilities: {
      hasArms: Boolean(leftArm.upperArm || rightArm.upperArm),
      hasBothArms: Boolean(leftArm.upperArm && rightArm.upperArm),
      hasSpear: Boolean(spearMeta),
      hasFaceDisplay: faceMeshes.length > 0,
      hasMorphs: Object.values(morphBindings).some((arr) => arr.length > 0),
      hasEyesOrBrows: eyes.length > 0 || brows.length > 0 || faceMeshes.length > 0,
    },
    dumpTree() {
      const lines = [];
      const walk = (n, depth = 0) => {
        const tag = n.isBone ? '[Bone]' : n.isSkinnedMesh ? '[Skinned]' : n.isMesh ? '[Mesh]' : '[Group]';
        const morphs = n.morphTargetDictionary ? ` morphs=[${Object.keys(n.morphTargetDictionary).join(',')}]` : '';
        lines.push(`${'  '.repeat(depth)}${tag} ${n.name || '(unnamed)'}${morphs}`);
        n.children.forEach((c) => walk(c, depth + 1));
      };
      walk(model);
      const output = lines.join('\n');
      console.log(output);
      return output;
    },
    summary() {
      return {
        head: head?.name || null,
        neck: neck?.name || null,
        torso: torso?.name || null,
        legs: legs?.name || null,
        leftArm: {
          shoulder: leftArm.shoulder?.name || null,
          upperArm: leftArm.upperArm?.name || null,
          forearm: leftArm.forearm?.name || null,
          wristJoint: leftArm.wristJoint?.name || null,
          hand: leftArm.hand?.name || null,
          shoulderRaven: leftArm.shoulderRaven?.name || null,
          fingersCount: leftArm.fingerMeta.length,
        },
        rightArm: {
          shoulder: rightArm.shoulder?.name || null,
          upperArm: rightArm.upperArm?.name || null,
          forearm: rightArm.forearm?.name || null,
          wristJoint: rightArm.wristJoint?.name || null,
          hand: rightArm.hand?.name || null,
          shoulderRaven: rightArm.shoulderRaven?.name || null,
          fingersCount: rightArm.fingerMeta.length,
        },
        spear: spearMeta ? { name: spearMeta.node.name, side: spearMeta.restSide, isBone: spearMeta.isBone, length: +spearMeta.length.toFixed(3) } : null,
        beard: beard?.name || null,
        eyes: eyes.map((e) => e.name),
        brows: brows.map((b) => b.name),
        faceMeshes: faceMeshes.map((m) => m.name),
        useFullFaceMesh,
        bonesCount: bones.length,
        meshesCount: meshes.length,
        gltfAnimations: gltf?.animations?.map((a) => a.name) || [],
        capabilities: this.capabilities,
      };
    },
  };

  if (RIG_OVERRIDES.debugLog) {
    console.info('[ValhallaRig]', rig.summary());
  }

  return rig;
}

/**
 * Curls (positive angle) or opens (negative angle) an arm's fingers smoothly using measured local hinge axes.
 */
function applyFingerCurl(arm, restPoses, curlAngle, blend, perFingerOffsets = null) {
  if (!arm || !arm.fingerMeta.length) return;
  arm.fingerMeta.forEach((fm, idx) => {
    const rf = restPoses.get(fm.node);
    if (!rf) return;
    const angle = curlAngle + (perFingerOffsets ? perFingerOffsets[idx] || 0 : 0);
    _q1.setFromAxisAngle(fm.curlAxisLocal, angle);
    _q2.copy(rf.quaternion).multiply(_q1);
    fm.node.quaternion.copy(rf.quaternion).slerp(_q2, blend);

    if (fm.distal && fm.distalAxisLocal) {
      const rd = restPoses.get(fm.distal);
      if (rd) {
        _q3.setFromAxisAngle(fm.distalAxisLocal, angle * 0.78);
        _q4.copy(rd.quaternion).multiply(_q3);
        fm.distal.quaternion.copy(rd.quaternion).slerp(_q4, blend);
      }
    }
  });
}

/**
 * Orients a hand node in world space so its fingers point along targetFingersWorld
 * and its palm faces along targetPalmWorld.
 */
function orientHandToWorld(arm, restPoses, targetFingersWorld, targetPalmWorld, blend) {
  if (!arm?.hand || !arm.rest?.handBasisLocalQuat) return;
  const hand = arm.hand;
  const rh = restPoses.get(hand);
  if (!rh || !hand.parent) return;

  hand.parent.updateMatrixWorld(true);
  const fDir = _v4.copy(targetFingersWorld).normalize();
  const pDir = _v5.copy(targetPalmWorld).addScaledVector(fDir, -targetPalmWorld.dot(fDir));
  if (pDir.lengthSq() < 1e-6) pDir.set(0, 1, 0);
  pDir.normalize();
  const sDir = _v6.crossVectors(pDir, fDir).normalize();

  _m2.makeBasis(sDir, pDir, fDir);
  const targetBasisWorldQuat = _q1.setFromRotationMatrix(_m2);
  const desiredHandWorldQuat = _q2.copy(targetBasisWorldQuat).multiply(_q3.copy(arm.rest.handBasisLocalQuat).invert());
  const parentWorldQuatInv = hand.parent.getWorldQuaternion(_q4).invert();
  const desiredLocalQuat = parentWorldQuatInv.multiply(desiredHandWorldQuat);

  hand.quaternion.copy(rh.quaternion).slerp(desiredLocalQuat, blend);
  hand.updateMatrixWorld(true);
}

/**
 * Aims an arm cleanly toward a world-space hand target.
 * Supports both 2-bone (upperArm + forearm) and 1-piece shoulder-pivoted arm groups,
 * stabilizes any shoulder-mounted raven, and curls/opens fingers.
 */
function solveArmIK(arm, targetWorldPos, poleWorldDir, restPoses, blend, fingerCurl = 0) {
  if (!arm || !arm.upperArm || blend <= 0.001) return;

  const upper = arm.upperArm;
  const fore = arm.forearm;
  const restUpper = restPoses.get(upper);
  if (!restUpper) return;

  if (arm.shoulder) {
    const restSh = restPoses.get(arm.shoulder);
    if (restSh) {
      const lift = (arm.side === 'left' ? -1 : 1) * 0.08 * blend;
      _e1.set(0, 0, lift);
      _q1.setFromEuler(_e1).multiply(restSh.quaternion);
      arm.shoulder.quaternion.copy(restSh.quaternion).slerp(_q1, blend);
      arm.shoulder.updateMatrixWorld(true);
    }
  }

  upper.parent.updateMatrixWorld(true);
  const pShoulder = upper.getWorldPosition(_v1);
  const L1 = arm.rest.upperLength || 0.42;
  const L2 = arm.rest.forearmLength || 0.24;

  const parentWorldQuatS = upper.parent.getWorldQuaternion(_q1);
  const restWorldQuatS = _q2.copy(parentWorldQuatS).multiply(restUpper.quaternion);

  if (fore) {
    const toTarget = _v2.copy(targetWorldPos).sub(pShoulder);
    const maxReach = (L1 + L2) * 0.992;
    const minReach = Math.abs(L1 - L2) + 0.015;
    const d = clamp(toTarget.length(), minReach, maxReach);
    if (toTarget.lengthSq() < 1e-8) toTarget.set(0, -1, 0.2);
    const dirT = toTarget.normalize();

    const cosAlpha = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

    const poleOrtho = _v3.copy(poleWorldDir).addScaledVector(dirT, -poleWorldDir.dot(dirT));
    if (poleOrtho.lengthSq() < 1e-6) poleOrtho.set(0, -1, 0);
    poleOrtho.normalize();

    const pElbowTarget = _v4
      .copy(pShoulder)
      .addScaledVector(dirT, L1 * cosAlpha)
      .addScaledVector(poleOrtho, L1 * sinAlpha);

    const dirSE_desired = _v5.copy(pElbowTarget).sub(pShoulder).normalize();
    const dirEH_desired = _v3.copy(targetWorldPos).sub(pElbowTarget).normalize();

    const dirSE_restWorld = arm.rest.upperLocalDir.clone().applyQuaternion(restWorldQuatS).normalize();
    const deltaS = _q3.setFromUnitVectors(dirSE_restWorld, dirSE_desired);
    const targetWorldQuatS = deltaS.multiply(restWorldQuatS);
    const targetLocalQuatS = parentWorldQuatS.clone().invert().multiply(targetWorldQuatS);

    upper.quaternion.copy(restUpper.quaternion).slerp(targetLocalQuatS, blend);
    upper.updateMatrixWorld(true);

    const restFore = restPoses.get(fore);
    if (restFore && arm.rest.forearmLocalDir) {
      const parentWorldQuatE = fore.parent.getWorldQuaternion(_q1);
      const restWorldQuatE = _q2.copy(parentWorldQuatE).multiply(restFore.quaternion);
      const dirEH_restWorld = arm.rest.forearmLocalDir.clone().applyQuaternion(restWorldQuatE).normalize();

      const deltaE = _q3.setFromUnitVectors(dirEH_restWorld, dirEH_desired);
      const targetWorldQuatE = deltaE.multiply(restWorldQuatE);
      const targetLocalQuatE = parentWorldQuatE.clone().invert().multiply(targetWorldQuatE);

      fore.quaternion.copy(restFore.quaternion).slerp(targetLocalQuatE, blend);
      fore.updateMatrixWorld(true);
    }
  } else {
    const dirDesired = _v2.copy(targetWorldPos).sub(pShoulder);
    if (dirDesired.lengthSq() < 1e-8) dirDesired.set(0, -1, 0.3);
    dirDesired.normalize();

    const dirSE_restWorld = (arm.rest.upperLocalDir || new THREE.Vector3(0, -1, 0))
      .clone()
      .applyQuaternion(restWorldQuatS)
      .normalize();
    const deltaS = _q3.setFromUnitVectors(dirSE_restWorld, dirDesired);
    const targetWorldQuatS = deltaS.multiply(restWorldQuatS);
    const targetLocalQuatS = parentWorldQuatS.clone().invert().multiply(targetWorldQuatS);
    upper.quaternion.copy(restUpper.quaternion).slerp(targetLocalQuatS, blend);
    upper.updateMatrixWorld(true);
  }

  if (arm.shoulderRaven) {
    const restRaven = restPoses.get(arm.shoulderRaven);
    if (restRaven) {
      const armCurWorld = upper.getWorldQuaternion(_q4);
      const ravenRestWorld = _q5.copy(restWorldQuatS).multiply(restRaven.quaternion);
      const ravenFollowWorld = _q3.copy(armCurWorld).multiply(restRaven.quaternion);
      const desiredRavenWorld = ravenRestWorld.slerp(ravenFollowWorld, 0.22);
      const desiredRavenLocal = armCurWorld.clone().invert().multiply(desiredRavenWorld);
      arm.shoulderRaven.quaternion.copy(restRaven.quaternion).slerp(desiredRavenLocal, blend);
      arm.shoulderRaven.updateMatrixWorld(true);
    }
  }

  if (Math.abs(fingerCurl) > 0.001) {
    applyFingerCurl(arm, restPoses, fingerCurl * 0.92, blend);
  }
}

/**
 * Procedural Cyber-Viking LED Face & Terminal Renderer.
 * Drives Coding Terminal, Surprised, Deep Thinking, Viking Laugh, and Combat Ready expressions
 * cleanly on LedFaceDisplay (MeshBasicMaterial) as well as Standard/Physical materials.
 */
class HolographicFaceDisplay {
  constructor(rig) {
    this.rig = rig;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 512;
    this.canvas.height = 640;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.headInvMatrix = new THREE.Matrix4();
    this.uniforms = {
      uValhallaHeadInv: { value: this.headInvMatrix },
      uValhallaCodeMix: { value: 0.0 },
      uValhallaCodePulse: { value: 0.0 },
      uValhallaSurpriseMix: { value: 0.0 },
      uValhallaTime: { value: 0.0 },
      uValhallaCodeTex: { value: this.texture },
      uValhallaFaceCenter: { value: rig.faceBounds.center.clone() },
      uValhallaFaceHalfSize: { value: rig.faceBounds.halfSize.clone() },
      uValhallaUseFullMesh: { value: rig.useFullFaceMesh ? 1.0 : 0.0 },
    };

    this.patchedMaterials = [];
    this.patchFaceMaterials();

    this._codeScripts = [
      { prefix: '$ ', text: 'valhalla --neural-sync', color: 'orange' },
      { prefix: '0x7F ', text: 'ALLOC_MATRIX [OK]', color: 'cyan' },
      { prefix: 'fn ', text: 'decodeRunes(buf) {', color: 'orange' },
      { prefix: '  let ', text: 'k = 0xAE49 ^ ODIN;', color: 'amber' },
      { prefix: '  if ', text: 'sync > 0.99 { run(); }', color: 'orange' },
      { prefix: '>> ', text: '0x00C4  0x8E3B  0xFA12', color: 'cyan' },
      { prefix: 'exec ', text: 'bifrost --aes-gcm', color: 'orange' },
      { prefix: '0x4B ', text: 'WEIGHTS: [99.98%]', color: 'cyan' },
      { prefix: 'const ', text: 'visor = shaderPatch();', color: 'amber' },
      { prefix: '  ret ', text: 'Status::COMBAT_READY', color: 'orange' },
      { prefix: '} ', text: '// CHECK: 0x9C72A1FF', color: 'dim' },
      { prefix: '$ ', text: 'ping asgard // 0.3ms', color: 'cyan' },
    ];

    this.lines = [];
    this.cursorLineIdx = 0;
    this.charProgress = 0;
    this.renderAccum = 0;
    this.resetTerminal();
  }

  patchFaceMaterials() {
    const cloned = new Map();
    for (const mesh of this.rig.faceMeshes) {
      if (!mesh.material) continue;
      const srcMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const nextMats = srcMats.map((srcMat) => {
        if (cloned.has(srcMat)) return cloned.get(srcMat);
        const mat = srcMat.clone();
        cloned.set(srcMat, mat);

        const isStandard = Boolean(mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial);
        const isBasic = Boolean(mat.isMeshBasicMaterial);
        if (!isStandard && !isBasic) return mat;

        mat.customProgramCacheKey = () => `valhalla-face-display-v2-${mat.type}`;
        mat.onBeforeCompile = (shader) => {
          Object.assign(shader.uniforms, this.uniforms);

          shader.vertexShader = shader.vertexShader
            .replace(
              '#include <common>',
              `#include <common>
              uniform mat4 uValhallaHeadInv;
              varying vec3 vValhallaHeadPos;`
            )
            .replace(
              '#include <project_vertex>',
              `#include <project_vertex>
              {
                vec4 vhlWorldPos = modelMatrix * vec4( transformed, 1.0 );
                vValhallaHeadPos = ( uValhallaHeadInv * vhlWorldPos ).xyz;
              }`
            );

          let frag = shader.fragmentShader
            .replace(
              '#include <common>',
              `#include <common>
              uniform float uValhallaCodeMix;
              uniform float uValhallaCodePulse;
              uniform float uValhallaSurpriseMix;
              uniform float uValhallaTime;
              uniform sampler2D uValhallaCodeTex;
              uniform vec3 uValhallaFaceCenter;
              uniform vec3 uValhallaFaceHalfSize;
              uniform float uValhallaUseFullMesh;
              varying vec3 vValhallaHeadPos;

              float valhallaComputeFaceMask(out vec2 faceUV, out float rimFactor) {
                vec3 safeHalf = max(uValhallaFaceHalfSize, vec3(0.001));
                vec3 rel = (vValhallaHeadPos - uValhallaFaceCenter) / safeHalf;
                vec2 visorUV = vec2(rel.x / 0.72, (rel.y - 0.04) / 0.72) * 0.5 + 0.5;
                faceUV = clamp(visorUV, 0.0, 1.0);
                rimFactor = 0.0;
                if (uValhallaCodeMix <= 0.001 && uValhallaSurpriseMix <= 0.001) return 0.0;

                float shapeMask = 1.0;
                if (uValhallaUseFullMesh < 0.5) {
                  float ovalDist = length(vec2(rel.x * 1.06, (rel.y - 0.04) * 1.02));
                  float oval = 1.0 - smoothstep(0.72, 0.96, ovalDist);
                  float zCut = smoothstep(-0.22, 0.18, rel.z);
                  shapeMask = oval * zCut;
                  rimFactor = smoothstep(0.68, 0.85, ovalDist) * (1.0 - smoothstep(0.85, 0.97, ovalDist)) * zCut;
                } else {
                  float edgeDist = max(abs(rel.x), abs(rel.y));
                  rimFactor = smoothstep(0.76, 0.96, edgeDist);
                  shapeMask = smoothstep(-0.45, 0.08, rel.z);
                }

                return clamp(shapeMask, 0.0, 1.0);
              }`
            )
            .replace(
              '#include <color_fragment>',
              `#include <color_fragment>
              vec2 vhlFaceUV = vec2(0.0);
              float vhlRim = 0.0;
              float vhlFaceMask = valhallaComputeFaceMask(vhlFaceUV, vhlRim);
              float vhlActiveMix = max(smoothstep(0.0, 0.50, uValhallaCodeMix), smoothstep(0.0, 0.35, uValhallaSurpriseMix)) * vhlFaceMask;
              if (vhlActiveMix > 0.001) {
                vec4 vhlTex = texture2D(uValhallaCodeTex, vhlFaceUV);
                float vhlScan = 0.90 + 0.10 * sin(vhlFaceUV.y * 180.0 - uValhallaTime * 8.0);
                float vhlSweepY = fract(uValhallaTime * 0.42);
                float vhlBar = exp(-abs(vhlFaceUV.y - vhlSweepY) * 24.0) * 0.30 * smoothstep(0.1, 0.9, uValhallaCodeMix);
                vec3 vhlOrange = vec3(1.0, 0.45, 0.08);
                vec3 vhlCyan = vec3(0.24, 0.92, 1.0);
                vec3 vhlScreenRgb = mix(vec3(0.010, 0.014, 0.022), vhlTex.rgb * (1.38 + 0.45 * uValhallaCodePulse) * vhlScan, 1.0)
                  + mix(vhlOrange, vhlCyan, 0.30) * vhlBar
                  + mix(vhlOrange, vhlCyan, 0.40) * vhlRim * 0.22 * smoothstep(0.1, 0.9, uValhallaCodeMix);
                diffuseColor.rgb = mix(diffuseColor.rgb, vhlScreenRgb, vhlActiveMix);
                diffuseColor.a = mix(diffuseColor.a, 1.0, vhlActiveMix);
              }`
            );

          if (isStandard) {
            frag = frag
              .replace(
                '#include <roughnessmap_fragment>',
                `#include <roughnessmap_fragment>
                if (vhlActiveMix > 0.001) {
                  roughnessFactor = mix(roughnessFactor, 0.08, vhlActiveMix);
                }`
              )
              .replace(
                '#include <metalnessmap_fragment>',
                `#include <metalnessmap_fragment>
                if (vhlActiveMix > 0.001) {
                  metalnessFactor = mix(metalnessFactor, 0.22, vhlActiveMix);
                }`
              )
              .replace(
                '#include <emissivemap_fragment>',
                `#include <emissivemap_fragment>
                if (vhlActiveMix > 0.001) {
                  vec4 vhlEmTex = texture2D(uValhallaCodeTex, vhlFaceUV);
                  totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.0), vhlActiveMix * 0.95)
                    + vhlEmTex.rgb * (1.35 + 0.45 * uValhallaCodePulse) * vhlActiveMix;
                }`
              );
          }

          shader.fragmentShader = frag;
        };
        mat.needsUpdate = true;
        this.patchedMaterials.push(mat);
        return mat;
      });
      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    }
  }

  resetTerminal() {
    this.lines = [];
    for (let i = 0; i < 8; i++) {
      this.lines.push({ ...this._codeScripts[i % this._codeScripts.length], typed: 999, flash: 0 });
    }
    this.cursorLineIdx = this._codeScripts.length % this._codeScripts.length;
    this.lines.push({ ...this._codeScripts[this.cursorLineIdx], typed: 0, flash: 0 });
    this.charProgress = 0;
    this.renderAccum = 1;
  }

  update(dt, time, codeMix, pulse, exprMix = 0, exprMode = 'surprised', exprParams = null) {
    const headRef = this.rig.head || this.rig.model;
    headRef.updateMatrixWorld(true);
    this.headInvMatrix.copy(headRef.matrixWorld).invert();

    this.uniforms.uValhallaCodeMix.value = codeMix;
    this.uniforms.uValhallaCodePulse.value = pulse;
    this.uniforms.uValhallaSurpriseMix.value = exprMix;
    this.uniforms.uValhallaTime.value = time;

    if (codeMix <= 0.01 && exprMix <= 0.01) return;

    this.renderAccum += dt;
    if (this.renderAccum < 1 / 26) return;
    const stepDt = this.renderAccum;
    this.renderAccum = 0;

    if (exprMix > codeMix) {
      if (exprMode === 'thinking') {
        this.drawThinkingFaceCanvas(time, exprMix, exprParams || {});
      } else if (exprMode === 'laugh') {
        this.drawLaughFaceCanvas(time, exprMix, exprParams || {});
      } else if (exprMode === 'combat') {
        this.drawCombatFaceCanvas(time, exprMix, exprParams || {});
      } else {
        this.drawSurprisedFaceCanvas(time, exprMix);
      }
      this.texture.needsUpdate = true;
      return;
    }

    const active = this.lines[this.lines.length - 1];
    const fullLen = active.prefix.length + active.text.length;
    this.charProgress += stepDt * 34;
    active.typed = Math.floor(this.charProgress);

    for (const l of this.lines) {
      if (l.flash > 0) l.flash = Math.max(0, l.flash - stepDt * 2.8);
    }

    if (active.typed >= fullLen + 6) {
      active.typed = fullLen;
      active.flash = 1.0;
      this.cursorLineIdx = (this.cursorLineIdx + 1) % this._codeScripts.length;
      this.lines.push({ ...this._codeScripts[this.cursorLineIdx], typed: 0, flash: 0 });
      if (this.lines.length > 14) this.lines.shift();
      this.charProgress = 0;
    }

    this.drawTerminalCanvas(time, pulse);
    this.texture.needsUpdate = true;
  }

  drawSurprisedFaceCanvas(time, intensity) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = '#040912';
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.45, w * 0.55);
    glow.addColorStop(0, 'rgba(55, 230, 255, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const dartX = Math.sin(time * 2.4) * 9;
    const eyeY = h * 0.44;
    const leftEyeX = w * 0.34;
    const rightEyeX = w * 0.66;
    const eyeR = 44 + 8 * clamp(intensity, 0, 1);

    ctx.strokeStyle = '#7bf5ff';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 18;
    ctx.shadowColor = 'rgba(72, 232, 255, 0.9)';

    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY - 40, 44, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY - 40, 44, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.fillStyle = '#5cf2ff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeR * 0.88, eyeR * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#03111c';
      ctx.beginPath();
      ctx.arc(ex + dartX, eyeY, eyeR * 0.36, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + dartX - 7, eyeY - 8, 8, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#6cf4ff';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.63, 20, 26, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ff9838';
    ctx.shadowColor = 'rgba(255, 140, 40, 0.9)';
    ctx.font = 'bold 28px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?!', w * 0.5, h * 0.25);
    ctx.textAlign = 'left';
    ctx.shadowBlur = 0;
  }

  drawThinkingFaceCanvas(time, intensity, params) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const gazeY = params.gazeY ?? -12;
    const gazeX = params.gazeX ?? 0;
    const browRaise = params.browRaise ?? 0;
    const blink = params.blink ?? 1;

    ctx.fillStyle = '#030811';
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 18, w * 0.5, h * 0.45, w * 0.56);
    glow.addColorStop(0, 'rgba(65, 224, 255, 0.13)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const eyeY = h * 0.44;
    const leftEyeX = w * 0.34;
    const rightEyeX = w * 0.66;

    ctx.strokeStyle = '#7bf5ff';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 16;
    ctx.shadowColor = 'rgba(72, 232, 255, 0.85)';

    ctx.beginPath();
    ctx.moveTo(leftEyeX - 36, eyeY - 58 - browRaise * 10);
    ctx.quadraticCurveTo(leftEyeX, eyeY - 72 - browRaise * 14, leftEyeX + 34, eyeY - 54 - browRaise * 6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightEyeX - 34, eyeY - 48 + browRaise * 4);
    ctx.quadraticCurveTo(rightEyeX, eyeY - 55, rightEyeX + 36, eyeY - 52 - browRaise * 4);
    ctx.stroke();

    const rx = 38;
    const ry = Math.max(5, 36 * blink);
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.fillStyle = '#53eeff';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();

      if (blink > 0.35) {
        const px = ex + gazeX * 14;
        const py = eyeY + gazeY * 14;
        ctx.fillStyle = '#031320';
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#e8fcff';
        ctx.beginPath();
        ctx.arc(px - 5, py - 5, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.strokeStyle = '#58eaff';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.43, h * 0.62);
    ctx.quadraticCurveTo(w * 0.50, h * 0.605, w * 0.56, h * 0.615);
    ctx.stroke();

    for (let i = 0; i < 3; i++) {
      const pulseDot = 0.35 + 0.65 * Math.max(0, Math.sin(time * 4.2 - i * 0.9));
      ctx.fillStyle = `rgba(255, 165, 64, ${pulseDot * clamp(intensity, 0, 1)})`;
      ctx.shadowColor = 'rgba(255, 150, 48, 0.8)';
      ctx.beginPath();
      ctx.arc(w * 0.44 + i * 28, h * 0.25, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  drawLaughFaceCanvas(time, intensity, params) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const laughAmp = params.laughAmp ?? 0.5;
    const mouthOpen = params.mouthOpen ?? 0;

    ctx.fillStyle = '#040a14';
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.46, 20, w * 0.5, h * 0.46, w * 0.55);
    glow.addColorStop(0, `rgba(72, 238, 255, ${0.14 + 0.08 * laughAmp})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const eyeY = h * 0.44;
    const leftEyeX = w * 0.34;
    const rightEyeX = w * 0.66;

    ctx.strokeStyle = '#7bf6ff';
    ctx.lineCap = 'round';
    ctx.shadowBlur = 18;
    ctx.shadowColor = 'rgba(75, 235, 255, 0.9)';

    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY - 38 - laughAmp * 6, 40, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY - 38 - laughAmp * 6, 40, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    ctx.lineWidth = 15;
    ctx.strokeStyle = '#62f3ff';
    [leftEyeX, rightEyeX].forEach((ex) => {
      ctx.beginPath();
      ctx.moveTo(ex - 34, eyeY + 8);
      ctx.quadraticCurveTo(ex, eyeY - 26 - laughAmp * 6, ex + 34, eyeY + 8);
      ctx.stroke();
    });

    const smileW = 54 + 10 * clamp(intensity, 0, 1);
    const openH = 6 + mouthOpen * 22;
    ctx.fillStyle = '#03121e';
    ctx.strokeStyle = '#6cf4ff';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - smileW, h * 0.59);
    ctx.quadraticCurveTo(w * 0.5, h * 0.60 + openH * 0.15, w * 0.5 + smileW, h * 0.59);
    ctx.quadraticCurveTo(w * 0.5, h * 0.65 + openH, w * 0.5 - smileW, h * 0.59);
    ctx.closePath();
    if (mouthOpen > 0.15) ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
  }

  drawCombatFaceCanvas(time, intensity, params) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const scanX = params.scanX ?? 0;

    ctx.fillStyle = '#03060d';
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 15, w * 0.5, h * 0.44, w * 0.55);
    glow.addColorStop(0, 'rgba(65, 228, 255, 0.14)');
    glow.addColorStop(0.75, 'rgba(255, 88, 28, 0.07)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const eyeY = h * 0.44;
    const leftEyeX = w * 0.34;
    const rightEyeX = w * 0.66;

    ctx.strokeStyle = '#80f6ff';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.shadowBlur = 18;
    ctx.shadowColor = 'rgba(72, 232, 255, 0.95)';

    ctx.beginPath();
    ctx.moveTo(leftEyeX - 38, eyeY - 46);
    ctx.lineTo(leftEyeX + 36, eyeY - 24);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightEyeX + 38, eyeY - 46);
    ctx.lineTo(rightEyeX - 36, eyeY - 24);
    ctx.stroke();

    const drawWarriorEye = (ex, isLeft) => {
      ctx.save();
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(ex - 36, eyeY - 14);
        ctx.lineTo(ex + 34, eyeY - 2);
        ctx.lineTo(ex + 28, eyeY + 18);
        ctx.lineTo(ex - 32, eyeY + 14);
      } else {
        ctx.moveTo(ex + 36, eyeY - 14);
        ctx.lineTo(ex - 34, eyeY - 2);
        ctx.lineTo(ex - 28, eyeY + 18);
        ctx.lineTo(ex + 32, eyeY + 14);
      }
      ctx.closePath();
      ctx.fillStyle = '#5ff3ff';
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = '#041421';
      ctx.beginPath();
      ctx.arc(ex + scanX * 18, eyeY + 4, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + scanX * 18 - 3, eyeY + 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawWarriorEye(leftEyeX, true);
    drawWarriorEye(rightEyeX, false);

    ctx.strokeStyle = '#53ecff';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.41, h * 0.62);
    ctx.lineTo(w * 0.59, h * 0.62);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255, 116, 36, ${0.65 * clamp(intensity, 0, 1)})`;
    ctx.shadowColor = 'rgba(255, 116, 36, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(78, eyeY - 26);
    ctx.lineTo(62, eyeY - 26);
    ctx.lineTo(62, eyeY + 30);
    ctx.lineTo(78, eyeY + 30);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w - 78, eyeY - 26);
    ctx.lineTo(w - 62, eyeY - 26);
    ctx.lineTo(w - 62, eyeY + 30);
    ctx.lineTo(w - 78, eyeY + 30);
    ctx.stroke();

    ctx.shadowBlur = 0;
  }

  drawTerminalCanvas(time, pulse) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = '#020306';
    ctx.fillRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.5, w * 0.62);
    grad.addColorStop(0, `rgba(255, 110, 20, ${0.14 + pulse * 0.14})`);
    grad.addColorStop(0.55, `rgba(38, 215, 255, ${0.06 + pulse * 0.06})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 130, 45, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const padX = 56;
    ctx.font = 'bold 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#ff8a2b';
    ctx.fillText('VALHALLA // EXEC', padX, 86);
    ctx.fillStyle = '#48e8ff';
    const hexClock = Math.floor(time * 256).toString(16).toUpperCase().padStart(4, '0');
    ctx.fillText(`0x${hexClock}`, w - padX - 66, 86);

    ctx.fillStyle = 'rgba(255, 128, 32, 0.45)';
    ctx.fillRect(padX, 98, w - padX * 2, 2);

    const startY = 136;
    const lineH = 31;
    ctx.font = 'bold 17.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

    this.lines.forEach((line, idx) => {
      const y = startY + idx * lineH;
      if (y > h - 92) return;

      if (line.flash > 0.02) {
        ctx.fillStyle = `rgba(255, 122, 24, ${line.flash * 0.24})`;
        ctx.fillRect(padX - 6, y - 20, w - padX * 2 + 12, 26);
      }

      const full = line.prefix + line.text;
      const visibleCount = Math.min(full.length, line.typed);
      const visiblePrefix = line.prefix.slice(0, Math.min(line.prefix.length, visibleCount));
      const visibleBody = line.text.slice(0, Math.max(0, visibleCount - line.prefix.length));

      ctx.shadowBlur = 10;
      ctx.shadowColor = line.color === 'cyan' ? 'rgba(60, 232, 255, 0.85)' : 'rgba(255, 118, 22, 0.9)';

      ctx.fillStyle = line.color === 'cyan' ? '#4deaff' : '#ff6b1a';
      ctx.fillText(visiblePrefix, padX, y);

      const prefixW = ctx.measureText(visiblePrefix).width;
      ctx.fillStyle =
        line.color === 'cyan'
          ? '#96f6ff'
          : line.color === 'amber'
          ? '#ffc370'
          : line.color === 'dim'
          ? '#c08556'
          : '#ff9b42';
      ctx.fillText(visibleBody, padX + prefixW, y);

      if (idx === this.lines.length - 1 && Math.floor(time * 7) % 2 === 0) {
        const totalW = prefixW + ctx.measureText(visibleBody).width;
        ctx.fillStyle = '#ff7b1c';
        ctx.fillRect(padX + 4 + totalW, y - 16, 10, 19);
      }
      ctx.shadowBlur = 0;
    });

    ctx.fillStyle = 'rgba(72, 232, 255, 0.78)';
    ctx.font = 'bold 13px ui-monospace, Menlo, monospace';
    const bars = Array.from({ length: 10 }, (_, i) => {
      const val = Math.floor((0.5 + 0.5 * Math.sin(time * 5.2 + i * 0.7)) * 255)
        .toString(16)
        .toUpperCase()
        .padStart(2, '0');
      return val;
    }).join(' ');
    ctx.fillText(bars, padX, h - 60);
  }

  dispose() {
    this.texture.dispose();
    this.patchedMaterials.forEach((m) => m.dispose());
    this.patchedMaterials.length = 0;
  }
}

/* ============================================================================
 * Helper: Attach Spear to Hand-Locked Pivot for Weapon Animations
 * ========================================================================== */
function createSpearPivotState(rig) {
  const spear = rig.spear;
  const startSide = spear?.restSide || 'right';
  const activeArm = startSide === 'right' ? rig.rightArm : rig.leftArm;
  rig.model.updateMatrixWorld(true);

  const getHandModelPos = (arm) => {
    if (arm?.hand) return rig.model.worldToLocal(arm.hand.getWorldPosition(new THREE.Vector3()));
    if (arm?.upperArm) return rig.model.worldToLocal(arm.upperArm.getWorldPosition(new THREE.Vector3()));
    return new THREE.Vector3(arm?.side === 'left' ? 0.35 : -0.35, 0.5, 0.15);
  };

  const restAnchorModel = activeArm?.hand
    ? getHandModelPos(activeArm)
    : rig.model.worldToLocal(spear.localGripCenter.clone().applyMatrix4(spear.node.matrixWorld));

  const worldShaftDir = spear.localShaftAxis.clone().transformDirection(spear.node.matrixWorld);
  const modelQuatInv = rig.model.getWorldQuaternion(new THREE.Quaternion()).invert();
  const upModel = worldShaftDir.applyQuaternion(modelQuatInv).normalize();
  const fwdModel = new THREE.Vector3(0, 0, 1);
  fwdModel.addScaledVector(upModel, -fwdModel.dot(upModel));
  if (fwdModel.lengthSq() < 1e-5) fwdModel.set(0, 0, 1);
  fwdModel.normalize();
  const rightModel = new THREE.Vector3().crossVectors(upModel, fwdModel).normalize();
  const frontBasis = new THREE.Matrix4().makeBasis(rightModel, upModel, fwdModel);
  const restPivotQuat = new THREE.Quaternion().setFromRotationMatrix(frontBasis);

  const pivot = new THREE.Group();
  pivot.name = '__ValhallaSpearAnimPivot';

  return {
    startSide,
    activeArm,
    restAnchorModel,
    restPivotQuat,
    pivot,
    attached: false,
  };
}

function attachSpearPivot(rig, pivotState) {
  const sp = rig.spear;
  if (!sp || !pivotState) return;
  rig.model.updateMatrixWorld(true);
  rig.model.add(pivotState.pivot);
  pivotState.pivot.position.copy(pivotState.restAnchorModel);
  pivotState.pivot.quaternion.copy(pivotState.restPivotQuat);
  pivotState.pivot.updateMatrixWorld(true);
  if (!sp.isBone) {
    pivotState.pivot.attach(sp.node);
    pivotState.attached = true;
  }
}

function detachSpearPivot(rig, pivotState) {
  const sp = rig.spear;
  if (!pivotState) return;
  if (pivotState.attached && sp && !sp.isBone) {
    sp.restParent.attach(sp.node);
    sp.node.position.copy(sp.restPosition);
    sp.node.quaternion.copy(sp.restQuaternion);
    sp.node.scale.copy(sp.restScale);
  } else if (sp?.isBone) {
    sp.node.position.copy(sp.restPosition);
    sp.node.quaternion.copy(sp.restQuaternion);
    sp.node.scale.copy(sp.restScale);
  }
  pivotState.pivot.removeFromParent();
}

function syncSpearBoneToPivot(rig, pivotState) {
  const sp = rig.spear;
  if (!sp?.isBone || !pivotState) return;
  sp.node.parent.updateMatrixWorld(true);
  const parentInv = _m1.copy(sp.node.parent.matrixWorld).invert();
  const desiredWorldPos = pivotState.pivot.getWorldPosition(_v3);
  const offsetWorld = sp.localGripCenter.clone().applyQuaternion(pivotState.pivot.getWorldQuaternion(_q3));
  desiredWorldPos.sub(offsetWorld);
  sp.node.position.copy(desiredWorldPos.applyMatrix4(parentInv));
  const parentQuatInv = sp.node.parent.getWorldQuaternion(_q4).invert();
  sp.node.quaternion.copy(parentQuatInv.multiply(pivotState.pivot.getWorldQuaternion(_q3)));
}

/* ============================================================================
 * Built-in Cinematic Animations (01–03 Preserved + 04–07 Expansion Pack 02)
 * ========================================================================== */

/**
 * 01. One-Handed Spear Spinning & Hand-to-Hand Transfer (11.0s)
 */
function createSpearSpinAnimation() {
  return {
    id: 'spearSpin',
    label: 'One-Handed Spear Spin & Transfer',
    duration: 11.0,
    canPlay(rig) {
      return rig.capabilities.hasSpear && rig.capabilities.hasArms;
    },
    createState(rig) {
      const base = createSpearPivotState(rig);
      const rightArm = rig.rightArm;
      const leftArm = rig.leftArm;

      const getHandModelPos = (arm) => {
        if (arm?.hand) return rig.model.worldToLocal(arm.hand.getWorldPosition(new THREE.Vector3()));
        if (arm?.upperArm) return rig.model.worldToLocal(arm.upperArm.getWorldPosition(new THREE.Vector3()));
        return new THREE.Vector3(arm?.side === 'left' ? 0.35 : -0.35, 0.5, 0.15);
      };

      const getShoulderModelPos = (arm) => {
        if (arm?.upperArm) return rig.model.worldToLocal(arm.upperArm.getWorldPosition(new THREE.Vector3()));
        return new THREE.Vector3(arm?.side === 'left' ? 0.32 : -0.32, 0.9, 0);
      };

      const sR = getShoulderModelPos(rightArm);
      const sL = getShoulderModelPos(leftArm);
      const midX = (sR.x + sL.x) * 0.5;
      const shoulderY = (sR.y + sL.y) * 0.5;
      const shoulderZ = (sR.z + sL.z) * 0.5;
      const armLen = Math.max(rightArm?.rest?.upperLength || 0.44, leftArm?.rest?.upperLength || 0.44);

      return {
        ...base,
        rightSpinHandModel: new THREE.Vector3(sR.x + 0.07, shoulderY - 0.03, shoulderZ + armLen * 0.94),
        leftSpinHandModel: new THREE.Vector3(sL.x - 0.07, shoulderY - 0.03, shoulderZ + armLen * 0.94),
        rightMeetHandModel: new THREE.Vector3(midX - 0.07, shoulderY - 0.02, shoulderZ + armLen * 0.88),
        leftMeetHandModel: new THREE.Vector3(midX + 0.07, shoulderY - 0.02, shoulderZ + armLen * 0.88),
        rightGuardHandModel: new THREE.Vector3(sR.x - 0.04, shoulderY - 0.22, shoulderZ + armLen * 0.65),
        leftGuardHandModel: new THREE.Vector3(sL.x + 0.04, shoulderY - 0.22, shoulderZ + armLen * 0.65),
        rightRestHandModel: getHandModelPos(rightArm),
        leftRestHandModel: getHandModelPos(leftArm),
      };
    },
    onEnter(rig, state) {
      attachSpearPivot(rig, state);
    },
    update(rig, state, t, dt, blend) {
      const domIsRight = state.startSide === 'right';
      const domSign = domIsRight ? -1 : 1;

      const raiseU = smoothstep(0.0, 0.95, t);
      const returnU = smoothstep(9.80, 11.00, t);
      const stageBlend = raiseU * (1 - returnU);

      let handAlpha = 0;
      if (t >= 4.55 && t < 5.25) {
        handAlpha = easeInOutCubic((t - 4.55) / 0.70);
      } else if (t >= 5.25 && t < 8.85) {
        handAlpha = 1;
      } else if (t >= 8.85 && t < 9.55) {
        handAlpha = 1 - easeInOutCubic((t - 8.85) / 0.70);
      }

      const meet1 = smoothstep(4.10, 4.60, t) * (1 - smoothstep(5.20, 5.70, t));
      const meet2 = smoothstep(8.45, 8.90, t) * (1 - smoothstep(9.50, 9.95, t));
      const meetBlend = clamp(meet1 + meet2, 0, 1);

      const p1 = easeInOutCubic(clamp((t - 0.95) / 3.40, 0, 1)) * (Math.PI * 8);
      const passSpin = easeInOutCubic(clamp((t - 4.55) / 0.70, 0, 1)) * (Math.PI * 2);
      const p2 = easeInOutCubic(clamp((t - 5.25) / 3.45, 0, 1)) * (Math.PI * 8);
      const passBackSpin = easeInOutCubic(clamp((t - 8.85) / 0.70, 0, 1)) * (Math.PI * 2);
      const effectiveSpin = (p1 + passSpin + p2 + passBackSpin) * domSign;

      const spinVel =
        (smoothstep(0.95, 1.35, t) * (1 - smoothstep(4.05, 4.35, t))) +
        (smoothstep(5.25, 5.65, t) * (1 - smoothstep(8.40, 8.70, t)));

      const rightSpinTarget = state.rightSpinHandModel.clone().lerp(state.rightMeetHandModel, meetBlend);
      const leftSpinTarget = state.leftSpinHandModel.clone().lerp(state.leftMeetHandModel, meetBlend);

      const rightTargetModel = rightSpinTarget.clone().lerp(state.rightGuardHandModel, clamp(handAlpha * (1 - meetBlend), 0, 1));
      const leftTargetModel = leftSpinTarget.clone().lerp(state.leftGuardHandModel, clamp((1 - handAlpha) * (1 - meetBlend), 0, 1));

      if (spinVel > 0.01) {
        const pumpX = Math.cos(effectiveSpin) * 0.022 * spinVel;
        const pumpY = Math.sin(effectiveSpin) * 0.022 * spinVel;
        if (handAlpha < 0.5) {
          rightTargetModel.x += pumpX;
          rightTargetModel.y += pumpY;
        } else {
          leftTargetModel.x += pumpX;
          leftTargetModel.y += pumpY;
        }
      }

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const twist = domSign * 0.10 * (1 - handAlpha * 2) * stageBlend;
          const lean = -0.04 * stageBlend;
          _q1.setFromEuler(_e1.set(lean, twist, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-lean * 0.8, -twist * 0.8, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      }

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const lookYaw = domSign * 0.20 * (1 - handAlpha * 2) * stageBlend;
          const lookPitch = 0.06 * stageBlend;
          _q1.setFromEuler(_e1.set(lookPitch, lookYaw, 0)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      const armWeight = stageBlend * blend;
      if (rig.rightArm?.upperArm) {
        const rightWorld = rig.model.localToWorld(rightTargetModel.clone());
        solveArmIK(rig.rightArm, rightWorld, new THREE.Vector3(-0.5, -0.7, -0.4), rig.restPoses, armWeight, 0.8);
      }
      if (rig.leftArm?.upperArm) {
        const leftWorld = rig.model.localToWorld(leftTargetModel.clone());
        solveArmIK(rig.leftArm, leftWorld, new THREE.Vector3(0.5, -0.7, -0.4), rig.restPoses, armWeight, 0.8);
      }

      const applyWristTwirl = (arm, activeAmount) => {
        if (!arm) return;
        const wNode = arm.hand || arm.wristJoint;
        if (!wNode) return;
        const rw = rig.restPoses.get(wNode);
        if (!rw) return;
        const twirl = Math.sin(effectiveSpin) * 0.34 * activeAmount * spinVel;
        const nod = Math.cos(effectiveSpin) * 0.22 * activeAmount * spinVel;
        const lift = -0.35 * stageBlend * activeAmount;
        _q1.setFromEuler(_e1.set(lift + nod, twirl, 0)).multiply(rw.quaternion);
        wNode.quaternion.copy(rw.quaternion).slerp(_q1, blend);
      };

      applyWristTwirl(rig.rightArm, 1 - handAlpha);
      applyWristTwirl(rig.leftArm, handAlpha);

      rig.model.updateMatrixWorld(true);
      const getLiveHandModel = (arm, fallback) => {
        if (arm?.hand) return rig.model.worldToLocal(arm.hand.getWorldPosition(new THREE.Vector3()));
        return fallback.clone();
      };
      const liveRightModel = getLiveHandModel(rig.rightArm, rightTargetModel);
      const liveLeftModel = getLiveHandModel(rig.leftArm, leftTargetModel);

      const domLiveModel = domIsRight ? liveRightModel : liveLeftModel;
      const oppLiveModel = domIsRight ? liveLeftModel : liveRightModel;
      const activeGripModel = _v1.lerpVectors(domLiveModel, oppLiveModel, handAlpha);

      state.pivot.position.lerpVectors(state.restAnchorModel, activeGripModel, stageBlend * blend);

      const spinTiltQuat = _q1.setFromEuler(_e1.set(0.28 * stageBlend, 0, 0));
      const spinRollQuat = _q2.setFromAxisAngle(_v2.set(0, 0, 1), effectiveSpin);
      const animPivotQuat = state.restPivotQuat.clone().multiply(spinTiltQuat).multiply(spinRollQuat);
      state.pivot.quaternion.copy(state.restPivotQuat).slerp(animPivotQuat, blend);
      state.pivot.updateMatrixWorld(true);

      syncSpearBoneToPivot(rig, state);
    },
    onExit(rig, state) {
      detachSpearPivot(rig, state);
    },
  };
}

/**
 * 02. Surprised / Amazed Reaction (8.0s)
 */
function createSurprisedReactionAnimation() {
  return {
    id: 'surprisedReaction',
    label: 'Surprised / Amazed Reaction',
    duration: 8.0,
    canPlay() {
      return true;
    },
    createState(rig) {
      const spearSide = rig.spear?.restSide || 'right';
      const freeSide = spearSide === 'right' ? 'left' : 'right';
      const freeArm = freeSide === 'left' ? rig.leftArm : rig.rightArm;
      const sideSign = freeSide === 'left' ? 1 : -1;

      rig.model.updateMatrixWorld(true);
      let chinTargetModel = new THREE.Vector3(sideSign * 0.10, 1.05, 0.34);
      if (rig.head) {
        const hBox = measureObjectBoxInSpace(rig.head, rig.model);
        if (hBox) {
          const ctr = hBox.getCenter(new THREE.Vector3());
          const sz = hBox.getSize(new THREE.Vector3());
          chinTargetModel.set(ctr.x + sideSign * sz.x * 0.14, hBox.min.y + sz.y * 0.16, hBox.max.z - sz.z * 0.04);
        }
      }

      return { freeArm, sideSign, chinTargetModel, time: 0 };
    },
    update(rig, state, t, dt, blend, context) {
      state.time += dt;

      const shockSnap = easeOutBack(clamp(t / 0.45, 0, 1), 1.25) * (1 - easeInOutCubic(clamp((t - 6.65) / 1.25, 0, 1)));
      const handReach = easeInOutCubic(clamp((t - 0.18) / 0.72, 0, 1)) * (1 - easeInOutCubic(clamp((t - 6.40) / 1.15, 0, 1)));
      const strokeActive = smoothstep(0.90, 1.35, t) * (1 - smoothstep(6.20, 6.65, t));
      const strokeWave = Math.sin(t * 4.4) * strokeActive;

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const pitch = (-0.15 + strokeWave * 0.025) * shockSnap;
          const yaw = (state.sideSign * -0.15 + Math.sin(t * 1.6) * 0.07) * shockSnap;
          const roll = (state.sideSign * 0.10 + Math.sin(t * 1.1) * 0.03) * shockSnap;
          _q1.setFromEuler(_e1.set(pitch, yaw, roll)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const leanBack = -0.055 * shockSnap;
          const twist = state.sideSign * -0.07 * shockSnap;
          _q1.setFromEuler(_e1.set(leanBack, twist, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-leanBack * 0.85, -twist * 0.85, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      } else if (context.modelGroup) {
        context.modelGroup.rotation.x = -0.05 * shockSnap * blend;
      }

      const exprLevel = clamp(shockSnap * blend, 0, 1);
      for (const m of rig.morphBindings.eyeWide) m.mesh.morphTargetInfluences[m.index] = 0.95 * exprLevel;
      for (const m of rig.morphBindings.browUp) m.mesh.morphTargetInfluences[m.index] = 0.92 * exprLevel;
      for (const m of rig.morphBindings.surprise) m.mesh.morphTargetInfluences[m.index] = 0.88 * exprLevel;

      context.faceDisplay?.update(dt, state.time, 0, 0, exprLevel, 'surprised');

      if (state.freeArm?.upperArm) {
        const targetModel = state.chinTargetModel.clone();
        targetModel.y += strokeWave * 0.020;
        targetModel.x += strokeWave * state.sideSign * 0.010;
        const targetWorld = rig.model.localToWorld(targetModel);
        solveArmIK(
          state.freeArm,
          targetWorld,
          new THREE.Vector3(state.sideSign * 0.5, -0.65, -0.5),
          rig.restPoses,
          handReach * blend,
          0.6
        );

        const wNode = state.freeArm.hand || state.freeArm.wristJoint;
        if (wNode) {
          const rw = rig.restPoses.get(wNode);
          if (rw) {
            _q1.setFromEuler(_e1.set(-0.35 * handReach, state.sideSign * 0.25 * handReach, strokeWave * 0.14)).multiply(rw.quaternion);
            wNode.quaternion.copy(rw.quaternion).slerp(_q1, blend);
          }
        }
      }
    },
    onExit(rig, state, context) {
      if (context.modelGroup) context.modelGroup.rotation.x = 0;
      context.faceDisplay?.update(0, 0, 0, 0, 0);
    },
  };
}

/**
 * 03. Holographic Coding / Hacker Mode (12.5s)
 */
function createCodingModeAnimation() {
  return {
    id: 'codingMode',
    label: 'Holographic Coding / Hacker Mode',
    duration: 12.5,
    canPlay(rig) {
      return rig.capabilities.hasFaceDisplay;
    },
    createState() {
      return {
        time: 0,
      };
    },
    onEnter(rig, state, context) {
      context.faceDisplay?.resetTerminal();
    },
    update(rig, state, t, dt, blend, context) {
      state.time += dt;

      const enterU = smoothstep(0.05, 0.90, t);
      const exitU = 1 - smoothstep(11.35, 12.35, t);
      const codeMix = clamp(enterU * exitU * blend, 0, 1);

      const pulsePhase = (t * 0.85) % 1;
      const pulse = Math.exp(-Math.pow((pulsePhase - 0.15) * 7.5, 2)) * 0.85 + Math.sin(t * 9.0) * 0.08 + 0.12;

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const focusNod = (0.06 + Math.sin(t * 1.2) * 0.018) * codeMix;
          const microScan = Math.sin(t * 1.9) * 0.032 * codeMix;
          _q1.setFromEuler(_e1.set(focusNod, microScan, 0)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      context.faceDisplay?.update(dt, state.time, codeMix, pulse, 0, 'code');
    },
    onExit(rig, state, context) {
      context.faceDisplay?.update(0, 0, 0, 0, 0);
    },
  };
}

/**
 * 04. Deep Thinking / Intelligence Mode (6.4s)
 */
function createDeepThinkingAnimation() {
  return {
    id: 'deepThinking',
    label: 'Deep Thinking / Intelligence Mode',
    duration: 6.4,
    canPlay() {
      return true;
    },
    createState(rig) {
      const spearSide = rig.spear?.restSide || 'right';
      const freeSide = spearSide === 'right' ? 'left' : 'right';
      const freeArm = freeSide === 'left' ? rig.leftArm : rig.rightArm;
      const sideSign = freeSide === 'left' ? 1 : -1;

      rig.model.updateMatrixWorld(true);
      let beardTargetModel = new THREE.Vector3(sideSign * 0.08, 1.06, 0.34);
      if (rig.beard) {
        const bBox = measureObjectBoxInSpace(rig.beard, rig.model);
        if (bBox) {
          const ctr = bBox.getCenter(new THREE.Vector3());
          const sz = bBox.getSize(new THREE.Vector3());
          beardTargetModel.set(ctr.x + sideSign * sz.x * 0.16, ctr.y + sz.y * 0.06, bBox.max.z + 0.03);
        }
      } else if (rig.head) {
        const hBox = measureObjectBoxInSpace(rig.head, rig.model);
        if (hBox) {
          const ctr = hBox.getCenter(new THREE.Vector3());
          const sz = hBox.getSize(new THREE.Vector3());
          beardTargetModel.set(ctr.x + sideSign * sz.x * 0.10, hBox.min.y + sz.y * 0.14, hBox.max.z - sz.z * 0.03);
        }
      }

      return { freeArm, sideSign, beardTargetModel, time: 0 };
    },
    update(rig, state, t, dt, blend, context) {
      state.time += dt;

      const poseEnvelope = smoothstep(0.30, 1.25, t) * (1 - smoothstep(5.00, 6.25, t));
      const handReach = easeInOutCubic(clamp((t - 0.45) / 1.30, 0, 1)) * (1 - easeInOutCubic(clamp((t - 4.80) / 1.35, 0, 1)));
      const strokeActive = smoothstep(1.65, 2.15, t) * (1 - smoothstep(4.50, 4.95, t));
      const strokeWave = Math.sin(t * 2.6) * strokeActive;

      const upLook = smoothstep(1.10, 1.85, t) * (1 - smoothstep(3.05, 3.65, t));
      const downLook = smoothstep(3.35, 3.85, t) * (1 - smoothstep(4.35, 4.95, t));
      const gazeY = -0.82 * upLook + 0.68 * downLook;
      const gazeX = state.sideSign * 0.28 * upLook;
      const browRaise = 0.75 * upLook + 0.25 * poseEnvelope;
      const blink = t > 2.55 && t < 2.75 ? 1 - Math.sin(((t - 2.55) / 0.20) * Math.PI) * 0.85 : 1;

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const pitch = (-0.06 * upLook + 0.09 * downLook + strokeWave * 0.014) * poseEnvelope;
          const yaw = state.sideSign * 0.09 * poseEnvelope;
          const roll = state.sideSign * -0.10 * poseEnvelope;
          _q1.setFromEuler(_e1.set(pitch, yaw, roll)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const lean = (0.025 * downLook - 0.015 * upLook) * poseEnvelope;
          const twist = state.sideSign * -0.04 * poseEnvelope;
          _q1.setFromEuler(_e1.set(lean, twist, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-lean * 0.85, -twist * 0.85, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      }

      const exprLevel = clamp(smoothstep(0.20, 0.85, t) * (1 - smoothstep(5.20, 6.10, t)) * blend, 0, 1);
      context.faceDisplay?.update(dt, state.time, 0, 0, exprLevel, 'thinking', {
        gazeY,
        gazeX,
        browRaise,
        blink,
      });

      if (state.freeArm?.upperArm) {
        const targetModel = state.beardTargetModel.clone();
        targetModel.y += strokeWave * 0.015;
        targetModel.z += Math.cos(t * 2.6) * 0.008 * strokeActive;
        const targetWorld = rig.model.localToWorld(targetModel);
        solveArmIK(
          state.freeArm,
          targetWorld,
          new THREE.Vector3(state.sideSign * 0.5, -0.65, -0.5),
          rig.restPoses,
          handReach * blend,
          0
        );

        const baseCurl = 0.42 + 0.16 * strokeWave;
        applyFingerCurl(state.freeArm, rig.restPoses, baseCurl, handReach * blend, [
          -0.08 * strokeWave,
          0.08 * strokeWave,
          0.14,
          0.22,
          -0.12,
        ]);

        const wNode = state.freeArm.hand || state.freeArm.wristJoint;
        if (wNode) {
          const rw = rig.restPoses.get(wNode);
          if (rw) {
            _q1.setFromEuler(_e1.set(-0.28 * handReach, state.sideSign * 0.22 * handReach, strokeWave * 0.09)).multiply(rw.quaternion);
            wNode.quaternion.copy(rw.quaternion).slerp(_q1, blend);
          }
        }
      }
    },
    onExit(rig, state, context) {
      context.faceDisplay?.update(0, 0, 0, 0, 0);
    },
  };
}

/**
 * 05. Amused / Confident Viking Laugh (5.2s)
 */
function createVikingLaughAnimation() {
  return {
    id: 'vikingLaugh',
    label: 'Amused / Confident Viking Laugh',
    duration: 5.2,
    canPlay() {
      return true;
    },
    createState(rig) {
      const spearSide = rig.spear?.restSide || 'right';
      const freeSide = spearSide === 'right' ? 'left' : 'right';
      const freeArm = freeSide === 'left' ? rig.leftArm : rig.rightArm;
      const spearArm = spearSide === 'right' ? rig.rightArm : rig.leftArm;
      const sideSign = freeSide === 'left' ? 1 : -1;

      const spearPivot = rig.spear ? createSpearPivotState(rig) : null;

      rig.model.updateMatrixWorld(true);
      let beardTargetModel = new THREE.Vector3(sideSign * 0.09, 1.03, 0.34);
      if (rig.head) {
        const hBox = measureObjectBoxInSpace(rig.head, rig.model);
        if (hBox) {
          const ctr = hBox.getCenter(new THREE.Vector3());
          const sz = hBox.getSize(new THREE.Vector3());
          beardTargetModel.set(ctr.x + sideSign * sz.x * 0.15, hBox.min.y + sz.y * 0.14, hBox.max.z - sz.z * 0.03);
        }
      }

      return { freeArm, spearArm, sideSign, beardTargetModel, spearPivot, time: 0 };
    },
    onEnter(rig, state) {
      if (state.spearPivot) attachSpearPivot(rig, state.spearPivot);
    },
    update(rig, state, t, dt, blend, context) {
      state.time += dt;

      const exprEnv = smoothstep(0.25, 0.95, t) * (1 - smoothstep(4.00, 4.95, t));
      const laughEnv = smoothstep(1.05, 1.45, t) * (1 - smoothstep(3.05, 3.65, t));
      const chucklePulse = Math.max(0, Math.sin((t - 1.05) * 10.5));
      const laughAmp = laughEnv * (0.45 + 0.55 * chucklePulse);
      const mouthOpen = laughEnv * (0.28 + 0.72 * chucklePulse);

      const handReach = easeInOutCubic(clamp((t - 1.75) / 0.65, 0, 1)) * (1 - easeInOutCubic(clamp((t - 3.65) / 0.85, 0, 1)));
      const strokeWave = Math.sin(t * 4.5) * smoothstep(2.25, 2.55, t) * (1 - smoothstep(3.35, 3.65, t));

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const noticeYaw = state.sideSign * -0.10 * smoothstep(0.0, 0.6, t) * (1 - smoothstep(3.8, 5.0, t));
          const headBack = -0.11 * laughEnv - 0.032 * chucklePulse * laughEnv;
          const headRoll = state.sideSign * 0.05 * exprEnv;
          _q1.setFromEuler(_e1.set(headBack, noticeYaw, headRoll)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const chestBack = -0.045 * laughEnv - 0.018 * chucklePulse * laughEnv;
          const twist = state.sideSign * -0.04 * exprEnv;
          _q1.setFromEuler(_e1.set(chestBack, twist, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-chestBack * 0.85, -twist * 0.85, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      }

      if (state.spearArm?.upperArm) {
        const rs = rig.restPoses.get(state.spearArm.upperArm);
        if (rs) {
          const shoulderBob = -0.045 * chucklePulse * laughEnv;
          _q1.setFromEuler(_e1.set(shoulderBob, 0, state.sideSign * 0.03 * laughEnv)).multiply(rs.quaternion);
          state.spearArm.upperArm.quaternion.copy(rs.quaternion).slerp(_q1, blend);
        }
      }

      if (state.freeArm?.upperArm) {
        if (handReach > 0.01) {
          const targetModel = state.beardTargetModel.clone();
          targetModel.y += strokeWave * 0.016 - 0.012 * chucklePulse * laughEnv;
          const targetWorld = rig.model.localToWorld(targetModel);
          solveArmIK(
            state.freeArm,
            targetWorld,
            new THREE.Vector3(state.sideSign * 0.5, -0.65, -0.5),
            rig.restPoses,
            handReach * blend,
            0.48 + 0.14 * strokeWave
          );
        } else {
          const rf = rig.restPoses.get(state.freeArm.upperArm);
          if (rf) {
            const shoulderBob = -0.05 * chucklePulse * laughEnv;
            _q1.setFromEuler(_e1.set(shoulderBob, 0, -state.sideSign * 0.03 * laughEnv)).multiply(rf.quaternion);
            state.freeArm.upperArm.quaternion.copy(rf.quaternion).slerp(_q1, blend);
          }
        }
      }

      context.faceDisplay?.update(dt, state.time, 0, 0, clamp(exprEnv * blend, 0, 1), 'laugh', {
        laughAmp,
        mouthOpen,
      });

      if (state.spearPivot) {
        rig.model.updateMatrixWorld(true);
        const liveHandModel = state.spearPivot.activeArm?.hand
          ? rig.model.worldToLocal(state.spearPivot.activeArm.hand.getWorldPosition(new THREE.Vector3()))
          : state.spearPivot.restAnchorModel;
        state.spearPivot.pivot.position.lerpVectors(state.spearPivot.restAnchorModel, liveHandModel, blend);
        const subtleTilt = _q1.setFromEuler(_e1.set(0.03 * laughEnv, 0, 0));
        state.spearPivot.pivot.quaternion.copy(state.spearPivot.restPivotQuat).multiply(subtleTilt);
        state.spearPivot.pivot.updateMatrixWorld(true);
        syncSpearBoneToPivot(rig, state.spearPivot);
      }
    },
    onExit(rig, state, context) {
      if (state.spearPivot) detachSpearPivot(rig, state.spearPivot);
      context.faceDisplay?.update(0, 0, 0, 0, 0);
    },
  };
}

/**
 * 06. Combat Ready / Warrior Alert (6.0s)
 */
function createCombatReadyAnimation() {
  return {
    id: 'combatReady',
    label: 'Combat Ready / Warrior Alert',
    duration: 6.0,
    canPlay(rig) {
      return rig.capabilities.hasSpear && rig.capabilities.hasArms;
    },
    createState(rig) {
      const base = createSpearPivotState(rig);
      const rightArm = rig.rightArm;
      const leftArm = rig.leftArm;

      const getShoulderModelPos = (arm) => {
        if (arm?.upperArm) return rig.model.worldToLocal(arm.upperArm.getWorldPosition(new THREE.Vector3()));
        return new THREE.Vector3(arm?.side === 'left' ? 0.32 : -0.32, 0.9, 0);
      };

      const sR = getShoulderModelPos(rightArm);
      const sL = getShoulderModelPos(leftArm);
      const midX = (sR.x + sL.x) * 0.5;
      const shoulderY = (sR.y + sL.y) * 0.5;
      const shoulderZ = (sR.z + sL.z) * 0.5;
      const armLen = Math.max(rightArm?.rest?.upperLength || 0.44, leftArm?.rest?.upperLength || 0.44);

      const rightCombatHandModel = new THREE.Vector3(sR.x + 0.05, shoulderY - 0.14, shoulderZ + armLen * 0.86);
      const leftCombatGuardHandModel = new THREE.Vector3(midX + 0.09, shoulderY - 0.08, shoulderZ + armLen * 0.90);

      return {
        ...base,
        rightCombatHandModel,
        leftCombatGuardHandModel,
        time: 0,
      };
    },
    onEnter(rig, state) {
      attachSpearPivot(rig, state);
    },
    update(rig, state, t, dt, blend, context) {
      state.time += dt;

      const alertSnap = easeOutBack(clamp(t / 0.40, 0, 1), 1.15) * (1 - easeInOutCubic(clamp((t - 4.70) / 1.15, 0, 1)));
      const stanceU = easeInOutCubic(clamp((t - 0.15) / 0.95, 0, 1)) * (1 - easeInOutCubic(clamp((t - 4.55) / 1.35, 0, 1)));
      const breath = Math.sin(t * 2.8) * 0.012 * stanceU;

      const scanWave = Math.sin((t - 1.35) * 1.9) * smoothstep(1.30, 1.85, t) * (1 - smoothstep(4.10, 4.65, t));

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const stanceYaw = 0.20 * stanceU;
          const stanceLean = 0.055 * stanceU + breath * 0.5;
          _q1.setFromEuler(_e1.set(stanceLean, stanceYaw, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-stanceLean * 0.85, -stanceYaw * 0.72, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      }

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const headYaw = (-0.16 * stanceU + scanWave * 0.15);
          const headPitch = 0.06 * alertSnap;
          _q1.setFromEuler(_e1.set(headPitch, headYaw, 0)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      const armWeight = stanceU * blend;
      if (rig.rightArm?.upperArm) {
        const rTarget = state.rightCombatHandModel.clone();
        rTarget.y += breath;
        const rightWorld = rig.model.localToWorld(rTarget);
        solveArmIK(rig.rightArm, rightWorld, new THREE.Vector3(-0.5, -0.7, -0.4), rig.restPoses, armWeight, 0.92);

        const wNode = rig.rightArm.hand || rig.rightArm.wristJoint;
        if (wNode) {
          const rw = rig.restPoses.get(wNode);
          if (rw) {
            _q1.setFromEuler(_e1.set(-0.32 * stanceU, -0.18 * stanceU, 0.20 * stanceU)).multiply(rw.quaternion);
            wNode.quaternion.copy(rw.quaternion).slerp(_q1, blend);
          }
        }
      }

      if (rig.leftArm?.upperArm) {
        const lTarget = state.leftCombatGuardHandModel.clone();
        lTarget.y += breath * 0.8;
        const leftWorld = rig.model.localToWorld(lTarget);
        solveArmIK(rig.leftArm, leftWorld, new THREE.Vector3(0.5, -0.7, -0.4), rig.restPoses, armWeight, 0.85);

        const wNode = rig.leftArm.hand || rig.leftArm.wristJoint;
        if (wNode) {
          const rw = rig.restPoses.get(wNode);
          if (rw) {
            _q1.setFromEuler(_e1.set(-0.42 * stanceU, 0.26 * stanceU, 0)).multiply(rw.quaternion);
            wNode.quaternion.copy(rw.quaternion).slerp(_q1, blend);
          }
        }
      }

      rig.model.updateMatrixWorld(true);
      const liveRightModel = rig.rightArm?.hand
        ? rig.model.worldToLocal(rig.rightArm.hand.getWorldPosition(new THREE.Vector3()))
        : state.rightCombatHandModel;

      state.pivot.position.lerpVectors(state.restAnchorModel, liveRightModel, stanceU * blend);

      const combatTiltQuat = _q1.setFromEuler(_e1.set(0.52 * stanceU, 0.08 * stanceU, -0.36 * stanceU));
      const animPivotQuat = state.restPivotQuat.clone().multiply(combatTiltQuat);
      state.pivot.quaternion.copy(state.restPivotQuat).slerp(animPivotQuat, blend);
      state.pivot.updateMatrixWorld(true);
      syncSpearBoneToPivot(rig, state);

      context.faceDisplay?.update(dt, state.time, 0, 0, clamp(alertSnap * blend, 0, 1), 'combat', {
        scanX: scanWave,
      });
    },
    onExit(rig, state, context) {
      detachSpearPivot(rig, state);
      context.faceDisplay?.update(0, 0, 0, 0, 0);
    },
  };
}

/**
 * 07. Power Surge / Summoning Energy (7.4s)
 */
function createPowerSurgeEffects() {
  const fxGroup = new THREE.Group();
  fxGroup.name = '__ValhallaPowerSurgeFX';

  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 128;
  spriteCanvas.height = 128;
  const sCtx = spriteCanvas.getContext('2d');
  const sGrad = sCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  sGrad.addColorStop(0.0, 'rgba(255, 250, 225, 1.0)');
  sGrad.addColorStop(0.22, 'rgba(255, 175, 55, 0.92)');
  sGrad.addColorStop(0.52, 'rgba(255, 92, 12, 0.42)');
  sGrad.addColorStop(1.0, 'rgba(255, 50, 0, 0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  const sparkTex = new THREE.CanvasTexture(spriteCanvas);
  sparkTex.colorSpace = THREE.SRGBColorSpace;

  const haloMat = new THREE.SpriteMaterial({
    map: sparkTex,
    color: 0xff7e1a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.scale.setScalar(0.32);
  fxGroup.add(haloSprite);

  const coreGeo = new THREE.SphereGeometry(0.042, 24, 24);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffcf70,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  fxGroup.add(coreMesh);

  const shellGeo = new THREE.SphereGeometry(0.072, 32, 32);
  const shellUniforms = {
    uTime: { value: 0 },
    uCharge: { value: 0 },
    uIntensity: { value: 0 },
  };
  const shellMat = new THREE.ShaderMaterial({
    uniforms: shellUniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uCharge;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        float ripple = sin(position.x * 28.0 + uTime * 8.0) * cos(position.y * 28.0 - uTime * 6.5) * 0.008 * uCharge;
        vec3 displaced = position + normal * ripple;
        vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
        vNormalDir = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uCharge;
      uniform float uIntensity;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        float ndotv = clamp(dot(normalize(vNormalDir), normalize(vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 1.85);
        float w1 = sin(vLocalPos.x * 46.0 + uTime * 9.0) * sin(vLocalPos.y * 46.0 - uTime * 7.2);
        float w2 = cos(vLocalPos.z * 52.0 + uTime * 10.5);
        float plasma = 0.55 + 0.45 * (w1 * 0.6 + w2 * 0.4);
        vec3 deepOrange = vec3(1.0, 0.30, 0.02);
        vec3 hotAmber = vec3(1.0, 0.68, 0.14);
        vec3 whiteCore = vec3(1.0, 0.95, 0.72);
        vec3 col = mix(deepOrange, hotAmber, plasma);
        col = mix(col, whiteCore, pow(ndotv, 2.2) * 0.65 * uCharge);
        float alpha = clamp((fresnel * 0.90 + plasma * 0.42) * uIntensity, 0.0, 1.0);
        gl_FragColor = vec4(col * (1.25 + 0.75 * uCharge), alpha);
      }
    `,
  });
  const shellMesh = new THREE.Mesh(shellGeo, shellMat);
  fxGroup.add(shellMesh);

  const ringGeo = new THREE.TorusGeometry(0.105, 0.0032, 8, 48);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0xff9a2e,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ringMat2 = ringMat1.clone();
  ringMat2.color.setHex(0xffc966);
  const ring1 = new THREE.Mesh(ringGeo, ringMat1);
  const ring2 = new THREE.Mesh(ringGeo, ringMat2);
  fxGroup.add(ring1, ring2);

  const shockGeo = new THREE.RingGeometry(0.06, 0.088, 36);
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xffa63d,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shockMesh = new THREE.Mesh(shockGeo, shockMat);
  fxGroup.add(shockMesh);

  const particleCount = 96;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const particles = Array.from({ length: particleCount }, (_, i) => {
    const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.5;
    const elev = (Math.random() - 0.5) * Math.PI;
    return {
      angle,
      elev,
      baseRadius: 0.07 + Math.random() * 0.14,
      speed: (2.2 + Math.random() * 3.4) * (i % 2 === 0 ? 1 : -1),
      phase: Math.random() * Math.PI * 2,
      burstDir: new THREE.Vector3(
        Math.cos(angle) * Math.cos(elev),
        Math.sin(elev) * 0.85 + 0.15,
        Math.sin(angle) * Math.cos(elev)
      ).normalize(),
      burstSpeed: 0.28 + Math.random() * 0.48,
      warmth: Math.random(),
    };
  });

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const pointsMat = new THREE.PointsMaterial({
    size: 0.044,
    map: sparkTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(pointsGeo, pointsMat);
  fxGroup.add(points);

  const pointLight = new THREE.PointLight(0xff7a18, 0, 2.8, 1.5);
  fxGroup.add(pointLight);

  return {
    fxGroup,
    haloSprite,
    haloMat,
    coreMesh,
    coreMat,
    shellMesh,
    shellUniforms,
    ring1,
    ring2,
    ringMat1,
    ringMat2,
    shockMesh,
    shockMat,
    points,
    pointsGeo,
    pointsMat,
    positions,
    colors,
    particles,
    pointLight,
    dispose() {
      fxGroup.removeFromParent();
      sparkTex.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellMat.dispose();
      ringGeo.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      haloMat.dispose();
    },
  };
}

function createPowerSurgeAnimation() {
  return {
    id: 'powerSurge',
    label: 'Power Surge / Summoning Energy',
    duration: 7.4,
    canPlay(rig) {
      return rig.capabilities.hasArms;
    },
    createState(rig) {
      const spearSide = rig.spear?.restSide || 'right';
      const freeSide = spearSide === 'right' ? 'left' : 'right';
      const freeArm = freeSide === 'left' ? rig.leftArm : rig.rightArm;
      const sideSign = freeSide === 'left' ? 1 : -1;

      rig.model.updateMatrixWorld(true);
      const getShoulderModelPos = (arm) => {
        if (arm?.upperArm) return rig.model.worldToLocal(arm.upperArm.getWorldPosition(new THREE.Vector3()));
        return new THREE.Vector3(sideSign * 0.32, 0.9, 0);
      };

      const sF = getShoulderModelPos(freeArm);
      const oppArm = freeSide === 'left' ? rig.rightArm : rig.leftArm;
      const sO = getShoulderModelPos(oppArm);
      const midX = (sF.x + sO.x) * 0.5;
      const armLen = freeArm?.rest?.upperLength || 0.44;

      const palmHandTargetModel = new THREE.Vector3(midX + sideSign * 0.16, sF.y - 0.08, sF.z + armLen * 0.88);

      return {
        freeArm,
        sideSign,
        palmHandTargetModel,
        fx: createPowerSurgeEffects(),
        time: 0,
      };
    },
    onEnter(rig, state) {
      rig.model.add(state.fx.fxGroup);
    },
    update(rig, state, t, dt, blend) {
      state.time += dt;
      const fx = state.fx;

      const raiseU = easeInOutCubic(clamp(t / 1.25, 0, 1)) * (1 - easeInOutCubic(clamp((t - 6.05) / 1.30, 0, 1)));
      const fingerOpenU = smoothstep(0.65, 1.40, t) * (1 - smoothstep(4.95, 5.25, t));
      const fingerCloseU = smoothstep(5.00, 5.45, t) * (1 - smoothstep(6.05, 6.75, t));

      const chargeBuild = smoothstep(1.30, 4.70, t) * (1 - smoothstep(5.05, 5.45, t));
      const collapseFlash = Math.exp(-Math.pow((t - 5.32) / 0.16, 2));
      const burstU = smoothstep(5.15, 5.35, t) * (1 - smoothstep(6.20, 6.90, t));
      const burstProgress = clamp((t - 5.20) / 1.45, 0, 1);

      if (rig.torso) {
        const rt = rig.restPoses.get(rig.torso);
        if (rt) {
          const twist = state.sideSign * -0.08 * raiseU;
          const lean = 0.03 * raiseU - 0.03 * collapseFlash;
          _q1.setFromEuler(_e1.set(lean, twist, 0)).multiply(rt.quaternion);
          rig.torso.quaternion.copy(rt.quaternion).slerp(_q1, blend);
          if (rig.legs) {
            const rl = rig.restPoses.get(rig.legs);
            if (rl) {
              _q2.setFromEuler(_e1.set(-lean * 0.85, -twist * 0.85, 0)).multiply(rl.quaternion);
              rig.legs.quaternion.copy(rl.quaternion).slerp(_q2, blend);
            }
          }
        }
      }

      if (rig.head) {
        const rh = rig.restPoses.get(rig.head);
        if (rh) {
          const lookOrb = smoothstep(2.95, 3.65, t) * (1 - smoothstep(5.15, 5.85, t));
          const pitch = 0.17 * lookOrb + 0.04 * raiseU;
          const yaw = state.sideSign * 0.18 * lookOrb;
          const roll = state.sideSign * -0.05 * lookOrb;
          _q1.setFromEuler(_e1.set(pitch, yaw, roll)).multiply(rh.quaternion);
          rig.head.quaternion.slerp(_q1, blend);
        }
      }

      if (state.freeArm?.upperArm) {
        const targetModel = state.palmHandTargetModel.clone();
        targetModel.y += Math.sin(t * 2.5) * 0.010 * raiseU;
        const targetWorld = rig.model.localToWorld(targetModel);
        solveArmIK(
          state.freeArm,
          targetWorld,
          new THREE.Vector3(state.sideSign * 0.5, -0.65, -0.5),
          rig.restPoses,
          raiseU * blend,
          0
        );

        orientHandToWorld(
          state.freeArm,
          rig.restPoses,
          new THREE.Vector3(state.sideSign * -0.30, 0.14, 0.94),
          new THREE.Vector3(0, 0.92, 0.39),
          raiseU * blend
        );

        const fingerAngle = -0.44 * fingerOpenU + 0.96 * fingerCloseU;
        applyFingerCurl(state.freeArm, rig.restPoses, fingerAngle, raiseU * blend);
      }

      rig.model.updateMatrixWorld(true);
      let orbModelPos = state.palmHandTargetModel.clone().add(new THREE.Vector3(0, 0.10, 0));
      if (state.freeArm?.hand && state.freeArm.rest?.palmOffsetLocal && state.freeArm.rest?.palmNormalLocal) {
        const handMat = state.freeArm.hand.matrixWorld;
        const palmWorld = state.freeArm.rest.palmOffsetLocal.clone().applyMatrix4(handMat);
        const palmNormalWorld = state.freeArm.rest.palmNormalLocal.clone().transformDirection(handMat).normalize();
        const orbWorld = palmWorld.addScaledVector(palmNormalWorld, 0.088);
        orbModelPos = rig.model.worldToLocal(orbWorld);
      }
      fx.fxGroup.position.copy(orbModelPos);

      const pulse = 0.88 + 0.12 * Math.sin(t * 11.5) + 0.08 * Math.sin(t * 19.0);
      const orbCollapse = 1 - smoothstep(5.05, 5.38, t);
      const orbScale = clamp(chargeBuild * orbCollapse, 0, 1.35) * (0.35 + 0.65 * easeOutBack(clamp((t - 1.5) / 1.5, 0, 1), 0.6)) * pulse;

      fx.coreMesh.scale.setScalar(Math.max(0.001, orbScale + collapseFlash * 0.6));
      fx.coreMat.opacity = clamp((chargeBuild * 0.92 + collapseFlash * 0.85) * blend, 0, 1);

      fx.shellMesh.scale.setScalar(Math.max(0.001, orbScale * (1 + collapseFlash * 0.35)));
      fx.shellUniforms.uTime.value = state.time;
      fx.shellUniforms.uCharge.value = clamp(chargeBuild + collapseFlash * 0.5, 0, 1.2);
      fx.shellUniforms.uIntensity.value = clamp((chargeBuild + collapseFlash * 0.8) * blend, 0, 1.2);

      fx.haloSprite.scale.setScalar(0.24 + 0.24 * orbScale + collapseFlash * 0.32);
      fx.haloMat.opacity = clamp((chargeBuild * 0.72 + collapseFlash * 0.90) * blend, 0, 1);

      const ringAlpha = clamp(chargeBuild * orbCollapse * 0.75 * blend, 0, 1);
      fx.ringMat1.opacity = ringAlpha;
      fx.ringMat2.opacity = ringAlpha * 0.85;
      fx.ring1.scale.setScalar(Math.max(0.001, 0.45 + 0.65 * orbScale));
      fx.ring2.scale.setScalar(Math.max(0.001, 0.38 + 0.58 * orbScale));
      fx.ring1.rotation.set(0.65 + t * 2.4, t * 3.1, 0.3);
      fx.ring2.rotation.set(-0.75 - t * 1.9, -t * 2.7, 0.9);

      if (t >= 5.18 && t <= 6.20) {
        const sw = clamp((t - 5.18) / 0.75, 0, 1);
        fx.shockMesh.scale.setScalar(0.6 + sw * 4.2);
        fx.shockMesh.lookAt(rig.model.worldToLocal(new THREE.Vector3(0, 0, 10)));
        fx.shockMat.opacity = clamp((1 - sw) * 0.85 * blend, 0, 1);
      } else {
        fx.shockMat.opacity = 0;
      }

      fx.pointLight.intensity = clamp((chargeBuild * 2.2 * pulse + collapseFlash * 4.5) * blend, 0, 5.5);

      const gatherPhase = smoothstep(0.90, 2.50, t);
      const particleVis = clamp(
        (smoothstep(0.90, 1.50, t) * (1 - smoothstep(5.05, 5.20, t)) + burstU) * blend,
        0,
        1
      );
      fx.pointsMat.opacity = particleVis * 0.95;

      const posAttr = fx.pointsGeo.attributes.position;
      const colAttr = fx.pointsGeo.attributes.color;
      for (let i = 0; i < fx.particles.length; i++) {
        const p = fx.particles[i];
        let px, py, pz;

        if (t < 5.18) {
          const radius = THREE.MathUtils.lerp(p.baseRadius * 1.65, p.baseRadius * 0.68, gatherPhase) * (0.85 + 0.15 * Math.sin(t * 4.0 + p.phase));
          const ang = p.angle + t * p.speed * (0.65 + 0.95 * chargeBuild);
          const elev = p.elev + Math.sin(t * 2.2 + p.phase) * 0.35;
          px = Math.cos(ang) * Math.cos(elev) * radius;
          py = Math.sin(elev) * radius + (1 - gatherPhase) * -0.03;
          pz = Math.sin(ang) * Math.cos(elev) * radius;
        } else {
          const dist = p.burstSpeed * (1 - Math.pow(1 - burstProgress, 2.2));
          px = p.burstDir.x * dist;
          py = p.burstDir.y * dist + burstProgress * 0.08;
          pz = p.burstDir.z * dist;
        }

        fx.positions[i * 3] = px;
        fx.positions[i * 3 + 1] = py;
        fx.positions[i * 3 + 2] = pz;

        const hot = p.warmth * (0.4 + 0.6 * chargeBuild + collapseFlash * 0.5);
        fx.colors[i * 3] = 1.0;
        fx.colors[i * 3 + 1] = clamp(0.32 + hot * 0.52, 0, 1);
        fx.colors[i * 3 + 2] = clamp(0.03 + hot * 0.38, 0, 1);
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    },
    onExit(rig, state) {
      state.fx?.dispose();
    },
  };
}

/* ============================================================================
 * Priority-Aware Random Animation Controller (7 Animations)
 * ========================================================================== */

export class ValhallaAnimationController {
  constructor(options = {}) {
    this.options = {
      minIntervalMs: 30000,
      maxIntervalMs: 90000,
      isSoftwareGl: Boolean(options.isSoftwareGl),
      enableAutoRandom: options.enableAutoRandom !== false,
      fitOnInit: options.fitOnInit !== false,
      fitOptions: options.fitOptions || {},
      ...options,
    };

    this.rig = null;
    this.faceDisplay = null;
    this.modelGroup = null;
    this.requestRender = null;
    this.gltfAnimations = [];
    this.mixer = null;
    this.gltfActions = [];

    this.animations = new Map();
    this.registerAnimation(createSpearSpinAnimation());
    this.registerAnimation(createSurprisedReactionAnimation());
    this.registerAnimation(createCodingModeAnimation());
    this.registerAnimation(createDeepThinkingAnimation());
    this.registerAnimation(createVikingLaughAnimation());
    this.registerAnimation(createCombatReadyAnimation());
    this.registerAnimation(createPowerSurgeAnimation());

    this.state = 'IDLE';
    this.activeAnim = null;
    this.activeAnimState = null;
    this.elapsed = 0;
    this.blendWeight = 0;
    this.interruptFade = 0.35;
    this.interruptProgress = 0;
    this.lastAnimationId = null;

    this.priorityFlags = {
      thinking: false,
      chatOpen: false,
      modalOpen: false,
      orbiting: false,
      hidden: typeof document !== 'undefined' && document.visibilityState === 'hidden',
    };

    this.nextTriggerMs = this._rollNextDelay();
    this._onVisibilityChange = () => {
      this.setPriorityState('hidden', document.visibilityState === 'hidden');
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this._onVisibilityChange);
    }
  }

  registerAnimation(animDef) {
    if (!animDef?.id) throw new Error('Animation definition requires a unique id.');
    this.animations.set(animDef.id, animDef);
    return this;
  }

  init(model, gltf, context = {}) {
    this.modelGroup = context.modelGroup || null;
    this.requestRender = context.requestRender || null;

    if (this.options.fitOnInit) {
      fitModelToFrame(model, context.camera || null, {
        controls: context.controls || null,
        container: context.modelGroup || null,
        ...this.options.fitOptions,
      });
    }

    this.rig = inspectValhallaRig(model, gltf, {
      headGroup: context.headGroup,
      neckGroup: context.neckGroup,
    });
    this.faceDisplay = new HolographicFaceDisplay(this.rig);

    this.gltfAnimations = gltf?.animations || [];
    if (this.gltfAnimations.length > 0) {
      this.mixer = new THREE.AnimationMixer(model);
      this.gltfActions = this.gltfAnimations.map((clip) => {
        const action = this.mixer.clipAction(clip);
        action.play();
        return action;
      });
    } else {
      this.mixer = null;
      this.gltfActions = [];
    }
  }

  _rollNextDelay() {
    const { minIntervalMs, maxIntervalMs } = this.options;
    return minIntervalMs + Math.random() * Math.max(0, maxIntervalMs - minIntervalMs);
  }

  setPriorityState(flag, value) {
    const prev = this.priorityFlags[flag];
    this.priorityFlags[flag] = Boolean(value);

    const highPriorityActive = this.priorityFlags.thinking || this.priorityFlags.chatOpen || this.priorityFlags.modalOpen;
    if (highPriorityActive && !prev) {
      if (this.state === 'PERFORMING') {
        this.interrupt(0.32);
      }
      this.nextTriggerMs = this._rollNextDelay();
    }
  }

  isSchedulingBlocked() {
    return (
      !this.options.enableAutoRandom ||
      this.priorityFlags.thinking ||
      this.priorityFlags.chatOpen ||
      this.priorityFlags.modalOpen ||
      this.priorityFlags.orbiting ||
      this.priorityFlags.hidden
    );
  }

  isPerforming() {
    return this.state !== 'IDLE';
  }

  isControllingRoot() {
    return this.state !== 'IDLE' && !this.rig?.torso;
  }

  needsContinuousRender() {
    return this.state !== 'IDLE' || this.gltfActions.length > 0;
  }

  getHeadTrackingWeight() {
    return clamp(1 - this.blendWeight, 0, 1);
  }

  play(id, { force = false } = {}) {
    if (!this.rig) return false;
    const anim = this.animations.get(id);
    if (!anim || !anim.canPlay(this.rig)) return false;
    if (this.state !== 'IDLE' && !force) return false;
    if (this.state !== 'IDLE' && force) this.stopImmediate();

    this.activeAnim = anim;
    this.activeAnimState = anim.createState ? anim.createState(this.rig) : {};
    this.elapsed = 0;
    this.blendWeight = 0;
    this.state = 'PERFORMING';
    this.lastAnimationId = anim.id;

    anim.onEnter?.(this.rig, this.activeAnimState, {
      faceDisplay: this.faceDisplay,
      modelGroup: this.modelGroup,
    });

    if (this.options.isSoftwareGl && this.requestRender) this.requestRender();
    return true;
  }

  playRandom() {
    if (!this.rig || this.state !== 'IDLE') return false;
    const eligible = [...this.animations.values()].filter((a) => a.canPlay(this.rig));
    if (!eligible.length) return false;

    const pool = eligible.length > 1 ? eligible.filter((a) => a.id !== this.lastAnimationId) : eligible;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return this.play(picked.id);
  }

  interrupt(fadeDurationSec = 0.35) {
    if (this.state !== 'PERFORMING') return;
    this.state = 'BLENDING_OUT';
    this.interruptFade = Math.max(0.12, fadeDurationSec);
    this.interruptProgress = 0;
  }

  stopImmediate() {
    if (this.activeAnim) {
      this.activeAnim.onExit?.(this.rig, this.activeAnimState, {
        faceDisplay: this.faceDisplay,
        modelGroup: this.modelGroup,
      });
    }
    this._restoreAllRestPoses();
    this.activeAnim = null;
    this.activeAnimState = null;
    this.blendWeight = 0;
    this.elapsed = 0;
    this.state = 'IDLE';
  }

  _restoreAllRestPoses() {
    if (!this.rig) return;
    for (const [node, rest] of this.rig.restPoses.entries()) {
      if (node !== this.rig.head && node !== this.rig.neck) {
        node.position.copy(rest.position);
        node.quaternion.copy(rest.quaternion);
        node.scale.copy(rest.scale);
      } else {
        node.scale.copy(rest.scale);
      }
    }
    for (const list of Object.values(this.rig.morphBindings)) {
      for (const m of list) m.mesh.morphTargetInfluences[m.index] = 0;
    }
    this.faceDisplay?.update(0, 0, 0, 0, 0);
  }

  update(dt) {
    if (!this.rig) return;

    if (this.mixer) {
      this.mixer.update(dt);
    }

    if (this.state === 'IDLE') {
      if (!this.isSchedulingBlocked()) {
        this.nextTriggerMs -= dt * 1000;
        if (this.nextTriggerMs <= 0) {
          this.nextTriggerMs = this._rollNextDelay();
          this.playRandom();
        }
      }
      return;
    }

    const anim = this.activeAnim;
    const dur = anim.duration || 5.0;

    if (this.state === 'PERFORMING') {
      this.elapsed += dt;
      const enterBlend = smoothstep(0.0, 0.45, this.elapsed);
      const exitBlend = 1 - smoothstep(dur - 0.55, dur, this.elapsed);
      this.blendWeight = clamp(enterBlend * exitBlend, 0, 1);

      anim.update(this.rig, this.activeAnimState, Math.min(this.elapsed, dur), dt, this.blendWeight, {
        faceDisplay: this.faceDisplay,
        modelGroup: this.modelGroup,
      });

      if (this.elapsed >= dur) {
        this.stopImmediate();
        this.nextTriggerMs = this._rollNextDelay();
      }
    } else if (this.state === 'BLENDING_OUT') {
      this.interruptProgress += dt / this.interruptFade;
      const outFactor = 1 - easeInOutCubic(this.interruptProgress);
      this.blendWeight = clamp(outFactor, 0, 1);

      anim.update(this.rig, this.activeAnimState, this.elapsed, dt, this.blendWeight, {
        faceDisplay: this.faceDisplay,
        modelGroup: this.modelGroup,
      });

      if (this.interruptProgress >= 1) {
        this.stopImmediate();
        this.nextTriggerMs = this._rollNextDelay();
      }
    }
  }

  destroy() {
    this.stopImmediate();
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer = null;
    }
    this.gltfActions = [];
    this.faceDisplay?.dispose();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
  }
}
