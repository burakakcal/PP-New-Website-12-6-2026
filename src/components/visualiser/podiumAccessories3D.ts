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

  // Lower rigid stem
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.007, 0.06, 16), stemMat);
  lower.position.set(0, 0.05, 0);
  lower.castShadow = true;
  group.add(lower);

  // Lower gooseneck flexible joint
  const lowerFlex = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 16), flexMat);
  lowerFlex.position.set(0, 0.1, 0.01);
  lowerFlex.rotation.x = 0.2;
  lowerFlex.castShadow = true;
  group.add(lowerFlex);

  // Middle rigid stem
  const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.09, 16), stemMat);
  mid.position.set(0, 0.17, 0.025);
  mid.rotation.x = 0.2;
  mid.castShadow = true;
  group.add(mid);

  // Upper flexible bend toward presenter (+Z)
  const upperFlex = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.045, 16), flexMat);
  upperFlex.position.set(0, 0.23, 0.046);
  upperFlex.rotation.x = 0.45;
  upperFlex.castShadow = true;
  group.add(upperFlex);

  // Capsule base + status ring
  const capBase = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.006, 0.02, 16), stemMat);
  capBase.position.set(0, 0.26, 0.06);
  capBase.rotation.x = 0.45;
  group.add(capBase);

  const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.0082, 0.0012, 8, 20), ringMat);
  ledRing.position.set(0, 0.268, 0.064);
  ledRing.rotation.x = Math.PI / 2 + 0.45;
  group.add(ledRing);

  // Matte foam windscreen
  const foam = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 12, 16), foamMat);
  foam.position.set(0, 0.292, 0.075);
  foam.rotation.x = 0.45;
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

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#191b22', roughness: 0.55, metalness: 0.45 });
  const ledMat = new THREE.MeshBasicMaterial({ color: '#fff8e1' });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.03, 18), bodyMat);
  base.position.set(0, 0.015, 0);
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.42, 16), bodyMat);
  stem.position.set(0, 0.22, 0.03);
  stem.rotation.x = 0.14;
  stem.castShadow = true;
  group.add(stem);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 0.11), bodyMat);
  hood.position.set(0, 0.42, 0.1);
  hood.rotation.x = -0.82;
  hood.castShadow = true;
  group.add(hood);

  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.016, 0.075), ledMat);
  strip.position.set(0, 0.398, 0.115);
  strip.rotation.x = -0.82;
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
  const bracketMat = new THREE.MeshStandardMaterial({ color: '#8f9aa8', roughness: 0.3, metalness: 0.85 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.85), surfaceMat);
  top.position.set(dir * 0.48, 0, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), bracketMat);
  brace.position.set(dir * 0.25, -0.22, 0);
  brace.rotation.z = dir * 0.72;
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
