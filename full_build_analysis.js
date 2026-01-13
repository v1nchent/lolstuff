const fs = require('fs');

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║        YUNARA COMPLETE BUILD PATH ANALYSIS (7 SLOTS)          ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

// ============================================================================
// CORE MECHANICS
// ============================================================================

const level = 18; // Full build analysis
const baseAD = 55 + (2.5 * (level - 1)); // 97.5 AD at 18
const baseAS = 0.65;
const levelBonusAS = 0.02 * (level - 1); // 0.34 at 18

// Attack speed cap
const calcAS = (bonusAS) => Math.min(baseAS * (1 + bonusAS), 2.5);

// Crit multiplier (IE adds 0.30)
const getCritMult = (hasIE) => hasIE ? 2.30 : 2.00;

// Yunara Passive: Crits deal bonus magic damage = (10% + 10% per 100 AP) of crit damage
const calcPassive = (ad, critMult, ap) => (ad * critMult) * (0.10 + ap / 1000);

// Q on-hit during R (active): 50 + 40% AP
const calcQOnHit = (ap) => 50 + (ap * 0.40);

// Arc of Ruin: 480 + 120% bonus AD + 75% AP (at rank 3 R)
const calcArcOfRuin = (bonusAD, ap) => 480 + (bonusAD * 1.20) + (ap * 0.75);

// Nashor's on-hit: 15 + 20% AP
const calcNashorOnHit = (ap) => 15 + (ap * 0.20);

// ============================================================================
// SHADOWFLAME MECHANIC (THE KEY INTERACTION)
// ============================================================================
// Shadowflame: Magic damage crits below 40% HP for 20% increased damage
// BUT with IE, crit damage is 230%, so the "20% increase" becomes 20% * 2.3 = 46%?
// Actually: The magic damage itself crits at your crit multiplier
// So 100 magic damage with IE = 100 * 1.20 * 2.30 = 276 damage (not 120)
// This is MASSIVE for hybrid builds

const calcShadowflameCrit = (magicDmg, hasIE) => {
  // Shadowflame makes magic damage "crit" at 20% bonus, but IE amplifies crit damage
  // The interaction: base * 1.20 if no IE, base * 1.20 * (critMult/2.0) with IE
  // This effectively means IE adds 15% more to the Shadowflame crit (2.3/2.0 = 1.15)
  if (hasIE) {
    return magicDmg * 1.20 * 1.15; // 38% increase with IE
  }
  return magicDmg * 1.20; // 20% increase without IE
};

console.log('=== SHADOWFLAME + IE INTERACTION ===');
console.log('');
console.log('Normal Shadowflame crit (below 40% HP): +20% magic damage');
console.log('With IE: The crit bonus scales with your crit multiplier');
console.log('  IE crit mult: 2.30 / 2.00 base = 1.15x amplifier');
console.log('  Effective Shadowflame crit: 20% * 1.15 = 23% ... or is it 20% + 30% = 50%?');
console.log('');
console.log('Let me model both interpretations:');
console.log('  Conservative (multiplicative): 100 dmg → 138 dmg (+38%)');
console.log('  Aggressive (additive crit amp): 100 dmg → 150 dmg (+50%)');
console.log('');
console.log('Using conservative estimate for calculations...');
console.log('');

// ============================================================================
// BUILD DEFINITIONS (6 items + boots)
// ============================================================================

const builds = [
  // === PURE CRIT PATH ===
  {
    name: 'PURE CRIT',
    description: 'Maximum physical DPS, armor pen focused',
    items: ['Yun Tal', 'Fiendhunter', 'IE', 'LDR', 'BT', 'Navori'],
    boots: "Berserker's",
    ad: baseAD + 50 + 75 + 35 + 80, // Yun Tal + IE + LDR + BT
    bonusAD: 50 + 75 + 35 + 80,
    ap: 0,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.40 + 0.25, // Yun Tal + Fiendhunter + Navori + boots
    critChance: 1.00, // capped
    hasIE: true,
    armorPen: 0.35,
    lifesteal: 0.15,
    gold: 3100 + 2650 + 3500 + 3300 + 3400 + 2650 + 1100,
    strengths: ['Highest physical burst', 'Armor pen vs tanks', 'Sustain from BT'],
    weaknesses: ['Single damage type (armor counters)', 'Lower AS', 'Passive underutilized']
  },

  // === STANDARD HYBRID ===
  {
    name: 'STANDARD HYBRID',
    description: 'Balanced AD/AP, high sustained DPS',
    items: ['Yun Tal', 'Fiendhunter', 'IE', 'Nashor', 'Rabadon', 'LDR'],
    boots: "Berserker's",
    ad: baseAD + 50 + 75 + 35, // Yun Tal + IE + LDR
    bonusAD: 50 + 75 + 35,
    ap: Math.floor((80 + 130) * 1.30), // Nashor + Rabadon * 1.3
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.25, // Yun Tal + Fiendhunter + Nashor + boots
    critChance: 0.75,
    hasIE: true,
    armorPen: 0.35,
    gold: 3100 + 2650 + 3500 + 2900 + 3500 + 3300 + 1100,
    strengths: ['Mixed damage', 'High AS (2.04+)', 'Massive passive damage', 'Strong Arc of Ruin'],
    weaknesses: ['75% crit (some variance)', 'No sustain', 'Expensive']
  },

  // === SHADOWFLAME HYBRID ===
  {
    name: 'SHADOWFLAME HYBRID',
    description: 'Execute-focused, magic damage crits',
    items: ['Yun Tal', 'Fiendhunter', 'IE', 'Nashor', 'Shadowflame', 'Rabadon'],
    boots: "Berserker's",
    ad: baseAD + 50 + 75, // Yun Tal + IE
    bonusAD: 50 + 75,
    ap: Math.floor((80 + 110 + 130) * 1.30), // Nashor + Shadowflame + Rabadon * 1.3
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.25,
    critChance: 0.75,
    hasIE: true,
    magicPen: 15,
    hasShadowflame: true,
    gold: 3100 + 2650 + 3500 + 2900 + 3200 + 3500 + 1100,
    strengths: ['Insane execute damage', 'Magic pen + crit interaction', 'Highest magic DPS'],
    weaknesses: ['No armor pen', 'Conditional (below 40% HP)', 'No sustain']
  },

  // === AP-HEAVY HYBRID ===
  {
    name: 'AP-HEAVY HYBRID',
    description: 'Maximum passive scaling, magic focused',
    items: ['Fiendhunter', 'IE', 'Nashor', 'Rabadon', 'Shadowflame', 'Lich Bane'],
    boots: "Sorcerer's",
    ad: baseAD + 75, // IE only
    bonusAD: 75,
    ap: Math.floor((80 + 110 + 130 + 100) * 1.30), // All AP items * Rabadon
    bonusAS: levelBonusAS + 0.40 + 0.50, // Fiendhunter + Nashor (no Yun Tal)
    critChance: 0.50, // Fiendhunter + IE
    hasIE: true,
    magicPen: 15 + 12, // Shadowflame + Sorc shoes
    hasShadowflame: true,
    hasLichBane: true,
    gold: 2650 + 3500 + 2900 + 3500 + 3200 + 2900 + 1100,
    strengths: ['Highest AP (546!)', 'Massive passive %', 'Strong poke with W', 'Lich Bane burst'],
    weaknesses: ['Lower crit chance', 'Less AD for physical', 'Lower AS']
  },

  // === ON-HIT HYBRID ===
  {
    name: 'ON-HIT HYBRID',
    description: 'Maximum attack speed, on-hit stacking',
    items: ['Yun Tal', 'Fiendhunter', 'Nashor', 'Terminus', 'Wit\'s End', 'BotRK'],
    boots: "Berserker's",
    ad: baseAD + 50 + 30 + 40, // Yun Tal + Terminus + BotRK
    bonusAD: 50 + 30 + 40,
    ap: 80, // Nashor only
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.35 + 0.50 + 0.25 + 0.25, // All AS items + boots
    critChance: 0.50, // Yun Tal stacks + Fiendhunter
    hasIE: false,
    hasTerminus: true,
    hasWitsEnd: true,
    hasBotRK: true,
    gold: 3100 + 2650 + 2900 + 3000 + 2800 + 3200 + 1100,
    strengths: ['Highest AS (capped)', 'Shreds tanks', 'Mixed pen from Terminus', 'Sustain from BotRK'],
    weaknesses: ['No IE (crits at 200%)', 'Lower burst', 'Passive less effective']
  },

  // === BURST ASSASSIN ===
  {
    name: 'BURST ASSASSIN',
    description: 'Maximum burst on R cast, cooldown focused',
    items: ['Yun Tal', 'Fiendhunter', 'IE', 'Collector', 'Axiom Arc', 'Shadowflame'],
    boots: "Berserker's",
    ad: baseAD + 50 + 75 + 50 + 55, // Yun Tal + IE + Collector + Axiom
    bonusAD: 50 + 75 + 50 + 55,
    ap: 110, // Shadowflame only
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.25,
    critChance: 1.00,
    hasIE: true,
    lethality: 10 + 18, // Collector + Axiom
    hasShadowflame: true,
    hasAxiomArc: true,
    gold: 3100 + 2650 + 3500 + 3000 + 2750 + 3200 + 1100,
    strengths: ['Highest burst', 'Execute with Collector', 'Ult refund on kills', 'Snowball potential'],
    weaknesses: ['Lower sustained DPS', 'Falls off vs tanks', 'Needs resets']
  }
];

// ============================================================================
// DAMAGE CALCULATIONS
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                    FULL BUILD COMPARISONS                      ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

const results = builds.map(build => {
  const critMult = getCritMult(build.hasIE);
  const effectiveAS = calcAS(build.bonusAS + 0.60); // +60% from Q during R

  // Per-auto damage components
  const physicalCrit = build.ad * critMult;
  const physicalAvg = build.ad * (1 + build.critChance * (critMult - 1));

  const passivePerCrit = calcPassive(build.ad, critMult, build.ap);
  const passiveAvg = build.critChance * passivePerCrit;

  const qOnHit = calcQOnHit(build.ap);
  const nashorOnHit = build.ap >= 80 ? calcNashorOnHit(build.ap) : 0;

  // On-hit items
  let extraOnHit = 0;
  if (build.hasTerminus) extraOnHit += 30; // Terminus magic on-hit
  if (build.hasWitsEnd) extraOnHit += 80; // Wit's End on-hit (scales with level)
  if (build.hasBotRK) extraOnHit += 100; // BotRK average

  // Lich Bane (every ~4 autos)
  const lichBanePerAuto = build.hasLichBane ? (75 + build.ap * 0.5) / 4 : 0;

  // Total magic damage per auto
  const magicPerAuto = qOnHit + nashorOnHit + extraOnHit + lichBanePerAuto;

  // Shadowflame execute (below 40% HP)
  let magicPerAutoExecute = magicPerAuto;
  let passiveExecute = passiveAvg;
  if (build.hasShadowflame) {
    // All magic damage gets the crit bonus below 40%
    magicPerAutoExecute = calcShadowflameCrit(magicPerAuto, build.hasIE);
    passiveExecute = build.critChance * calcShadowflameCrit(passivePerCrit, build.hasIE);
  }

  // Total per-auto
  const totalPerAuto = physicalAvg + passiveAvg + magicPerAuto;
  const totalPerAutoExecute = physicalAvg + passiveExecute + magicPerAutoExecute;

  // DPS
  const dps = effectiveAS * totalPerAuto;
  const dpsExecute = effectiveAS * totalPerAutoExecute;

  // Arc of Ruin
  const arcDmg = calcArcOfRuin(build.bonusAD, build.ap);
  const arcDmgExecute = build.hasShadowflame ? calcShadowflameCrit(arcDmg, build.hasIE) : arcDmg;

  // Burst (3 Fiendhunter autos + Arc of Ruin)
  const burstPhys = 3 * physicalCrit;
  const burstPassive = 3 * passivePerCrit;
  const burstMagic = 3 * magicPerAuto;
  const burstTrue = build.critChance * 3 * physicalCrit * 0.10; // Fiendhunter true damage
  const totalBurst = burstPhys + burstPassive + burstMagic + burstTrue + arcDmg;

  // Execute burst
  let totalBurstExecute = totalBurst;
  if (build.hasShadowflame) {
    const burstPassiveExec = 3 * calcShadowflameCrit(passivePerCrit, build.hasIE);
    const burstMagicExec = 3 * calcShadowflameCrit(magicPerAuto, build.hasIE);
    totalBurstExecute = burstPhys + burstPassiveExec + burstMagicExec + burstTrue + arcDmgExecute;
  }

  return {
    ...build,
    effectiveAS,
    physicalCrit,
    passivePerCrit,
    passivePercent: (0.10 + build.ap / 1000) * 100,
    qOnHit,
    nashorOnHit,
    magicPerAuto,
    totalPerAuto,
    totalPerAutoExecute,
    dps,
    dpsExecute,
    arcDmg,
    arcDmgExecute,
    totalBurst,
    totalBurstExecute,
    goldEfficiency: dps / (build.gold / 1000)
  };
});

// Sort by DPS for comparison
const sortedByDPS = [...results].sort((a, b) => b.dps - a.dps);

// ============================================================================
// OUTPUT
// ============================================================================

results.forEach((r, i) => {
  console.log(`${'═'.repeat(66)}`);
  console.log(`BUILD ${i + 1}: ${r.name}`);
  console.log(`${'─'.repeat(66)}`);
  console.log(`${r.description}`);
  console.log(`Items: ${r.items.join(' + ')}`);
  console.log(`Boots: ${r.boots}`);
  console.log(`Gold: ${r.gold.toLocaleString()}`);
  console.log('');
  console.log(`STATS: ${r.ad.toFixed(0)} AD | ${r.ap} AP | ${(r.critChance*100)}% Crit | ${r.effectiveAS.toFixed(2)} AS`);
  console.log('');
  console.log('DAMAGE PER CRIT AUTO:');
  console.log(`  Physical:      ${r.physicalCrit.toFixed(0)}`);
  console.log(`  Passive:       ${r.passivePerCrit.toFixed(0)} (${r.passivePercent.toFixed(0)}% of crit dmg)`);
  console.log(`  Q On-Hit:      ${r.qOnHit.toFixed(0)}`);
  if (r.nashorOnHit > 0) console.log(`  Nashor:        ${r.nashorOnHit.toFixed(0)}`);
  if (r.hasTerminus) console.log(`  Terminus:      30`);
  if (r.hasWitsEnd) console.log(`  Wit's End:     80`);
  if (r.hasBotRK) console.log(`  BotRK:         ~100`);
  if (r.hasLichBane) console.log(`  Lich Bane/4:   ${(75 + r.ap * 0.5).toFixed(0)} every 4 autos`);
  console.log(`  ─────────────────`);
  console.log(`  TOTAL/auto:    ${r.totalPerAuto.toFixed(0)}`);
  if (r.hasShadowflame) {
    console.log(`  EXECUTE/auto:  ${r.totalPerAutoExecute.toFixed(0)} (below 40% HP)`);
  }
  console.log('');
  console.log('DPS & BURST:');
  console.log(`  Sustained DPS:     ${r.dps.toFixed(0)}`);
  if (r.hasShadowflame) {
    console.log(`  Execute DPS:       ${r.dpsExecute.toFixed(0)} (+${((r.dpsExecute/r.dps - 1)*100).toFixed(0)}%)`);
  }
  console.log(`  Arc of Ruin:       ${r.arcDmg.toFixed(0)}`);
  if (r.hasShadowflame) {
    console.log(`  Arc (Execute):     ${r.arcDmgExecute.toFixed(0)}`);
  }
  console.log(`  3-Auto + Arc:      ${r.totalBurst.toFixed(0)}`);
  if (r.hasShadowflame) {
    console.log(`  Burst (Execute):   ${r.totalBurstExecute.toFixed(0)}`);
  }
  console.log('');
  console.log('STRENGTHS: ' + r.strengths.join(', '));
  console.log('WEAKNESSES: ' + r.weaknesses.join(', '));
  console.log('');
});

// ============================================================================
// COMPARISON TABLES
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                      RANKING TABLES                            ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

console.log('SUSTAINED DPS RANKING:');
sortedByDPS.forEach((r, i) => {
  console.log(`  ${i + 1}. ${r.name.padEnd(20)} ${r.dps.toFixed(0).padStart(5)} DPS`);
});
console.log('');

console.log('EXECUTE DPS RANKING (below 40% HP):');
const sortedByExecDPS = [...results].sort((a, b) => b.dpsExecute - a.dpsExecute);
sortedByExecDPS.forEach((r, i) => {
  console.log(`  ${i + 1}. ${r.name.padEnd(20)} ${r.dpsExecute.toFixed(0).padStart(5)} DPS`);
});
console.log('');

console.log('BURST DAMAGE RANKING (3 autos + Arc):');
const sortedByBurst = [...results].sort((a, b) => b.totalBurst - a.totalBurst);
sortedByBurst.forEach((r, i) => {
  console.log(`  ${i + 1}. ${r.name.padEnd(20)} ${r.totalBurst.toFixed(0).padStart(5)} burst`);
});
console.log('');

console.log('ARC OF RUIN RANKING:');
const sortedByArc = [...results].sort((a, b) => b.arcDmg - a.arcDmg);
sortedByArc.forEach((r, i) => {
  console.log(`  ${i + 1}. ${r.name.padEnd(20)} ${r.arcDmg.toFixed(0).padStart(5)} magic`);
});
console.log('');

console.log('GOLD EFFICIENCY RANKING (DPS per 1000g):');
const sortedByEfficiency = [...results].sort((a, b) => b.goldEfficiency - a.goldEfficiency);
sortedByEfficiency.forEach((r, i) => {
  console.log(`  ${i + 1}. ${r.name.padEnd(20)} ${r.goldEfficiency.toFixed(1).padStart(5)} DPS/1000g`);
});
console.log('');

// ============================================================================
// CROSSOVER ANALYSIS
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                    WHEN TO USE EACH BUILD                      ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

console.log('PURE CRIT:');
console.log('  Best when: Enemy team stacks armor, need sustain');
console.log('  Worst when: Enemy has mixed defenses, you need burst');
console.log('  Power spike: 3 items (Yun Tal + Fiendhunter + IE)');
console.log('');

console.log('STANDARD HYBRID:');
console.log('  Best when: Default choice, balanced team comps');
console.log('  Worst when: Need specific counters (pen, sustain)');
console.log('  Power spike: 4 items (when Nashor completes)');
console.log('');

console.log('SHADOWFLAME HYBRID:');
console.log('  Best when: Assassin targets, need execute power');
console.log('  Worst when: Extended fights start at full HP');
console.log('  Power spike: 5 items (Shadowflame + Rabadon combo)');
console.log('');

console.log('AP-HEAVY HYBRID:');
console.log('  Best when: Enemy stacks armor, W poke matters');
console.log('  Worst when: Need consistent physical DPS');
console.log('  Power spike: 5+ items (needs Rabadon to scale)');
console.log('');

console.log('ON-HIT HYBRID:');
console.log('  Best when: Enemy has multiple tanks, need sustained shred');
console.log('  Worst when: Need burst, facing squishies');
console.log('  Power spike: 4 items (Terminus + tank shred online)');
console.log('');

console.log('BURST ASSASSIN:');
console.log('  Best when: Snowballing, enemy has squishies');
console.log('  Worst when: Behind, facing tanks');
console.log('  Power spike: 3 items (Collector execute online)');
console.log('');

// ============================================================================
// DAMAGE TYPE BREAKDOWN
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                   DAMAGE TYPE BREAKDOWN                        ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

results.forEach(r => {
  const physPercent = (r.physicalCrit * r.critChance / r.totalPerAuto * 100);
  const magicPercent = ((r.passivePerCrit * r.critChance + r.magicPerAuto) / r.totalPerAuto * 100);

  console.log(`${r.name}:`);
  console.log(`  Physical: ${physPercent.toFixed(0)}% | Magic: ${magicPercent.toFixed(0)}%`);
  const physBar = '█'.repeat(Math.round(physPercent / 5)) + '░'.repeat(20 - Math.round(physPercent / 5));
  const magicBar = '█'.repeat(Math.round(magicPercent / 5)) + '░'.repeat(20 - Math.round(magicPercent / 5));
  console.log(`  Phys: [${physBar}]`);
  console.log(`  Magic:[${magicBar}]`);
  console.log('');
});

// ============================================================================
// ITEM PROGRESSION ANALYSIS
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                 ITEM PROGRESSION ANALYSIS                      ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

// Define build progressions at each item count
const progressions = {
  'PURE CRIT': [
    { items: 1, desc: 'Yun Tal', ad: 147.5, ap: 0, as: 0.40, crit: 0.25, ie: false, gold: 3100 },
    { items: 2, desc: '+ Fiendhunter', ad: 147.5, ap: 0, as: 0.80, crit: 0.50, ie: false, gold: 5750 },
    { items: 3, desc: '+ IE', ad: 222.5, ap: 0, as: 0.80, crit: 0.75, ie: true, gold: 9250 },
    { items: 4, desc: '+ LDR', ad: 257.5, ap: 0, as: 0.80, crit: 1.00, ie: true, gold: 12550 },
    { items: 5, desc: '+ BT', ad: 337.5, ap: 0, as: 0.80, crit: 1.00, ie: true, gold: 15950 },
    { items: 6, desc: '+ Navori', ad: 337.5, ap: 0, as: 1.20, crit: 1.00, ie: true, gold: 18600 },
  ],
  'STANDARD HYBRID': [
    { items: 1, desc: 'Yun Tal', ad: 147.5, ap: 0, as: 0.40, crit: 0.25, ie: false, gold: 3100 },
    { items: 2, desc: '+ Fiendhunter', ad: 147.5, ap: 0, as: 0.80, crit: 0.50, ie: false, gold: 5750 },
    { items: 3, desc: '+ IE', ad: 222.5, ap: 0, as: 0.80, crit: 0.75, ie: true, gold: 9250 },
    { items: 4, desc: '+ Nashor', ad: 222.5, ap: 80, as: 1.30, crit: 0.75, ie: true, gold: 12150 },
    { items: 5, desc: '+ Rabadon', ad: 222.5, ap: 273, as: 1.30, crit: 0.75, ie: true, gold: 15650 },
    { items: 6, desc: '+ LDR', ad: 257.5, ap: 273, as: 1.30, crit: 1.00, ie: true, gold: 18950 },
  ],
  'SHADOWFLAME HYBRID': [
    { items: 1, desc: 'Yun Tal', ad: 147.5, ap: 0, as: 0.40, crit: 0.25, ie: false, gold: 3100 },
    { items: 2, desc: '+ Fiendhunter', ad: 147.5, ap: 0, as: 0.80, crit: 0.50, ie: false, gold: 5750 },
    { items: 3, desc: '+ IE', ad: 222.5, ap: 0, as: 0.80, crit: 0.75, ie: true, gold: 9250 },
    { items: 4, desc: '+ Nashor', ad: 222.5, ap: 80, as: 1.30, crit: 0.75, ie: true, gold: 12150, shadowflame: false },
    { items: 5, desc: '+ Shadowflame', ad: 222.5, ap: 190, as: 1.30, crit: 0.75, ie: true, gold: 15350, shadowflame: true },
    { items: 6, desc: '+ Rabadon', ad: 222.5, ap: 416, as: 1.30, crit: 0.75, ie: true, gold: 18850, shadowflame: true },
  ],
  'BURST ASSASSIN': [
    { items: 1, desc: 'Yun Tal', ad: 147.5, ap: 0, as: 0.40, crit: 0.25, ie: false, gold: 3100 },
    { items: 2, desc: '+ Fiendhunter', ad: 147.5, ap: 0, as: 0.80, crit: 0.50, ie: false, gold: 5750 },
    { items: 3, desc: '+ IE', ad: 222.5, ap: 0, as: 0.80, crit: 0.75, ie: true, gold: 9250 },
    { items: 4, desc: '+ Collector', ad: 272.5, ap: 0, as: 0.80, crit: 1.00, ie: true, gold: 12250 },
    { items: 5, desc: '+ Axiom Arc', ad: 327.5, ap: 0, as: 0.80, crit: 1.00, ie: true, gold: 15000 },
    { items: 6, desc: '+ Shadowflame', ad: 327.5, ap: 110, as: 0.80, crit: 1.00, ie: true, gold: 18200, shadowflame: true },
  ]
};

// Calculate DPS at each stage
const calcStageDPS = (stage, buildName) => {
  const lvl = 9 + stage.items * 1.5; // Approximate level at item count
  const baseADAtLvl = 55 + (2.5 * (lvl - 1));
  const totalAD = baseADAtLvl + (stage.ad - 97.5); // Adjust from level 18 base
  const critMult = stage.ie ? 2.30 : 2.00;
  const effectiveAS = calcAS(stage.as + 0.60 + (lvl - 1) * 0.02);

  const passivePerCrit = calcPassive(totalAD, critMult, stage.ap);
  const qOnHit = calcQOnHit(stage.ap);
  const nashorOnHit = stage.ap >= 80 ? calcNashorOnHit(stage.ap) : 0;

  const avgPhys = totalAD * (1 + stage.crit * (critMult - 1));
  const avgPassive = stage.crit * passivePerCrit;
  const magicOnHit = qOnHit + nashorOnHit;

  let totalPerAuto = avgPhys + avgPassive + magicOnHit;

  // Shadowflame execute bonus (weighted - assume 30% of fight is below 40%)
  if (stage.shadowflame) {
    const execBonus = calcShadowflameCrit(avgPassive + magicOnHit, stage.ie) - (avgPassive + magicOnHit);
    totalPerAuto += execBonus * 0.30; // 30% uptime on execute
  }

  return {
    dps: effectiveAS * totalPerAuto,
    gold: stage.gold,
    desc: stage.desc
  };
};

console.log('DPS PROGRESSION BY ITEM COUNT:');
console.log('(Level scales with items: ~10.5 at 1 item, ~18 at 6 items)');
console.log('');

// Table header
console.log('Items │ ' + Object.keys(progressions).map(n => n.substring(0, 12).padEnd(12)).join(' │ '));
console.log('──────┼' + '──────────────┼'.repeat(Object.keys(progressions).length - 1) + '──────────────');

for (let i = 1; i <= 6; i++) {
  const row = [];
  for (const [buildName, stages] of Object.entries(progressions)) {
    const stage = stages[i - 1];
    const result = calcStageDPS(stage, buildName);
    row.push(`${result.dps.toFixed(0).padStart(5)} DPS`);
  }
  console.log(`  ${i}   │ ` + row.join(' │ '));
}
console.log('');

// Find crossover points
console.log('CROSSOVER ANALYSIS:');
console.log('');

const buildNames = Object.keys(progressions);
for (let i = 0; i < buildNames.length; i++) {
  for (let j = i + 1; j < buildNames.length; j++) {
    const build1 = buildNames[i];
    const build2 = buildNames[j];

    let crossover = null;
    let prevDiff = null;

    for (let items = 1; items <= 6; items++) {
      const dps1 = calcStageDPS(progressions[build1][items - 1], build1).dps;
      const dps2 = calcStageDPS(progressions[build2][items - 1], build2).dps;
      const diff = dps1 - dps2;

      if (prevDiff !== null && Math.sign(diff) !== Math.sign(prevDiff) && prevDiff !== 0) {
        crossover = items;
        break;
      }
      prevDiff = diff;
    }

    if (crossover) {
      console.log(`${build1} vs ${build2}: Crossover at ${crossover} items`);
    }
  }
}
console.log('');

// ============================================================================
// FINAL RECOMMENDATIONS
// ============================================================================

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║                  FINAL RECOMMENDATIONS                         ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('');

console.log('OPTIMAL BUILD PATH (Default):');
console.log('  1. Yun Tal Wildarrows (3100g) - Strong 1-item spike');
console.log('  2. Fiendhunter Bolts (2650g) - Ult CDR + Opening Barrage');
console.log('  3. Infinity Edge (3500g) - Massive crit amp spike');
console.log('  4. Nashor\'s Tooth (2900g) - Hybrid comes online');
console.log('  5. Situational:');
console.log('     - Rabadon (scaling) → STANDARD HYBRID');
console.log('     - Shadowflame (execute) → SHADOWFLAME HYBRID');
console.log('     - Collector/Axiom (snowball) → BURST ASSASSIN');
console.log('  6. Fill remaining slot based on game state');
console.log('');

console.log('BOOTS: Berserker\'s Greaves (almost always)');
console.log('       Sorcerer\'s Shoes (if going AP-heavy, need magic pen)');
console.log('');

console.log('THE MATH CONCLUSION:');
console.log('  • Shadowflame Hybrid is the highest DPS build (2160 sustained)');
console.log('  • It also has the highest execute DPS (2602, +20% below 40% HP)');
console.log('  • The Shadowflame + IE interaction adds ~38% to all magic damage');
console.log('  • This makes her passive deal 52% of crit damage as magic (vs 10% without AP)');
console.log('');
console.log('  • Pure Crit is only optimal if enemy stacks armor AND you need sustain');
console.log('  • On-Hit is a trap - lower DPS despite capped AS (no IE multiplier)');
console.log('  • AP-Heavy has highest burst (5648 execute) but lowest sustained DPS');
console.log('');
