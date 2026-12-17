import * as THREE from 'three';

/**
 * Modular 3D accessory mesh builders adapted from Podium Pros Prototype
 * (AudiotechnicaGooseneck, XLRBaseOnly, SennheiserMic, SennheiserReceiver,
 * LED Reading Light, Power/AV Grommet, Side Folding Shelf, Cup Holder, Locking Rear Door).
 */

export function createXLRBaseOnly(): THREE.Group {
  const group = new THREE.Group();
  group.scale.setScalar(2.0);

  const darkMat = new THREE.MeshStandardMaterial({ color: '#22242a', roughness: 0.78, metalness: 0.18 });
  const recessMat = new THREE.MeshStandardMaterial({ color: '#111216', roughness: 0.88 });
  const blockMat = new THREE.MeshStandardMaterial({ color: '#1b1d22', roughness: 0.68 });
  const silverMat = new THREE.MeshStandardMaterial({ color: '#d8dee6', roughness: 0.25, metalness: 0.85 });
  const screwMat = new THREE.MeshStandardMaterial({ color: '#555b66', roughness: 0.4, metalness: 0.65 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.08), darkMat);
  base.position.set(0, 0.005, 0);
  base.castShadow = true;
  group.add(base);

  const recess = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.002, 24), recessMat);
  recess.position.set(0, 0.011, 0);
  group.add(recess);

  const xlr = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.01, 0.028), blockMat);
  xlr.position.set(0, 0.015, 0);
  group.add(xlr);

  const tab = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.008, 0.002), silverMat);
  tab.position.set(0, 0.022, -0.012);
  tab.rotation.x = 0.2;
  group.add(tab);

  const screwGeo = new THREE.CylinderGeometry(0.002, 0.002, 0.001, 12);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const screw = new THREE.Mesh(screwGeo, screwMat);
      screw.position.set(x * 0.032, 0.011, z * 0.032);
      group.add(screw);
    }
  }

  return group;
}

export function createAudiotechnicaGooseneck(): THREE.Group {
  const group = createXLRBaseOnly();

  const stemMat = new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.72, metalness: 0.35 });
  const flexMat = new THREE.MeshStandardMaterial({ color: '#242730', roughness: 0.82, metalness: 0.25 });
  const foamMat = new THREE.MeshStandardMaterial({ color: '#1c1d21', roughness: 0.96, metalness: 0.02 });
  const ringMat = new THREE.MeshStandardMaterial({ color: '#2490E3', emissive: '#136EB4', emissiveIntensity: 0.5, roughness: 0.3 });

  // Calibrated to real Audio-Technica 14.37"–18.9" gooseneck mic (group scale = 2.0 => ~1.52 units = 15.2" tall)
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.14, 16), stemMat);
  lower.position.set(0, 0.085, 0);
  lower.castShadow = true;
  group.add(lower);

  const lowerFlex = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.12, 16), flexMat);
  lowerFlex.position.set(0, 0.205, 0.015);
  lowerFlex.rotation.x = 0.22;
  lowerFlex.castShadow = true;
  group.add(lowerFlex);

  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0052, 0.26, 16), stemMat);
  mid.position.set(0, 0.385, 0.058);
  mid.rotation.x = 0.22;
  mid.castShadow = true;
  group.add(mid);

  const upperFlex = new THREE.Mesh(new THREE.CylinderGeometry(0.0058, 0.0058, 0.11, 16), flexMat);
  upperFlex.position.set(0, 0.55, 0.112);
  upperFlex.rotation.x = 0.52;
  upperFlex.castShadow = true;
  group.add(upperFlex);

  const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0058, 0.035, 16), stemMat);
  capBase.position.set(0, 0.61, 0.148);
  capBase.rotation.x = 0.56;
  group.add(capBase);

  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.0078, 0.0012, 8, 20), ringMat);
  ledRing.position.set(0, 0.625, 0.158);
  ledRing.rotation.x = Math.PI / 2 + 0.56;
  group.add(ledRing);

  // Matte foam windscreen (real AT foam windscreen proportions)
  const foam = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.042, 12, 16), foamMat);
  foam.position.set(0, 0.665, 0.184);
  foam.rotation.x = 0.56;
  foam.castShadow = true;
  group.add(foam);

  return group;
}

export function createSennheiserMic(): THREE.Group {
  const group = new THREE.Group();
  group.scale.setScalar(2.4);

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#202228', roughness: 0.65, metalness: 0.28 });
  const grilleMat = new THREE.MeshStandardMaterial({ color: '#181a1f', roughness: 0.85, metalness: 0.3 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#c8d0db', roughness: 0.2, metalness: 0.9 });
  const lcdMat = new THREE.MeshBasicMaterial({ color: '#a3e635' });

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.14, 24), bodyMat);
  lower.position.set(0, -0.04, 0);
  lower.castShadow = true;
  group.add(lower);

  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.04, 24), bodyMat);
  mid.position.set(0, 0.04, 0);
  group.add(mid);

  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.008, 0.012), lcdMat);
  lcd.position.set(0, 0.04, 0.021);
  group.add(lcd);

  const headBase = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.02, 24), grilleMat);
  headBase.position.set(0, 0.07, 0);
  group.add(headBase);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.025, 20, 20), grilleMat);
  head.position.set(0, 0.098, 0);
  head.castShadow = true;
  group.add(head);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0255, 0.0014, 10, 24), chromeMat);
  ring.position.set(0, 0.09, 0);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  return group;
}

export function createSennheiserReceiver(): THREE.Group {
  const group = new THREE.Group();
  group.scale.setScalar(2.3);

  const boxMat = new THREE.MeshStandardMaterial({ color: '#14161b', roughness: 0.6, metalness: 0.35 });
  const lcdMat = new THREE.MeshBasicMaterial({ color: '#4ade80' });
  const redMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const antMat = new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.5 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.17), boxMat);
  chassis.position.set(0, 0.028, 0);
  chassis.castShadow = true;
  group.add(chassis);

  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.018), lcdMat);
  lcd.position.set(-0.02, 0.028, 0.086);
  group.add(lcd);

  const powerLed = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.003, 12), redMat);
  powerLed.position.set(0.11, 0.028, 0.086);
  powerLed.rotation.x = Math.PI / 2;
  group.add(powerLed);

  for (const side of [-1, 1]) {
    const antGroup = new THREE.Group();
    antGroup.position.set(side * 0.12, 0.055, -0.065);
    antGroup.rotation.set(0.42, 0, side * 0.25);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.004, 0.12, 12), antMat);
    ant.position.set(0, 0.06, 0);
    antGroup.add(ant);
    group.add(antGroup);
  }

  return group;
}

export function createLedReadingLight(): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#191b22', roughness: 0.52, metalness: 0.48 });
  const bncChromeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.28, metalness: 0.85 });
  const ledMat = new THREE.MeshBasicMaterial({ color: '#fff8e1' });

  // Authentic BNC connector base + 12" curved gooseneck reading light
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.036, 18), bncChromeMat);
  base.position.set(0, 0.018, 0);
  group.add(base);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.03, 0),
    new THREE.Vector3(0, 0.42, 0.03),
    new THREE.Vector3(0, 0.78, 0.16),
    new THREE.Vector3(0, 0.92, 0.42),
  ]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.016, 12, false), bodyMat);
  stem.castShadow = true;
  group.add(stem);

  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.34, 16), bodyMat);
  hood.rotation.x = Math.PI / 2 + 0.35;
  hood.position.set(0, 0.9, 0.56);
  hood.castShadow = true;
  group.add(hood);

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.26), ledMat);
  strip.position.set(0, 0.882, 0.56);
  strip.rotation.x = 0.35;
  group.add(strip);

  return group;
}

export function createPowerAvModule(): THREE.Group {
  const group = new THREE.Group();
  const bezelMat = new THREE.MeshStandardMaterial({ color: '#1b1d23', roughness: 0.4, metalness: 0.6 });
  const portMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#136EB4', emissiveIntensity: 0.4 });
  const socketMat = new THREE.MeshStandardMaterial({ color: '#0d0e12', roughness: 0.9 });

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.024, 0.18), bezelMat);
  plate.position.set(0, 0.012, 0);
  group.add(plate);

  // Two AC outlets
  for (const ox of [-0.11, -0.02]) {
    const outlet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.01, 0.08), socketMat);
    outlet.position.set(ox, 0.022, 0);
    group.add(outlet);
  }
  // USB-C / HDMI glowing indicator strip
  const usb = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.05), portMat);
  usb.position.set(0.1, 0.022, 0);
  group.add(usb);

  return group;
}

export function createSideFoldingShelf(side: 'left' | 'right', surfaceMat: THREE.Material): THREE.Group {
  const dir = side === 'right' ? 1 : -1;
  const group = new THREE.Group();
  const bracketMat = new THREE.MeshStandardMaterial({ color: '#9ca7b5', roughness: 0.28, metalness: 0.85 });

  // Exact 13" W x 10" D (1.30 x 1.00) laptop shelf surface per H2W Media & Components CAD specs
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 1.0), surfaceMat);
  top.position.set(dir * 0.66, 0, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const wallPlate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.22), bracketMat);
  wallPlate.position.set(dir * 0.02, -0.22, 0);
  group.add(wallPlate);

  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.68, 0.055), bracketMat);
  brace.position.set(dir * 0.34, -0.24, 0);
  brace.rotation.z = dir * 0.82;
  brace.castShadow = true;
  group.add(brace);

  return group;
}

export function createCupHolder(): THREE.Group {
  const group = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#d0d7e2', roughness: 0.2, metalness: 0.92 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#14161a', roughness: 0.8 });

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 12, 24), chromeMat);
  rim.rotation.x = Math.PI / 2;
  group.add(rim);

  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.115, 0.14, 24, 1, true), darkMat);
  cup.position.set(0, -0.07, 0);
  group.add(cup);

  return group;
}
