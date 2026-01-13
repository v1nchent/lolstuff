const fs = require('fs');

console.log('=== YUNARA HYBRID SCALING ANALYSIS ===');
console.log('');
console.log('Let\'s map out EVERY scaling she has:');
console.log('');
console.log('PASSIVE (Vow of the First Lands):');
console.log('  Crit strikes deal bonus magic damage = 10% + (10% per 100 AP) of the crit damage');
console.log('  At 0 AP:   10% of crit damage as magic');
console.log('  At 100 AP: 20% of crit damage as magic');
console.log('  At 200 AP: 30% of crit damage as magic');
console.log('  At 300 AP: 40% of crit damage as magic');
console.log('');
console.log('  KEY INSIGHT: This scales with BOTH AD (via crit damage) AND AP (via ratio)');
console.log('  Formula: Passive damage = (AD * CritMult) * (0.10 + AP/1000)');
console.log('');
console.log('Q ON-HIT (Cultivation of Spirit):');
console.log('  Passive on-hit: 25 + 20% AP');
console.log('  Active bonus:   25 + 20% AP (total 50 + 40% AP during active)');
console.log('');
console.log('W/ARC OF RUIN:');
console.log('  Normal W: 215 + 85% bonus AD + 50% AP');
console.log('  Arc of Ruin (during R): 480 + 120% bonus AD + 75% AP');
console.log('');
console.log('  KEY INSIGHT: Arc of Ruin has BOTH AD and AP ratios!');
console.log('');

// Helper functions
const calcAS = (baseAS, bonusAS) => Math.min(baseAS * (1 + bonusAS), 2.5);

// The key calculation - what's the optimal AD/AP split?
console.log('=== FINDING THE OPTIMAL AD/AP BALANCE ===');
console.log('');

const level = 13;
const baseAD = 55 + (2.5 * (level - 1)); // 85 AD
const baseAS = 0.65;
const levelBonusAS = 0.24;

// Passive damage formula: critDamage * (0.10 + AP/1000)
const passiveDmg = (ad, critMult, ap) => (ad * critMult) * (0.10 + ap / 1000);

// Q on-hit during active
const qOnHit = (ap) => 50 + (ap * 0.40);

// Arc of Ruin damage
const arcOfRuin = (bonusAD, ap) => 480 + (bonusAD * 1.20) + (ap * 0.75);

// Let's calculate damage for various AD/AP combinations
// Assuming ~9000g budget for offensive stats (3 items worth)

console.log('Testing different item combinations (~9000g budget):');
console.log('');

const builds = [
  {
    name: 'Pure Crit (Yun Tal + Fiendhunter + IE)',
    ad: baseAD + 50 + 75, // 210
    bonusAD: 125,
    ap: 0,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.60, // items + Q
    critChance: 0.75, // with Yun Tal stacks
    hasIE: true,
    gold: 9250
  },
  {
    name: 'Hybrid 1: Nashor + Fiendhunter + IE',
    ad: baseAD + 75, // 160
    bonusAD: 75,
    ap: 80,
    bonusAS: levelBonusAS + 0.50 + 0.40 + 0.60, // Nashor + Fiendhunter + Q
    critChance: 0.50,
    hasIE: true,
    gold: 9050
  },
  {
    name: 'Hybrid 2: Nashor + Rite of Ruin + IE',
    ad: baseAD + 75, // 160
    bonusAD: 75,
    ap: 80 + 55, // Nashor + Rite of Ruin
    bonusAS: levelBonusAS + 0.50 + 0.60, // Nashor + Q (Rite has no AS)
    critChance: 0.50 + 0.25, // IE + Rite of Ruin (+ up to 20% from Rite passive)
    hasIE: true,
    gold: 9400,
    notes: 'Rite of Ruin also gives up to +20% crit from spell casts'
  },
  {
    name: 'Hybrid 3: Nashor + Fiendhunter + Shadowflame',
    ad: baseAD, // 85 (no AD items)
    bonusAD: 0,
    ap: 80 + 110, // 190 AP
    bonusAS: levelBonusAS + 0.50 + 0.40 + 0.60, // Nashor + Fiendhunter + Q
    critChance: 0.25, // Fiendhunter only
    hasIE: false,
    gold: 8750,
    magicPen: 15
  },
  {
    name: 'Hybrid 4: Kraken + Nashor + Lich Bane',
    ad: baseAD + 45, // 130
    bonusAD: 45,
    ap: 80 + 100, // 180 AP
    bonusAS: levelBonusAS + 0.40 + 0.50 + 0.60, // Kraken + Nashor + Q
    critChance: 0, // No crit!
    hasIE: false,
    gold: 8800,
    lichBaneProc: true
  },
  {
    name: 'Hybrid 5: Yun Tal + Nashor + Fiendhunter',
    ad: baseAD + 50, // 135
    bonusAD: 50,
    ap: 80,
    bonusAS: levelBonusAS + 0.40 + 0.50 + 0.40 + 0.60, // Yun Tal + Nashor + Fiendhunter + Q
    critChance: 0.25 + 0.25, // Fiendhunter + Yun Tal stacks
    hasIE: false, // No IE - crits are only 200%
    gold: 8650,
    notes: 'High AS, moderate crit, some AP'
  },
  {
    name: 'Hybrid 6: Kraken + Fiendhunter + Lich Bane',
    ad: baseAD + 45, // 130
    bonusAD: 45,
    ap: 100,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.60, // Kraken + Fiendhunter + Q
    critChance: 0.25, // Fiendhunter only
    hasIE: false,
    gold: 8550,
    lichBaneProc: true
  }
];

console.log('=== DETAILED DAMAGE BREAKDOWN ===');
console.log('');

builds.forEach(build => {
  const critMult = build.hasIE ? 2.30 : 2.00;
  const effectiveAS = calcAS(baseAS, build.bonusAS);

  // Damage components per auto
  const physicalNonCrit = build.ad;
  const physicalCrit = build.ad * critMult;
  const avgPhysical = build.ad * (1 + build.critChance * (critMult - 1));

  // Passive only procs on crits
  const passivePerCrit = passiveDmg(build.ad, critMult, build.ap);
  const avgPassive = build.critChance * passivePerCrit;

  // Q on-hit (always)
  const qDmg = qOnHit(build.ap);

  // Nashor's on-hit if applicable
  const nashorOnHit = build.ap >= 80 ? (15 + build.ap * 0.2) : 0;

  // Lich Bane proc (every ~2s, so roughly every 4 autos at 2.0 AS)
  const lichBanePerAuto = build.lichBaneProc ? (75 + build.ap * 0.5) / 4 : 0;

  // Arc of Ruin
  const arcDmg = arcOfRuin(build.bonusAD, build.ap);

  // Total per-auto damage (average)
  const totalPerAuto = avgPhysical + avgPassive + qDmg + nashorOnHit + lichBanePerAuto;

  // DPS
  const dps = effectiveAS * totalPerAuto;

  // Burst (3 autos + Arc of Ruin)
  // With Fiendhunter, first 3 autos are guaranteed crits
  const hasFiendhunter = build.name.includes('Fiendhunter');
  let burstDmg;
  if (hasFiendhunter) {
    // All 3 guaranteed to crit
    const critAutoDmg = physicalCrit + passivePerCrit + qDmg + nashorOnHit;
    // True damage bonus for attacks that would have crit anyway
    const trueDmgBonus = build.critChance * 3 * (physicalCrit * 0.10);
    burstDmg = 3 * critAutoDmg + trueDmgBonus + arcDmg;
  } else {
    burstDmg = 3 * totalPerAuto + arcDmg;
  }

  console.log(`--- ${build.name} ---`);
  console.log(`Gold: ${build.gold} | AD: ${build.ad.toFixed(0)} | AP: ${build.ap} | Crit: ${(build.critChance*100).toFixed(0)}%`);
  console.log(`Attack Speed (during R): ${effectiveAS.toFixed(2)}`);
  console.log('');
  console.log('Per-Auto Breakdown:');
  console.log(`  Physical (avg): ${avgPhysical.toFixed(0)}`);
  console.log(`  Passive (avg):  ${avgPassive.toFixed(0)} [${passivePerCrit.toFixed(0)} on crit]`);
  console.log(`  Q On-Hit:       ${qDmg.toFixed(0)}`);
  if (nashorOnHit > 0) console.log(`  Nashor On-Hit:  ${nashorOnHit.toFixed(0)}`);
  if (lichBanePerAuto > 0) console.log(`  Lich Bane/auto: ${lichBanePerAuto.toFixed(0)}`);
  console.log(`  TOTAL/auto:     ${totalPerAuto.toFixed(0)}`);
  console.log('');
  console.log(`Arc of Ruin:      ${arcDmg.toFixed(0)} magic damage`);
  console.log(`Sustained DPS:    ${dps.toFixed(0)}`);
  console.log(`3-Auto + Arc:     ${burstDmg.toFixed(0)} burst`);
  console.log(`Gold Efficiency:  ${(dps / (build.gold/1000)).toFixed(1)} DPS/1000g`);
  if (build.notes) console.log(`Notes: ${build.notes}`);
  console.log('');
});

// Now let's do the real math - find the optimal point
console.log('=== THE ACTUAL MATH PROBLEM ===');
console.log('');
console.log('Passive scaling analysis:');
console.log('At 200 AD with IE (460 crit damage):');
console.log('  0 AP:   46 magic damage per crit');
console.log('  100 AP: 92 magic damage per crit (+46 for 100 AP)');
console.log('  200 AP: 138 magic damage per crit (+46 for another 100 AP)');
console.log('');
console.log('Q on-hit scaling:');
console.log('  Per 100 AP: +40 magic damage per auto');
console.log('');
console.log('Arc of Ruin scaling:');
console.log('  Per 100 bonus AD: +120 magic damage');
console.log('  Per 100 AP: +75 magic damage');
console.log('');
console.log('Nashor\'s Tooth on-hit:');
console.log('  15 + 20% AP = 15 + 16 = 31 at 80 AP');
console.log('');

// The key question: when is AP worth more than AD?
console.log('=== VALUE COMPARISON ===');
console.log('');
console.log('At 50% crit with IE (2.3x mult), per 100g of stats:');
console.log('');

// AD value: affects autos and Arc of Ruin
// 100g = ~2.86 AD (35 AD = 1225g)
const adPer100g = 35 / 12.25;
const apPer100g = 45 / 8.5; // Blasting Wand

console.log(`AD per 100g: ${adPer100g.toFixed(2)}`);
console.log(`AP per 100g: ${apPer100g.toFixed(2)}`);
console.log('');

// Per auto value at 50% crit, 2.3x mult
const adAutoValue = adPer100g * 1.65; // 1 + 0.5 * 1.3
const apAutoValueFromPassive = (apPer100g / 1000) * 200 * 2.3 * 0.5; // passive ratio * AD * critMult * critChance
const apAutoValueFromQ = apPer100g * 0.40;
const totalApAutoValue = apAutoValueFromPassive + apAutoValueFromQ;

console.log('Value per 100g in auto attacks (50% crit, 200 AD):');
console.log(`  AD: ${adAutoValue.toFixed(2)} physical damage/auto`);
console.log(`  AP: ${totalApAutoValue.toFixed(2)} magic damage/auto`);
console.log(`    (${apAutoValueFromPassive.toFixed(2)} from passive + ${apAutoValueFromQ.toFixed(2)} from Q)`);
console.log('');

// Arc of Ruin value
const adArcValue = adPer100g * 1.20;
const apArcValue = apPer100g * 0.75;
console.log('Value per 100g in Arc of Ruin:');
console.log(`  AD: ${adArcValue.toFixed(2)} magic damage`);
console.log(`  AP: ${apArcValue.toFixed(2)} magic damage`);
console.log('');

console.log('CONCLUSION:');
console.log('AP provides MORE value per gold than AD for:');
console.log('  - Auto attacks (when you have high AD and crit)');
console.log('  - Arc of Ruin (75% AP vs 120% bonus AD, but AP is cheaper)');
console.log('');
console.log('The OPTIMAL build maximizes both:');
console.log('  1. Enough AD + Crit to make passive worth it');
console.log('  2. AP to multiply the passive ratio AND boost Q/W');
console.log('');

// The real question: what's the BEST 4-5 item build?
console.log('=== 4-ITEM BUILDS (REAL OPTIMIZATION) ===');
console.log('');

const fourItemBuilds = [
  {
    name: 'Standard Crit: Yun Tal + Fiendhunter + IE + LDR',
    ad: baseAD + 50 + 75 + 35,
    bonusAD: 160,
    ap: 0,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.60,
    critChance: 1.00, // capped
    hasIE: true,
    gold: 9250 + 3300,
    armorPen: 0.35
  },
  {
    name: 'Hybrid Crit: Yun Tal + Fiendhunter + IE + Nashor',
    ad: baseAD + 50 + 75,
    bonusAD: 125,
    ap: 80,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.60, // + Nashor
    critChance: 0.75,
    hasIE: true,
    gold: 9250 + 2900
  },
  {
    name: 'AP-Heavy Hybrid: Yun Tal + Fiendhunter + Nashor + Rabadon',
    ad: baseAD + 50,
    bonusAD: 50,
    ap: 80 + 169, // Nashor + Rabadon (130 * 1.3)
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.60,
    critChance: 0.50, // Yun Tal stacks + Fiendhunter
    hasIE: false,
    gold: 5750 + 2900 + 3500
  },
  {
    name: 'True Hybrid: Kraken + Fiendhunter + Nashor + IE',
    ad: baseAD + 45 + 75,
    bonusAD: 120,
    ap: 80,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.60,
    critChance: 0.50, // Fiendhunter + IE
    hasIE: true,
    gold: 3000 + 2650 + 2900 + 3500
  },
  {
    name: 'Rite Hybrid: Yun Tal + Fiendhunter + IE + Rite of Ruin',
    ad: baseAD + 50 + 75,
    bonusAD: 125,
    ap: 55,
    bonusAS: levelBonusAS + 0.40 + 0.40 + 0.60, // Rite has no AS
    critChance: 0.95, // 75% + 20% from Rite stacks (capped realistically)
    hasIE: true,
    gold: 9250 + 3000,
    notes: 'Rite passive: spells can shield based on crit chance'
  },
  {
    name: 'Nashors First: Nashor + Fiendhunter + IE + Yun Tal',
    ad: baseAD + 50 + 75,
    bonusAD: 125,
    ap: 80,
    bonusAS: levelBonusAS + 0.50 + 0.40 + 0.40 + 0.60,
    critChance: 0.75,
    hasIE: true,
    gold: 2900 + 2650 + 3500 + 3100
  }
];

console.log('4-ITEM COMPARISON:');
console.log('');

fourItemBuilds.forEach(build => {
  const critMult = build.hasIE ? 2.30 : 2.00;
  const effectiveAS = calcAS(baseAS, build.bonusAS);

  const avgPhysical = build.ad * (1 + build.critChance * (critMult - 1));
  const passivePerCrit = passiveDmg(build.ad, critMult, build.ap);
  const avgPassive = build.critChance * passivePerCrit;
  const qDmg = qOnHit(build.ap);
  const nashorOnHit = build.ap >= 80 ? (15 + build.ap * 0.2) : 0;
  const arcDmg = arcOfRuin(build.bonusAD, build.ap);

  const totalPerAuto = avgPhysical + avgPassive + qDmg + nashorOnHit;
  const dps = effectiveAS * totalPerAuto;

  // Burst with Fiendhunter (3 guaranteed crits)
  const physCrit = build.ad * critMult;
  const burstDmg = 3 * (physCrit + passivePerCrit + qDmg + nashorOnHit) +
                   build.critChance * 3 * physCrit * 0.10 + arcDmg;

  console.log(`${build.name}`);
  console.log(`  Gold: ${build.gold} | AD: ${build.ad.toFixed(0)} | AP: ${build.ap} | Crit: ${(build.critChance*100).toFixed(0)}% | AS: ${effectiveAS.toFixed(2)}`);
  console.log(`  DPS: ${dps.toFixed(0)} | Burst: ${burstDmg.toFixed(0)} | Arc: ${arcDmg.toFixed(0)}`);
  console.log(`  Per-crit passive damage: ${passivePerCrit.toFixed(0)}`);
  if (build.notes) console.log(`  Note: ${build.notes}`);
  console.log('');
});

// The KEY insight
console.log('=== KEY INSIGHT ===');
console.log('');
console.log('The passive formula is MULTIPLICATIVE:');
console.log('  Passive = (AD * CritMult) * (0.10 + AP/1000)');
console.log('');
console.log('At high AD (200+) with IE (2.3x):');
console.log('  Each 100 AP adds: 200 * 2.3 * 0.10 = 46 magic damage per crit');
console.log('  PLUS 40 from Q on-hit');
console.log('  PLUS 20 from Nashor on-hit');
console.log('  = 106 extra magic damage per auto for ~1000g of AP');
console.log('');
console.log('Compare to 35 AD (~1200g):');
console.log('  35 * 2.3 * 0.5 (crit chance) = 40 extra physical per auto');
console.log('');
console.log('AP wins per gold IF you already have:');
console.log('  - High base AD from other items');
console.log('  - High crit chance');
console.log('  - IE for 2.3x multiplier');
console.log('');

// What about 5 items?
console.log('=== THEORETICAL OPTIMAL 5-ITEM BUILD ===');
console.log('');

const optimal = {
  name: 'Yun Tal + Fiendhunter + IE + Nashor + Rabadon',
  items: ['Yun Tal Wildarrows', 'Fiendhunter Bolts', 'Infinity Edge', "Nashor's Tooth", "Rabadon's Deathcap"],
  ad: baseAD + 50 + 75, // 210
  bonusAD: 125,
  ap: Math.floor((80 + 130) * 1.30), // Nashor + Rabadon with Rabadon passive
  bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50 + 0.60, // Yun Tal + Fiendhunter + Nashor + Q
  critChance: 0.75,
  hasIE: true,
  gold: 3100 + 2650 + 3500 + 2900 + 3500
};

const optCritMult = 2.30;
const optAS = calcAS(baseAS, optimal.bonusAS);
const optPassivePerCrit = passiveDmg(optimal.ad, optCritMult, optimal.ap);
const optQ = qOnHit(optimal.ap);
const optNashor = 15 + optimal.ap * 0.2;
const optArc = arcOfRuin(optimal.bonusAD, optimal.ap);

const optAvgPhys = optimal.ad * (1 + optimal.critChance * (optCritMult - 1));
const optAvgPassive = optimal.critChance * optPassivePerCrit;
const optTotalPerAuto = optAvgPhys + optAvgPassive + optQ + optNashor;
const optDPS = optAS * optTotalPerAuto;

console.log(`${optimal.name}`);
console.log(`Items: ${optimal.items.join(' → ')}`);
console.log(`Gold: ${optimal.gold}`);
console.log('');
console.log(`Stats: ${optimal.ad.toFixed(0)} AD | ${optimal.ap} AP | ${(optimal.critChance*100)}% Crit | ${optAS.toFixed(2)} AS`);
console.log('');
console.log('Damage per crit auto:');
console.log(`  Physical:    ${(optimal.ad * optCritMult).toFixed(0)}`);
console.log(`  Passive:     ${optPassivePerCrit.toFixed(0)} (${(optimal.ap/1000*100 + 10).toFixed(0)}% of crit damage!)`);
console.log(`  Q On-Hit:    ${optQ.toFixed(0)}`);
console.log(`  Nashor:      ${optNashor.toFixed(0)}`);
console.log(`  TOTAL:       ${(optimal.ad * optCritMult + optPassivePerCrit + optQ + optNashor).toFixed(0)}`);
console.log('');
console.log(`Arc of Ruin:   ${optArc.toFixed(0)} magic damage`);
console.log(`Sustained DPS: ${optDPS.toFixed(0)}`);
console.log('');

// Compare to pure crit
console.log('--- vs Pure Crit (Yun Tal + Fiendhunter + IE + LDR + BT) ---');
const pureCrit = {
  ad: baseAD + 50 + 75 + 35 + 80, // 325
  bonusAD: 240,
  ap: 0,
  bonusAS: levelBonusAS + 0.40 + 0.40 + 0.60,
  critChance: 1.00,
  gold: 3100 + 2650 + 3500 + 3300 + 3400
};

const pureAS = calcAS(baseAS, pureCrit.bonusAS);
const purePassive = passiveDmg(pureCrit.ad, 2.3, 0);
const pureQ = qOnHit(0);
const pureArc = arcOfRuin(pureCrit.bonusAD, 0);
const pureTotalPerAuto = pureCrit.ad * 2.3 + purePassive + pureQ;
const pureDPS = pureAS * pureTotalPerAuto;

console.log(`Stats: ${pureCrit.ad.toFixed(0)} AD | ${pureCrit.ap} AP | ${(pureCrit.critChance*100)}% Crit | ${pureAS.toFixed(2)} AS`);
console.log('');
console.log('Damage per crit auto:');
console.log(`  Physical:    ${(pureCrit.ad * 2.3).toFixed(0)}`);
console.log(`  Passive:     ${purePassive.toFixed(0)} (only 10% of crit damage)`);
console.log(`  Q On-Hit:    ${pureQ.toFixed(0)}`);
console.log(`  TOTAL:       ${pureTotalPerAuto.toFixed(0)}`);
console.log('');
console.log(`Arc of Ruin:   ${pureArc.toFixed(0)} magic damage`);
console.log(`Sustained DPS: ${pureDPS.toFixed(0)}`);
console.log('');

console.log('=== FINAL VERDICT ===');
console.log(`Hybrid DPS:    ${optDPS.toFixed(0)}`);
console.log(`Pure Crit DPS: ${pureDPS.toFixed(0)}`);
console.log(`Difference:    ${(optDPS - pureDPS).toFixed(0)} (${((optDPS/pureDPS - 1)*100).toFixed(1)}%)`);
console.log('');
console.log('Hybrid also has:');
console.log(`  - More Arc of Ruin damage: ${optArc.toFixed(0)} vs ${pureArc.toFixed(0)}`);
console.log(`  - Mixed damage (harder to itemize against)`);
console.log(`  - Higher attack speed: ${optAS.toFixed(2)} vs ${pureAS.toFixed(2)}`);
console.log('');
