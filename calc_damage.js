const fs = require('fs');
const data = JSON.parse(fs.readFileSync('C:/analysis/yunara_build_data.json', 'utf8'));

// Helper functions
const calcAS = (baseAS, bonusAS) => Math.min(baseAS * (1 + bonusAS), 2.5);
const calcCritMult = (hasIE) => hasIE ? 2.30 : 2.00;

// Yunara at level 13 (typical 2-3 item spike)
const level = 13;
const baseAD = 55 + (2.5 * (level - 1)); // ~85 AD at 13
const baseAS = 0.65;
const levelBonusAS = 0.02 * (level - 1); // ~0.24 at 13

console.log('=== YUNARA DAMAGE CALCULATIONS (Level 13) ===');
console.log('Base AD:', baseAD.toFixed(1));
console.log('Base AS:', baseAS, '+ Level Bonus:', (levelBonusAS * 100).toFixed(0) + '%');
console.log('');

// Calculate passive damage on crit: 10% + (10% per 100 AP)
const passiveCritBonus = (ap) => 0.10 + (ap / 100) * 0.10;

// Q on-hit during active: 25 + 25 = 50 base + 40% AP
const qOnHitActive = (ap) => 50 + (ap * 0.40);

// Build 1: Kraken + Fiendhunter Bolts + IE (Crit/AS focused)
console.log('=== BUILD 1: Kraken Slayer + Fiendhunter Bolts + IE ===');
const build1 = {
  ad: baseAD + 45 + 75, // Kraken + IE
  bonusAD: 45 + 75,
  ap: 0,
  bonusAS: levelBonusAS + 0.40 + 0.40, // Kraken + Fiendhunter
  critChance: 0.25 + 0.25, // Fiendhunter + IE
  hasIE: true,
  gold: 3000 + 2650 + 3500
};

// During R with Q active: +60% AS from Q rank 5
const build1RAS = build1.bonusAS + 0.60;
// Fiendhunter Opening Barrage: +50% AS on first 3 attacks
const build1OpeningAS = build1RAS + 0.50;

const critMult1 = calcCritMult(true);
const autoDmg1 = build1.ad * critMult1;
const passiveDmg1 = autoDmg1 * passiveCritBonus(build1.ap);
const qOnHit1 = qOnHitActive(build1.ap);
const krakenProc = 60; // Approx Kraken damage

console.log('Gold spent:', build1.gold);
console.log('Total AD:', build1.ad.toFixed(1), '(Bonus:', build1.bonusAD, ')');
console.log('Crit Chance:', (build1.critChance * 100) + '%');
console.log('');
console.log('During R (Q active):');
console.log('  Attack Speed:', calcAS(baseAS, build1RAS).toFixed(2));
console.log('  With Fiendhunter Opening Barrage:', calcAS(baseAS, build1OpeningAS).toFixed(2));
console.log('');
console.log('Single Auto (Crit) Damage:');
console.log('  Physical (crit):', autoDmg1.toFixed(0));
console.log('  Passive Magic:', passiveDmg1.toFixed(0));
console.log('  Q On-Hit Magic:', qOnHit1.toFixed(0));
console.log('  Kraken (every 3rd):', krakenProc);
console.log('  TOTAL per crit auto:', (autoDmg1 + passiveDmg1 + qOnHit1).toFixed(0), '(+', krakenProc, 'every 3rd)');
console.log('');

// Fiendhunter true damage when you already would crit
console.log('Fiendhunter Opening Barrage (3 attacks):');
const wouldCritAnyway = 3 * build1.critChance;
console.log('  Expected natural crits in 3 attacks:', wouldCritAnyway.toFixed(1));
console.log('  Those deal +10% true damage instead');
console.log('  True damage per attack:', (autoDmg1 * 0.10).toFixed(0));
console.log('');

// Arc of Ruin damage during R
const arcBase = 320; // Rank 2 ult
console.log('Arc of Ruin (W during R):');
const arcDmg1 = arcBase + (build1.bonusAD * 1.20) + (build1.ap * 0.75);
console.log('  Base:', arcBase, '+ 120% bonus AD (' + build1.bonusAD + ')');
console.log('  Total:', arcDmg1.toFixed(0), 'magic damage');
console.log('');

// Build 2: Kraken + Fiendhunter + Nashors (Hybrid)
console.log('=== BUILD 2: Kraken + Fiendhunter Bolts + Nashors Tooth ===');
const build2 = {
  ad: baseAD + 45,
  bonusAD: 45,
  ap: 80,
  bonusAS: levelBonusAS + 0.40 + 0.40 + 0.50,
  critChance: 0.25,
  hasIE: false,
  gold: 3000 + 2650 + 2900
};

const build2RAS = build2.bonusAS + 0.60;
const qOnHit2 = qOnHitActive(build2.ap);
const nashorsOnHit = 80 * 0.2 + 15;
const autoDmg2 = build2.ad * 2.0;
const passiveDmg2 = autoDmg2 * passiveCritBonus(build2.ap);

console.log('Gold spent:', build2.gold);
console.log('Total AD:', build2.ad.toFixed(1));
console.log('AP:', build2.ap);
console.log('Crit Chance:', (build2.critChance * 100) + '%');
console.log('');
console.log('During R (Q active):');
console.log('  Attack Speed:', calcAS(baseAS, build2RAS).toFixed(2), '(CAPPED at 2.5)');
console.log('');
console.log('Single Auto (Crit) Damage:');
console.log('  Physical (crit):', autoDmg2.toFixed(0));
console.log('  Passive Magic:', passiveDmg2.toFixed(0), '(18% of crit dmg with 80 AP!)');
console.log('  Q On-Hit Magic:', qOnHit2.toFixed(0));
console.log('  Nashors On-Hit:', nashorsOnHit.toFixed(0));
console.log('  Kraken (every 3rd):', krakenProc);
console.log('  TOTAL per crit auto:', (autoDmg2 + passiveDmg2 + qOnHit2 + nashorsOnHit).toFixed(0));
console.log('');
console.log('Arc of Ruin damage:');
const arcDmg2 = arcBase + (build2.bonusAD * 1.20) + (build2.ap * 0.75);
console.log('  Total:', arcDmg2.toFixed(0), 'magic damage (boosted by AP)');
console.log('');

// Build 3: IE + Fiendhunter + PD (Max crit)
console.log('=== BUILD 3: IE + Fiendhunter Bolts + Phantom Dancer ===');
const build3 = {
  ad: baseAD + 75,
  bonusAD: 75,
  ap: 0,
  bonusAS: levelBonusAS + 0.40 + 0.65,
  critChance: 0.75,
  hasIE: true,
  gold: 3500 + 2650 + 2650
};

const build3RAS = build3.bonusAS + 0.60;
const autoDmg3 = build3.ad * calcCritMult(true);
const passiveDmg3 = autoDmg3 * passiveCritBonus(0);

console.log('Gold spent:', build3.gold);
console.log('Total AD:', build3.ad.toFixed(1));
console.log('Crit Chance:', (build3.critChance * 100) + '%');
console.log('');
console.log('During R:');
console.log('  Attack Speed:', calcAS(baseAS, build3RAS).toFixed(2));
console.log('');
console.log('Fiendhunter Opening Barrage VALUE:');
console.log('  With 75% crit, ~2.25 of 3 attacks would crit naturally');
console.log('  Those get 10% TRUE DAMAGE:');
console.log('  True damage per attack:', (autoDmg3 * 0.10).toFixed(0));
console.log('');

// DPS comparison
console.log('=== DPS COMPARISON (During R, sustained) ===');
const calcDPS = (ad, as, critChance, critMult, onHitMagic, apForPassive) => {
  const effectiveAS = Math.min(as, 2.5);
  const avgPhysDmg = ad * (1 + critChance * (critMult - 1));
  const avgPassive = critChance * (ad * critMult * passiveCritBonus(apForPassive));
  return effectiveAS * (avgPhysDmg + avgPassive + onHitMagic);
};

const dps1 = calcDPS(build1.ad, calcAS(baseAS, build1RAS), build1.critChance, 2.3, qOnHitActive(0) + krakenProc/3, 0);
const dps2 = calcDPS(build2.ad, calcAS(baseAS, build2RAS), build2.critChance, 2.0, qOnHitActive(80) + nashorsOnHit + krakenProc/3, 80);
const dps3 = calcDPS(build3.ad, calcAS(baseAS, build3RAS), build3.critChance, 2.3, qOnHitActive(0), 0);

console.log('Build 1 (Kraken/Fiendhunter/IE):', dps1.toFixed(0), 'DPS');
console.log('Build 2 (Kraken/Fiendhunter/Nashor):', dps2.toFixed(0), 'DPS');
console.log('Build 3 (IE/Fiendhunter/PD):', dps3.toFixed(0), 'DPS');
console.log('');

// Ult cooldown comparison
console.log('=== ULTIMATE COOLDOWN (Rank 3, 80s base) ===');
const baseUltCD = 80;
const ultHasteToMult = (haste) => 100 / (100 + haste);
console.log('No Ult Haste:', baseUltCD, 's');
console.log('Fiendhunter (30 Ult Haste):', (baseUltCD * ultHasteToMult(30)).toFixed(1), 's');
console.log('Fiendhunter + Axiom Arc (20 AH + refund):', (baseUltCD * ultHasteToMult(30)).toFixed(1), 's + refund on kills');
console.log('');

// Burst comparison (first 3 autos after R)
console.log('=== BURST DAMAGE (First 3 autos after R cast) ===');
const burst1 = 3 * (autoDmg1 + passiveDmg1 + qOnHit1) + krakenProc + (1.5 * autoDmg1 * 0.10); // 1.5 would crit naturally
const burst2 = 3 * (autoDmg2 + passiveDmg2 + qOnHit2 + nashorsOnHit) + krakenProc + (0.75 * autoDmg2 * 0.10);
const burst3 = 3 * (autoDmg3 + passiveDmg3 + qOnHitActive(0)) + (2.25 * autoDmg3 * 0.10); // 2.25 would crit

console.log('Build 1 burst:', burst1.toFixed(0));
console.log('Build 2 burst:', burst2.toFixed(0));
console.log('Build 3 burst:', burst3.toFixed(0));

// More builds
console.log('');
console.log('=== BUILD 4: Yun Tal Wildarrows + Fiendhunter + IE ===');
// Yun Tal: 50 AD, 40% AS, gains up to 25% crit over time + 30% AS on champion attack
const build4 = {
  ad: baseAD + 50 + 75,
  bonusAD: 50 + 75,
  ap: 0,
  bonusAS: levelBonusAS + 0.40 + 0.40, // Yun Tal + Fiendhunter base
  yunTalBonusAS: 0.30, // Flurry proc
  critChance: 0.25 + 0.25, // Fiendhunter + IE (Yun Tal builds to 25% over time)
  hasIE: true,
  gold: 3100 + 2650 + 3500
};

const build4RAS = build4.bonusAS + 0.60 + build4.yunTalBonusAS; // With Q and Yun Tal proc
const autoDmg4 = build4.ad * calcCritMult(true);
const passiveDmg4 = autoDmg4 * passiveCritBonus(0);

console.log('Gold spent:', build4.gold);
console.log('Total AD:', build4.ad.toFixed(1));
console.log('Crit Chance:', (build4.critChance * 100) + '% (up to 75% with Yun Tal stacks)');
console.log('');
console.log('During R (Q active + Yun Tal Flurry):');
console.log('  Attack Speed:', calcAS(baseAS, build4RAS).toFixed(2));
console.log('');
console.log('Single Auto (Crit) Damage:');
console.log('  Physical (crit):', autoDmg4.toFixed(0));
console.log('  Passive Magic:', passiveDmg4.toFixed(0));
console.log('  Q On-Hit Magic:', qOnHitActive(0));
console.log('  TOTAL per crit auto:', (autoDmg4 + passiveDmg4 + qOnHitActive(0)).toFixed(0));

const dps4 = calcDPS(build4.ad, calcAS(baseAS, build4RAS), 0.75, 2.3, qOnHitActive(0), 0);
console.log('DPS (at 75% crit):', dps4.toFixed(0));
console.log('');

// Build 5: BotRK rush into Fiendhunter + IE
console.log('=== BUILD 5: BotRK + Fiendhunter + IE ===');
const build5 = {
  ad: baseAD + 40 + 75,
  bonusAD: 40 + 75,
  ap: 0,
  bonusAS: levelBonusAS + 0.25 + 0.40,
  critChance: 0.25 + 0.25,
  hasIE: true,
  gold: 3200 + 2650 + 3500
};
// BotRK on-hit: 9% current HP (lets assume 1500 HP target = 135 dmg, falling off)
const botkOnHit = 100; // Average estimate

const build5RAS = build5.bonusAS + 0.60;
const autoDmg5 = build5.ad * calcCritMult(true);

console.log('Gold spent:', build5.gold);
console.log('Total AD:', build5.ad.toFixed(1));
console.log('Crit Chance:', (build5.critChance * 100) + '%');
console.log('');
console.log('During R:');
console.log('  Attack Speed:', calcAS(baseAS, build5RAS).toFixed(2));
console.log('');
console.log('Single Auto (Crit) Damage:');
console.log('  Physical (crit):', autoDmg5.toFixed(0));
console.log('  Passive Magic:', (autoDmg5 * passiveCritBonus(0)).toFixed(0));
console.log('  Q On-Hit Magic:', qOnHitActive(0));
console.log('  BotRK On-Hit:', botkOnHit, '(% current HP - high early, falls off)');
console.log('  TOTAL:', (autoDmg5 + autoDmg5*0.1 + 50 + botkOnHit).toFixed(0));

const dps5 = calcDPS(build5.ad, calcAS(baseAS, build5RAS), build5.critChance, 2.3, qOnHitActive(0) + botkOnHit, 0);
console.log('DPS:', dps5.toFixed(0));
console.log('');
console.log('Arc of Ruin damage:', (320 + build5.bonusAD * 1.20).toFixed(0));
console.log('');

// Gold efficiency comparison
console.log('=== GOLD EFFICIENCY (DPS per 1000g) ===');
console.log('Build 1 (Kraken/Fiendhunter/IE):', (dps1 / (build1.gold/1000)).toFixed(1), 'DPS per 1000g');
console.log('Build 2 (Kraken/Fiendhunter/Nashor):', (dps2 / (build2.gold/1000)).toFixed(1), 'DPS per 1000g');
console.log('Build 3 (IE/Fiendhunter/PD):', (dps3 / (build3.gold/1000)).toFixed(1), 'DPS per 1000g');
console.log('Build 4 (Yun Tal/Fiendhunter/IE):', (dps4 / (build4.gold/1000)).toFixed(1), 'DPS per 1000g');
console.log('Build 5 (BotRK/Fiendhunter/IE):', (dps5 / (build5.gold/1000)).toFixed(1), 'DPS per 1000g');
