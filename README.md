# Airspace Standoff

[![Platform](https://img.shields.io/badge/PLATFORM-WEB_ONLY_(DESKTOP_%7C_MOBILE_%7C_TABLET)-10b981?style=for-the-badge)](#controls-and-platform-support)
[![Dependencies](https://img.shields.io/badge/DEPENDENCIES-ZERO-6366f1?style=for-the-badge)](#technical-overview)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=for-the-badge)](./LICENSE)

Airspace Standoff is a 2D air combat and ground strike simulator played from a top-down radar display. You build and command a custom squadron across 150 x 100 km air combat maps and 240 x 160 km ground attack sectors, managing radar geometry, airspeed, altitude, payload weight, electronic warfare, and weapon loadouts. Every aircraft, missile, radar beam, SAM site, and runway segment runs on the same underlying simulation.

Play in the browser at [airspace-standoff.pages.dev](https://airspace-standoff.pages.dev/) or [farhan-real.github.io/airspace-standoff](https://farhan-real.github.io/airspace-standoff/). Airspace Standoff is web-only and installs as an offline web app (PWA) on desktop, tablet, and mobile browsers. There is no native app or APK.

> [!IMPORTANT]
> Disable the "Dark Reader" browser extension, as it causes UI problems.

## Contents

1. [Overview](#overview)
2. [Game Modes](#game-modes)
3. [Unique Unit and Weapon Behaviors](#unique-unit-and-weapon-behaviors)
   - [Unique Ground Unit Behaviors](#unique-ground-unit-behaviors)
   - [Unique Aircraft Behaviors](#unique-aircraft-behaviors)
   - [Unique Missile, Cannon, and Pod Behaviors](#unique-missile-cannon-and-pod-behaviors)
4. [Core Simulation Rules](#core-simulation-rules)
5. [Enemy AI, Roles, and Doctrines](#enemy-ai-roles-and-doctrines)
   - [Air Combat and Defense Doctrines (14 Doctrines)](#air-combat-and-defense-doctrines-14-doctrines)
6. [Ground Attack and Surface Defenses](#ground-attack-and-surface-defenses)
   - [Full Ground Units List (44 Installation Types)](#full-ground-units-list-44-installation-types)
7. [Difficulty Tiers, Budgets, and Scoring](#difficulty-tiers-budgets-and-scoring)
8. [Full Aircraft Roster (113 Airframes)](#full-aircraft-roster-113-airframes)
9. [Weapons, Pods, and Upgrades (209 Ordnance and 25 Upgrades)](#weapons-pods-and-upgrades-209-ordnance-and-25-upgrades)
   - [Air-to-Air Missiles (77)](#air-to-air-missiles-77)
   - [Air-to-Ground Ordnance (78)](#air-to-ground-ordnance-78)
   - [Built-in Cannons, Gunpods, and Utility Pods (54)](#built-in-cannons-gunpods-and-utility-pods-54)
   - [Hardpoints, Flight Lead Bonuses, and Upgrades (25)](#hardpoints-flight-lead-bonuses-and-upgrades-25)
10. [Hangar, Mission Editor, Inspector, and Replay](#hangar-mission-editor-inspector-and-replay)
11. [Controls and Platform Support](#controls-and-platform-support)
12. [Technical Overview](#technical-overview)
13. [How to Run](#how-to-run)
14. [License](#license)

## Overview

| Area | Scope | Details |
| :--- | :--- | :--- |
| Game Modes | 4 modes | 1P Skirmish, 2P Versus, 1P Dynamic Theater Waves, 1P Ground Attack |
| Map Scale | 150 x 100 km (Air Combat) and 240 x 160 km (Ground Attack) | Altitudes from FL010 (1,000 ft) to FL650 (65,000 ft) |
| Aircraft | 113 airframes, 147 presets | Stealth/6th-gen, air superiority, multirole, strike/CAS, EW, UCAVs, experimental, COFFIN |
| Weapons and Pods | 209 items | 77 A2A missiles, 78 A2G weapons, 16 built-in guns/lasers, 13 gun/laser pods, 25 ECM/TGP/decoy pods |
| Upgrades | 25 subsystems | TFR terrain masking, HTS, CCIP, MITL datalink, DIRCM, Kevlar armor, GaN AESA, COFFIN |
| Ground Units | 44 installation types | VHF and gap-filler radars, LR/MR/SR SAMs, CIWS, hybrid AAA, decoys, 5-segment runways |
| Enemy AI | 0.08 to 1.00 precision scale | Reacts to airframe stats and payload weight, 10 roles, weighted evasive maneuvers |
| Doctrines and Tiers | 14 doctrines, 20 tiers | 7 air combat doctrines and 7 defense doctrines across 10 air and 10 attack tiers |
| Budget Tiers | 9 funding levels | $200M low budget (up to 8 units, 1.75x VP) to $1,000M max surge (up to 40 units, 0.40x VP); standard is $400M (16 units, 1.00x VP) |
| Tools and Docs | Inspector, replay, manual | 6-tab live inspector with 5 telemetry charts, sortie replay, searchable 18-section flight manual |

## Game Modes

| Mode | Map Size | Description |
| :--- | :--- | :--- |
| Single Player Skirmish | 150 x 100 km | Air battle between your custom squadron and an AI wing built around the chosen difficulty tier and air combat doctrine. |
| Two Player Skirmish | 150 x 100 km | Local hotseat versus match using identical cloned rosters in randomized formations, live Blue/Red switching, and pre-identified contacts. |
| Single Player Dynamic Theater | 150 x 100 km | Wave-based battle where friendly and hostile reinforcement wings enter every 80 seconds in escalating waves. |
| Single Player Ground Attack | 240 x 160 km | Strike mission against a ground air defense network. Destroy all primary objectives marked [OBJ] while dealing with SAM belts and QRA interceptors scrambling from enemy airbases. |

## Unique Unit and Weapon Behaviors

The tables below cover only unique unit and weapon mechanics that differ from standard stat behavior. Full lists of every ground installation, aircraft, missile, weapon, pod, and upgrade are in the expandable dropdowns further down.

### Unique Ground Unit Behaviors

| System | Examples | Unique Behavior |
| :--- | :--- | :--- |
| VHF Counter-Stealth | Nebo-M | Uses a separate stealth curve (`pow(rcs, 0.45) * 2.8`), reducing stealth shaping across the sector until the radar is destroyed. |
| Gap-Filler Cueing | 96L6-1, Giraffe AMB | Counters low-altitude terrain cover and lowers nearby long-range SAM floors (S-400 drops from 8,000 ft to 4,800 ft; Patriot drops to 3,600 ft). |
| Finite SAM Racks and Reloads | LR, MR, and SR SAM sites | Tracks finite magazines (6 to 12 missiles), ready racks (3 to 6 cells), acquisition times (1.5s to 4.5s), and active guidance channels (1 to 2). Emptying a rack forces a 20s to 32s reload that can be baited with ITALD or MALD decoys. |
| Network Cueing vs. Organic Radar | S-400, Patriot vs. Buk-M3 | Strategic SAMs lose 52% range when sector EW radars and comms relays fall. Buk-M3 carries its own TELAR radar and keeps its full 38 km range uncued. |
| Passive Emitters | Rapier Optical, Strela-10M, Avtobaza ELINT | Emits no radar signal, triggers no cockpit RWR alert, and cannot be targeted by anti-radiation missiles. |
| EMCON Radar Shutdowns | Active SAMs and EW radars | Detects incoming ARMs 24 to 34 km away and shuts off emissions. Older ARMs (Shrike, AGM-88C, Kh-31P) lose lock; anti-EMCON ARMs (AGM-88E/G, Kh-58UShKE, ALARM Mk2, IAI Harop, SPEAR-EW) retain coordinates and hit anyway. |
| Point Defense and Hybrid Turrets | SeaRAM, Pantsir-S1, 2K22M Tunguska | CIWS intercepts slow subsonic glide bombs (SDB, JDAM) and cruise missiles. Tunguska mixes 10.5 km optical missiles, twin 30mm flak, and a 38% PGM intercept rate. |
| Infrastructure Sabotage | Power Substations, Fuel and Munition Depots | Destroying Power Substations cuts nearby Krasukha-4 jamming by 55%. Fuel Depots trigger a 6 km blast and slow QRA launches by 35%. Munition Depots trigger a 7.5 km blast, lengthen SAM reloads by 80%, and limit new QRA missile loads. |

### Unique Aircraft Behaviors

| Trait | Examples | Unique Behavior |
| :--- | :--- | :--- |
| COFFIN Cockpits | F-15 S/MT, Su-37 COFFIN, F-22C, ADF-11F | Locks turn efficiency at 100% at any speed, removes G-fatigue and G-LOC blackouts, and adds +24% to +30% passive evasion. |
| UCAV Flight Envelope | MQ-99, MQ-101, XQ-58A, S-70, RQ-180 | Pulls up to 20G without blackout, launches from a single 700 m runway segment, and gains full jamming immunity with the Swarm AI Coprocessor. |
| Built-in EW and IR Jammers | Typhoon T4, J-20S, Su-24MP, J-15D, EA-36, Su-39 | Provides 25% to 60% built-in radar jamming plus passive ESM without using a weapon pylon. Su-39 carries a built-in Sukhogruz IR jammer (+18% evasion vs. IR seekers, stacking to 42% with DIRCM). |
| 3D Thrust Vectoring | Su-35S, Su-37, Su-57, F-22A, J-20B, X-02S, CFA-44 | Multiplies base turn rate by 1.20x and unlocks Pugachev's Cobra (+55% evasion brake), which standard fighters cannot execute. |
| Shielded Exhausts vs. Heavy Afterburners | B-21, RQ-180, B-2A, YF-23 vs. MiG-25PD, MiG-31BM, Tu-160M | Shielded nozzles cut IR signature (0.32x to 0.45x) and shrink enemy heat-seeker range, while heavy afterburners amplify IR detection (1.50x to 1.60x). |
| Armored CAS and Short-Field Takeoff | A-10C, Su-25SM3, Su-39; AV-8B+, F-35B, A-29B | Armored CAS jets carry 7 HP titanium hulls with -35% AAA flak damage (up to -75% with Kevlar Belly Armor). AV-8B+, F-35B, and A-29B launch off a single 700 m runway segment. |
| High-Altitude Hypersonic Cruise | Darkstar | Starts at 58,000 ft and cruises above Mach 2.40, flying above medium SAM ceilings. |
| Dynamic External Drag | All pylon-equipped aircraft | Mounted external weapons reduce top speed and increase RCS; firing stores sheds that drag and weight mid-sortie. |

### Unique Missile, Cannon, and Pod Behaviors

| Weapon Type | Examples | Unique Behavior |
| :--- | :--- | :--- |
| Dual-Pulse BVR | PL-15E, PL-15, Astra Mk2, R-77M, K-77ME, I-Derby ER | Coasts after boost burnout, then ignites a second motor pulse inside 22 km (+0.90 Mach and +16% to +18% energy retention) to catch late notches. |
| Ramjet BVR | Meteor, Gokhan, FMRAAM, RVV-AE-PD, JNAAM, Astra Mk3, AIM-152, PL-21, BrahMos-A | Sustains cruise Mach out to maximum range with minimal aerodynamic speed bleed. |
| Home-on-Jam | R-27P, R-27EP, AIM-120D-HOJ, PL-15B HOJ, AIM-260B HOJ | Locks onto enemy radar jammers and high-power radars for +15% to +18% hit chance and +30% to +40% notch resistance. |
| Silent IR BVR | R-27T/ET, PL-10E-ER, AIM-9X Block III, R-77T, IRIS-T SLX, MICA-IR | Passive 38 to 64 km infrared attacks with zero RWR alert, ignoring chaff and 90° Doppler notching. |
| Hypersonic Lofting | Kinzhal, R-37M, K-100, Kh-32 | Climbs into the stratosphere before diving at Mach 4.6 to 6.2. Speeds above Mach 5.0 cannot be intercepted by CIWS. |
| Rearward and 360° Seekers | Python-5, ADMM, ADMM-S | Full-sphere optical seekers that fire behind your aircraft at pursuing fighters without turning around. |
| Area Blast and Anti-Runway | MPBM, MPBM-II, BLU-107 Durandal, BetAB-500ShP, JP233 | MPBM (8.5 km) and MPBM-II (10.5 km) create thermobaric shockwaves hitting nearby planes. Durandal, BetAB-500ShP, and JP233 deal 2.0x structural damage to runways. |
| Lasers vs. CAS Cannons | PLSL, DE-Pulse, GAU-8, GSh-6-30, GSh-30-2, GAU-13, GAU-12, BK-37 | Lasers hit instantly but spike heat signature (1.3x to 1.7x) and lose 45% to 80% strength in clouds. Heavy CAS rotary cannons and BK-37 37mm tungsten pods deal 1.55x to 2.0x ground damage at 85% to 100% armor piercing. |

## Core Simulation Rules

### Radar, Identification, and Rules of Engagement

Detection range scales with the fourth root of radar cross-section:

```text
R_detect = R_0 * (RCS / 1.0)^0.25 * K_aspect * K_clutter * K_weather * K_jamming
```

Turning 90° broadside to a radar increases reflection by 1.3x to 4.8x. Weather clouds weaken radar by 4% per cell, scatter optical and laser beams, and can generate false ghost echoes (BOGEY [?]).

Unknown contacts start unverified until scanned for 5.5s (11.0s for stealth jets) or closed inside 18 km (28 km with IRST). Firing on an unverified contact costs -600 VP. Damaging a civilian airliner costs -500 VP, and shooting one down costs -2,000 VP. In air combat modes, once 3 or fewer enemy aircraft remain, an orbital satellite radar uplink reveals the survivors regardless of stealth or cloud cover.

### Flight Kinematics and Pilot Stress

Flying within 12% of an aircraft's corner velocity gives 100% turn authority. Four throttle steps control speed and heat signature: Idle (0.70x heat), Cruise (1.0x), Mil Power (dry climb), and Afterburner (1.45x heat).

High-G turns build pilot stress. Past 0.65 stress, Tunnel Vision sets in (-30% turn rate, -25% defense). Reaching 0.95 triggers a 2.8-second G-LOC blackout. Ordering Return to Base (R) sends an aircraft behind x <= 32 km for full repair and rearming in 3.5s (1.8s with a TACAN Beacon).

### Missile Guidance, Salvos, and the Maneuver Deck

Missiles use proportional navigation (`a_n = N * V_c * lambda_dot`) with turn rate caps (1.4 to 3.8 rad/s), drag bleed, and kinetic overshoot when targets break hard inside minimum range.

Multi-missile salvos raise hit chance by +12% per extra missile (up to +30%). Mixing an active radar missile (ARH) with an infrared or optical missile (IIR/EO) adds a +25% mixed-seeker bonus and cuts target evasion by 45%.

Defensive maneuvers spend command tokens, which regenerate up to 8.0. You can manually trigger Doppler Notch, Barrel Roll, Cobra, Split-S, Chaff Salvo, or Zoom Climb whenever you have tokens.

## Enemy AI, Roles, and Doctrines

Enemy pilots evaluate their own live airframe stats, remaining weapon weight (Wr), energy state, pilot stress, and loadout. Skill scales from 0.08 to 1.00 across the ten air difficulty tiers:

| Difficulty Tier | Precision | Maneuver Chance | Cooldown | Notch Rate | Reaction Reach |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Permissive (CADET) | 0.08 | 58% | 9.5s | 12% | 11.5 km |
| Buffer Zone | 0.16 | 65% | 8.5s | 18% | 13.0 km |
| Contested (VETERAN) | 0.28 | 72% | 7.5s | 24% | 15.0 km |
| Escalated Airspace | 0.42 | 78% | 6.8s | 30% | 17.0 km |
| Hostile (ELITE) | 0.56 | 83% | 6.0s | 36% | 19.0 km |
| Forward Combat Zone | 0.68 | 87% | 5.4s | 42% | 21.0 km |
| High-Threat (ACE) | 0.78 | 90% | 4.8s | 48% | 23.0 km |
| Fortified Airspace | 0.87 | 93% | 4.3s | 54% | 25.0 km |
| Air Denial (MASTER) | 0.94 | 96% | 3.8s | 60% | 27.0 km |
| Extreme (LEGEND) | 1.00 | 98% | 3.2s | 68% | 30.0 km |

At low tiers (0.08 to 0.16), enemy pilots fly straight pursuit at cruise throttle, react late, ignore weapon weight, and rely mostly on break turns and barrel rolls. Through mid tiers (0.28 to 0.68), they adjust standoff distance for heavy loads, drop TFR strike jets below 10,000 ft, throttle toward corner speed, flank with stealth airframes, and change altitude to intercept low flyers. At top tiers (0.78 to 1.00), pilots fly around their airframe's specific strengths: thrust-vectoring fighters push corner-speed merges, use Cobras, and drop to Idle against IR missiles; light low-RCS fighters flank; stiff interceptors like the MiG-31BM stay fast at BVR and drag away from turning fights; and heavy jets press closer once fired missiles drop their weight.

### Tactical Roles

| Role | In-Flight Behavior |
| :--- | :--- |
| Standoff Sniper | Cruises at FL420 to FL500, fires long-range ramjets (PL-21, R-37M, AIM-260), and cranks at the edge of its radar gimbal (0.50 to 0.95 rad) to hold datalink while limiting return fire. |
| High-Speed Interceptor | Fast sprinters (MiG-31BM, Darkstar, F-15EX) flying lead-intercept paths on military or afterburner thrust. |
| WVR Dogfighter | Agile fighters (Su-35S, Rafale C, F-16V) closing to visual range and holding corner velocity for high-G shots. |
| Swarm Flight Screen | UCAVs (MQ-99, MQ-101) flying ahead of the formation to bait missiles and fire micro-missile volleys. |
| Formation Escort | Stays near the Flight Lead or bombers and targets bandits locking onto its protected aircraft. |
| Stealth Ambush | Low-RCS fighters (F-22A, Su-57, J-20) flying outer map corridors at lower throttle to catch beam angles before shooting. |
| Strike Interdiction | Strike jets flying low (FL055 to FL140) to drop bunker penetrators, clusters, or anti-runway bombs. |
| SEAD Escort | EW aircraft orbiting 36 to 56 km out under a jamming blanket while firing ARMs at emitting radars. |
| Air Dominance Sweep | Multirole fighters pushing forward merges, screening strike flights, and setting up 2-ship crossfires. |
| Command Flagship | Squadron leader in a 5th-gen or experimental airframe carrying pulse lasers, railguns, and post-stall maneuvers. |

### Evasive Maneuvers and Command Limits

When a missile approaches, the AI weighs its defensive options using seeker type, airframe agility, weapon weight, pilot stress, airspeed, and 3D thrust vectoring:

| Maneuver | Behavior |
| :--- | :--- |
| Doppler Notch and Chaff | Turns 90° to the threat radar and drops chaff to break radar lock. Heading error narrows from +/-36° on Cadet to +/-10° on Legend. |
| High-G Barrel Roll | Spiral climb and roll to force ProNav lead lag; favored by light, agile jets with low stress. |
| Pugachev's Cobra | Rapid aerodynamic pitch brake used by TVC aircraft inside 15 km. |
| Split-S Dive | Rolls inverted and dives below SAM floors to gain speed; favored by heavy, stiff, or slow aircraft. |
| Emergency Chaff Salvo | Releases a dense chaff corridor against radar seekers. |
| Zoom Climb | Converts spare airspeed into altitude above AAA flak and SHORAD ceilings. |

Enemy commanders also operate under attention limits: 1 active focus slot on Cadet through Contested, 2 slots on Escalated through High-Threat, and 3 slots on Fortified through Extreme. Priority goes to aircraft facing inbound missiles, low health, or active radar locks, while unfocused wingmen fly at 0.55x turn rate and 0.72x reaction distance. Shooting down the enemy Flight Lead causes 1.8s to 6.0s of confusion across surviving wingmen (weapons hold and 40% throttle) until a replacement takes command. Flights operate in 2-ship pairs spaced 4.5 to 7.0 km apart and fall back toward friendly base cover once losses pass their threshold.

### Air Combat and Defense Doctrines (14 Doctrines)

<details>
<summary><b>Click to expand: All 7 air combat doctrines and 7 ground attack defense doctrines</b></summary>
<br>

#### Air Combat Doctrines (Skirmish and Dynamic Theater)

| Doctrine | Fleet Composition | Behavior |
| :--- | :--- | :--- |
| Balanced | Standard mix of aircraft and loadouts for the tier. | Standard BVR range, role-based positioning, normal Pk gates and RTB pacing. |
| Aggressive Rush | Fast interceptors, agile dogfighters, WVR missiles, gunpods. | Pushes +16% throttle, closes to 12 km, lowers Pk gate (-6%), fires larger salvos, rarely RTBs. |
| Long-Range Standoff | Heavy BVR fighters, ULR missiles, Meteors, AESA radars. | Climbs +6,000 ft, cranks 60° at 44 to 68 km, drags away inside 44 km, notches often. |
| Stealth Ambush | High share of stealth jets, internal bays, RAM coatings, IR missiles. | Routes along north/south map edges at cooler cruise (-8% heat), waits for higher-Pk (+6%) shots. |
| Drone Swarm | Massed UCAV waves, MAM micro-missiles, MALD decoys. | Pushes wide drone screens ahead of manned leads, launches MALDs at 68 km, skips RTB. |
| Electronic Jamming | Up to 2 EW aircraft with heavy ECM pods and ARMs. | Keeps jammers orbiting at 36 to 54 km while fighters screen forward; hunts enemy sensors and EW jets. |
| Defensive Hold | Durable fighters, extra chaff, titanium armor, RTB beacons. | Orbits near home base until attackers cross mid-map, demands +10% Pk, RTBs early. |

#### Ground Attack Defense Doctrines (240 x 160 km IADS)

| Doctrine | Extra Deployments | Defense Behavior |
| :--- | :--- | :--- |
| Balanced Defense | Standard layout for the tier. | Normal SAM ranges, moderate EMCON shutdown rate, steady QRA scramble timing. |
| Silent Radar Ambush | +1 passive optical/IR SHORAD, +1 decoy site. | Holds SAM fire deeper inside range (-16%), +20% EMCON shutdown chance at 34 km, flanking CAP. |
| Fast Air Scramble | +1 airborne CAP fighter at mission start. | 35% faster scramble timers, +25% pair-launch chance, aggressive forward intercepts. |
| Heavy SAM Wall | +1 LR SAM, +1 MR SAM, +1 EW surveillance radar. | 22% faster SAM reloads, fires early at max range, keeps guidance radars transmitting. |
| Heavy Jamming Shield | +1 ground jammer, +1 power substation, +1 decoy. | Raises ground jamming output by +25% (up to 85% cap) against radars and guided bombs. |
| Tight Base Defense | +1 CIWS turret, +1 Tor SHORAD near objectives. | +14% CIWS accuracy and 20% faster cycles; CAP orbits tightly over objectives. |
| Low-Altitude Flak Belt | +2 AAA flak guns, +1 gap-filler radar. | AAA fires 28% faster with +15% accuracy while the gap-filler removes low-altitude terrain cover. |

</details>

## Ground Attack and Surface Defenses

### Runways and Armor Classes

Each airbase runway has five 700 m concrete segments (7 HP, Fortified each; 3,500 m total). Aircraft need a contiguous intact strip to launch: 4 segments for heavy bombers, MiG-31BM, and Darkstar; 3 segments for standard fighters; 2 segments for light, CAS, and STOL jets; and 1 segment for AV-8B+, F-35B, A-29B, and UCAVs.

Ground targets fall into three armor classes. Soft targets take 100% damage from all weapons. Armored targets take 100% damage from ATGMs, PGMs, cruise missiles, ARMs, or weapons with at least 0.70 armor piercing (65% from light rockets and clusters). Fortified targets reduce light rockets and fragmentation to 20% damage and mid-AP weapons to 50%; bunker penetrators deal full 1.0x damage, and anti-runway bombs deal 2.0x against runways.

### Full Ground Units List (44 Installation Types)

<details>
<summary><b>Click to expand: All 44 surface installation types</b></summary>
<br>

#### 1. Surveillance, VHF, Gap-Filler, and Hardened Radars (7)

| Installation | Armor and HP | Range | Floor | Role and Behavior | VP |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Nebo-M VHF Surveillance Radar | Soft (6 HP) | 135 km | 3,500 ft | Long-wave radar weakening VLO stealth shaping by 2.8x; cues LR SAMs. | +300 |
| Hardened Strategic Radome | Fortified (13 HP) | 122 km | 2,400 ft | Concrete-shielded EW radar (1.5x counter-stealth); resists light rockets and frag. | +420 |
| 91N6E Big Bird 3D Radar | Armored (7 HP) | 110 km | 2,800 ft | High-power 3D phased-array radar feeding tracks to S-400, Patriot, and HQ-9B sites. | +320 |
| 96L6-1 Mast Gap-Filler Radar | Soft (5 HP) | 78 km | 900 ft | Mast-mounted low-altitude radar stripping terrain cover and lowering LR SAM floors. | +260 |
| Giraffe AMB Mobile Gap-Filler | Soft (4 HP) | 64 km | 850 ft | Mobile 3D gap-filler tracking low strike aircraft down to 850 ft. | +220 |
| Early Warning Radar | Soft (5 HP) | 65 km | 2,500 ft | Sector search radar feeding target data to long-range SAM rings. | +250 |
| Mobile Radar Van | Soft (4 HP) | 42 km | 1,000 ft | Forward sensor truck hidden until it transmits; watches border approaches. | +150 |

#### 2. Long, Medium, and Short-Range SAM Batteries (11)

| Battery | Class | Armor and HP | Magazine / Rack | Range and Speed | Floor (Uncued / Cued) | Notes | VP |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S-300V4 Antey-2500 | LR SAM | Armored (9) | 8 / 4 rack (1 active) | 74 km (M 5.2) | 9,500 / 6,000 ft | Heavy 4 HP warhead; wide turn radius makes it vulnerable to 90° Doppler notching. | +400 |
| S-400 Triumf Battery | LR SAM | Armored (8) | 12 / 4 rack (2 active) | 66 km (M 4.8) | 8,000 / 4,800 ft | 3.5 HP area-denial SAM; loses 52% range without EW radar cueing. | +380 |
| HQ-9B Long-Range SAM | LR SAM | Armored (8) | 12 / 4 rack (2 active) | 60 km (M 4.4) | 7,000 / 4,200 ft | AESA track-via-missile SAM with +14% notch resistance. | +370 |
| MIM-104F Patriot PAC-3 | LR SAM | Armored (7) | 12 / 4 rack (2 active) | 56 km (M 4.5) | 6,000 / 3,600 ft | Agile hit-to-kill SAM (+16% anti-notch) with a 26s reload every 4 shots. | +360 |
| 9K37M3 Buk-M3 TELAR | MR SAM | Armored (6) | 8 / 4 rack (1 active) | 38 km (M 3.3) | 3,500 / 2,400 ft | Built-in fire-control radar; keeps firing at full range if EW radars fall. | +280 |
| NASAMS-3 AMRAAM-ER | MR SAM | Armored (5) | 12 / 6 rack (2 active) | 34 km (M 3.2) | 3,200 / 2,200 ft | Fast-reloading networked launcher firing low-RCS AMRAAM-ER missiles. | +260 |
| MIM-23 Hawk Phase III | MR SAM | Soft (4) | 6 / 3 rack (1 active) | 30 km (M 2.7) | 3,400 / 2,400 ft | Upgraded medium SAM guarding border outposts and forward airfields. | +230 |
| 2K12 Kub (SA-6 Gainful) | MR SAM | Soft (4) | 6 / 3 rack (1 active) | 26 km (M 2.6) | 3,600 / 2,600 ft | Older semi-active medium SAM vulnerable to chaff and jamming. | +220 |
| 9K332 Tor-M2 SHORAD | SR SAM | Armored (5) | 8 / 4 rack (1 active) | 16 km (M 2.6) | 1,000 ft | Point-defense SAM hitting low aircraft and intercepting slow glide bombs (45%). | +200 |
| Rapier Optical SHORAD | SR SAM | Soft (4) | 8 / 4 rack (1 active) | 14 km (M 2.4 EO) | 1,000 ft | Passive optical tracker: no radar emissions, no RWR warning, immune to ARMs. | +190 |
| Strela-10M / Avenger IR | SR SAM | Soft (3) | 8 / 4 rack (1 active) | 10.5 km (M 2.2 IIR) | 1,000 ft | Passive IR seeker: no RWR alert; countered by Idle throttle and DIRCM. | +160 |

#### 3. Point-Defense CIWS and Low-Altitude AAA Flak (6)

| Battery | Class | Armor and HP | Range and Ceiling | Behavior | VP |
| :--- | :--- | :--- | :--- | :--- | :--- |
| SeaRAM / Land Phalanx | CIWS | Armored (5) | 7.5 km PD (14 km) | Fast-cycling (2.4s) 62% base PGM intercept against SDBs, glide bombs, and subsonic cruise missiles. | +220 |
| Pantsir-S1 Hybrid CIWS | CIWS | Armored (6) | 7.5 km PD / 6.5 km gun | 55% PGM intercept plus twin 30mm guns below 11,000 ft (0.8 HP hit). | +220 |
| 2K22M Tunguska Hybrid | AAA / SAM | Armored (5) | 10.5 km SAM / 6.0 km gun | Fires 9M311 EO missiles to 10.5 km (8/4 rack), 30mm flak inside 6.0 km (13,500 ft), and intercepts PGMs (38%). | +185 |
| Gepard Twin 35mm SPAAG | AAA | Armored (5) | 8.5 km / 15,000 ft | Twin 35mm armored flak (0.95 HP hit) plus 32% slow glide-bomb interception. | +150 |
| S-60 / 57mm Proximity Flak | AAA | Soft (4) | 11.0 km / 20,000 ft | Medium-altitude airburst flak (1.1 HP hit) threatening medium-alt LGB drops. | +140 |
| ZSU-23-4M4 Shilka AAA | AAA | Soft (4) | 7.0 km / 12,500 ft | Optical quad 23mm gun (0.7 HP hit); passive targeting (no ARM lock). | +120 |

#### 4. EW, Comms, Decoys, Airbases, and Logistics (20)

| Installation | Category | Armor and HP | Range / Blast | Effect | VP |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Krasukha-4 Ground Jammer | EW Jammer | Armored (7) | 52 km radius | 65% broadband jamming; loses 55% output if its Power Substation falls. | +280 |
| EW Jammer Station | EW Jammer | Armored (6) | 36 km radius | 50% sector radar jamming; emits RF and can be hit with ARMs. | +250 |
| Avtobaza-M Passive ELINT | EW ELINT | Soft (5) | 95 km reach | Zero RF emissions (ARM-immune); tracks active attacker radars silently. | +260 |
| C4I Microwave Relay Tower | Comms | Soft (5) | 55 km link | Links EW radars to SAMs (extends cueing from 90 to 135 km); knocking it out isolates local SAMs. | +240 |
| SAM Radar Decoy Emitter | Decoy | Soft (2) | 48 km spoof | Mimics S-400 radar sweeps to draw ARMs; exposed by any TGP or a 22 km flyby. | 0 |
| Thermal and Visual Mockup | Decoy | Soft (2) | 42 km spoof | Adds diesel heat generators to RF spoofing; needs a 45 km+ TGP or 15 km flyby to expose. | 0 |
| Command Bunker | C2 Bunker | Fortified (18) | Primary [OBJ] | Underground HQ; destroying it slows local SAM reactions by +40%. | +800 |
| Mobile Sector Command Post | C2 Station | Armored (10) | 55 km link | Armored command post syncing tracks for nearby SAMs; hidden until active. | +350 |
| Runway Strip Segment | Airbase | Fortified (7) | 700 m (5x strip) | 5 contiguous sections; cutting the strip grounds QRA launches (+450 VP base neutralization). | +220 |
| Military Airbase Runway | Airbase | Fortified (14) | Single strip | Single-block runway that scrambles QRA jets until cratered. | +650 |
| Hardened Aircraft Shelter | Airbase | Fortified (10) | Primary [OBJ] | Concrete bunker housing QRA fighters; destroying it kills parked jets inside (+140 VP each). | +420 |
| Aircraft Readiness Hangar | Airbase | Armored (8) | Storage | Armored hangar holding standby fighters; bombing it destroys stored aircraft. | +280 |
| Open Aircraft Dispersal Pad | Airbase | Soft (3) | Storage | Unprotected ramp that triggers fast dispersal launches (0.50x timer) when threats approach. | +180 |
| Strategic Fuel Depot | Logistics | Soft (8) | 6.0 km (-5 HP) | Secondary explosion on destruction; slows QRA launches by +35%. | +200 |
| Forward Munition Depot | Logistics | Armored (10) | 7.5 km (-6 HP) | Large secondary blast, +80% SAM reload delay, and reduced ammo on new QRA launches. | +300 |
| Airbase Logistics Hub | Logistics | Armored (8) | 4.5 km (-4 HP) | Speeds up local QRA launches by 18% while intact; explodes when destroyed. | +260 |
| Allied Munitions Center | Logistics | Fortified (inf) | Safe Zone | Indestructible friendly depot handling RTB repair and rearming. | 0 |
| Grid Power Substation | Infrastructure | Soft (7) | 55 km grid | Powers ground jammers; destroying it cuts nearby Krasukha output by 55%. | +200 |
| Strategic Supply Bridge | Infrastructure | Fortified (9) | Primary [OBJ] | Reinforced rail bridge supplying airfields and heavy SAM reloads. | +450 |
| Air Defense Assembly Plant | Infrastructure | Armored (12) | Primary [OBJ] | Industrial plant manufacturing SAM interceptors and guidance electronics. | +550 |

</details>

## Difficulty Tiers, Budgets, and Scoring

Air combat has 10 tiers scaling from Permissive Sector (0.50x, $150M enemy cap) through Buffer Zone (0.75x), Contested Airspace (1.00x), Escalated Airspace (1.25x), Hostile Airspace (1.50x), Forward Combat Zone (1.75x), High-Threat Sector (2.00x), Fortified Airspace (2.30x), and Air Denial Zone (2.60x) up to Extreme Threat Sector (3.20x, $600M enemy cap).

Ground Attack has 10 matching multipliers across Unprepared Garrison (0.50x), Border Outpost (0.75x), Forward Garrison (1.00x), Fortified Belt (1.25x), Integrated Air Defense (1.50x), Hardened Command Sector (1.75x), Dense Air Defense Sector (2.00x), Layered Defense Corridor (2.30x), Heavy Integrated Defense (2.60x), and Strategic Air Denial (3.20x).

Player squadron funding spans 9 budget tiers, from a $200M low budget (up to 8 aircraft, 1.75x score) through $400M Standard (up to 16 aircraft, 1.00x) up to $1,000M Maximum Surge (up to 40 aircraft, 0.40x).

Final sortie score is calculated as:

```text
Final Score = (Base Combat VP + Time Bonus) * Difficulty Multiplier * Budget Multiplier
```

The local Top 10 leaderboard displays each entry's difficulty name with its multiplier (such as Contested Airspace (1.00x) or Extreme Threat Sector (3.20x)), matching the labels shown in the Hangar, Mission Editor, and After Action Report.

## Full Aircraft Roster (113 Airframes)

<details>
<summary><b>Click to expand: All 113 aircraft across 7 categories</b></summary>
<br>

#### 1. Stealth and 6th-Gen (20)
Very low RCS (< 0.01 m², down to 0.0001 m²), internal weapon bays (up to 8 on J-36), up to 105 km 140° GaN AESA radars, supercruise (Mach 1.50 to 1.65), 1-segment STOVL launch on F-35B, and built-in 25% jamming + passive ESM on J-20S.

- 5th-Gen Core (8): F-22A Raptor, YF-23 Black Widow II, F-35A Lightning II, Su-57 Felon, J-20 Mighty Dragon, Su-75 Checkmate, FC-31 Gyrfalcon, J-35 Carrier Stealth
- Variants and 6th-Gen (12): F-35B (STOVL), F-35C (Carrier), F-22A+ Super Raptor, J-20B (WS-15 TVC), J-20S Twin-Seat (EW/C2), TAI TF Kaan, KAI KF-21EX Block III, HAL AMCA Mk1, BAE / GCAP Tempest, FCAS NGF, Chengdu J-36 Heavy 6th-Gen, Shenyang J-50 Tailless

#### 2. Air Superiority and Interceptors (20)
High-altitude Mach 1.88 to 2.05 sprints (MiG-31BM, MiG-25PD), 3D TVC post-stall turns (Su-35S, Su-30MKI, MiG-35S), up to 14 Type X pylons (F-15EX), centerline BrahMos-A (Su-30MKI), and built-in 25% ECRS Mk2 jamming on Typhoon Tranche 4.

- Heavy and TVC Core (8): MiG-31BM Foxhound, F-15EX Eagle II, Su-35S Flanker-E, Su-30SM Flanker-H, Eurofighter Typhoon, Dassault Rafale C, J-16 Red Eagle, F-14D Super Tomcat
- Expanded Roster (12): F-15C Golden Eagle, F-15JSI Super Interceptor, Su-27SM3 Flanker-B Mod, Su-30MKI Flanker-H+, Shenyang J-11BG Flanker, Shenyang J-15T Flying Shark, MiG-25PD Foxbat-E, MiG-35S Fulcrum-F, F-4E Terminator 2020, Super Mirage 4000, F-14B Bombcat, Eurofighter Tranche 4 (ECRS Mk2)

#### 3. Multirole Fighters (20)
9G to 9.5G turn rates, low-cost $9.5M to $15M light fighters (F-5EM, FA-50, Tejas Mk1A, JF-17 Block III, Mirage F1EQ), carrier jets (F/A-18F, Rafale M), and semi-stealth conformal bays (KF-21).

- Core (8): Mirage 2000-5, HAL Tejas Mk2 MWF, F-16V Viper, MiG-29K Fulcrum-D, JAS-39E Gripen, F/A-18E Super Hornet, Mitsubishi F-2A Viper Zero, KAI KF-21 Boramae
- Light, Carrier, and Modern (12): JF-17 Block III Thunder, KAI FA-50 Block 20, HAL Tejas Mk1A, JAS-39C Gripen, F-16C Block 52+ Viper, F/A-18C+ Legacy Hornet, F/A-18F Block III Rhino, Chengdu J-10C Vigorous Dragon, Dassault Rafale M (F4), MiG-29SMT Fulcrum-E, Mirage F1EQ, F-5EM Tiger II (AESA)

#### 4. CAS, Interdictors, and Bombers (23)
7 HP titanium armor (-35% AAA flak) on A-10C, Su-25SM3, and Su-39; Mach 1.32 to 1.48 rotary-cannon CAS speed on MiG-27K, A-16A, and F-16XL; 31,750 kg across 16 stations on B-52H; 0.00008 m² RCS on B-21.

- Armored and Fast CAS (6): A-10C Warthog, Su-25SM3 Frogfoot, Su-39 Frogfoot-T, AV-8B+ Harrier II Plus, MiG-27K Flogger-J2, A-16A Viper CAS Tankbuster
- Interdictors (10): A-29B Super Tucano, SEPECAT Jaguar GR.3A, Mirage 2000D Strike, JH-7A Flying Leopard, Su-24M2 Fencer-D, Tornado GR.4, F-111F Aardvark, F-16XL Strike Falcon, F-117A Nighthawk, F-15E Strike Eagle
- Heavy Bombers (7): Su-34 Fullback, B-52H Stratofortress, B-1B Lancer, Tu-160M White Swan, B-2A Spirit, FB-22 Strike Raptor, B-21 Raider

#### 5. Electronic Warfare and SEAD (7)
Broadband jamming up to 125 km, passive ESM emitter mapping, built-in 40% to 60% jamming (Su-24MP, J-15D, EA-36), and heavy Type H SEAD pylons.

- Airframes (7): Su-24MP Fencer-F, Tornado ECR, EF-111A Raven, EA-18G Growler, J-15D Carrier Growler, J-16D EW Striker, EA-36 Barricader

#### 6. Swarm and Strike UCAVs (9)
15G to 20G limits with no G-LOC, 1-segment runway launch, $4.0M swarm drones (MQ-99), 98 km stealth sensor hubs (RQ-180, 0.0001 m² RCS), and 2,950 kg strike drones (MQ-20, S-70).

- Airframes (9): MQ-99 Swarm Drone, MQ-101 Agile Swarm Drone, XQ-58A Valkyrie, Bayraktar Akinci UCAV, MQ-28 Ghost Bat, MQ-20 Avenger, Bayraktar Kizilelma, Sukhoi S-70 Okhotnik, RQ-180 White Bat

#### 7. Experimental, Superfighters, and COFFIN (14)
Forward-swept wings, Mach 2.40 cruise (Darkstar), pulse lasers and EML railguns, and enclosed COFFIN cockpits (16G to 20G, locked 100% turn efficiency, no G-LOC, +24% to +30% passive dodge).

- Demonstrators (4): F-15 S/MTD ACTIVE, Su-47 Berkut, Su-37 Terminator, Grumman X-29A
- Superfighters (6): X-02S Strike Wyvern, ADFX-01 Morgan, CFA-44 Nosferatu, Darkstar Hypersonic Penetrator, X-40 Nightmare, XFA-36B Game
- COFFIN Conversions (4): F-15 S/MT [COFFIN], Su-37 Super Flanker [COFFIN], F-22C Raptor II [COFFIN], ADF-11F Raven [COFFIN]

</details>

## Weapons, Pods, and Upgrades (209 Ordnance and 25 Upgrades)

### Air-to-Air Missiles (77)

<details>
<summary><b>Click to expand: All 77 air-to-air missiles across 6 families</b></summary>
<br>

#### 1. Medium and Long-Range Active BVR (18)
56 to 104 km ARH missiles (Mach 3.3 to 4.5), including compact 1-slot rails (MICA-EM, Astra Mk1, I-Derby ER), dual-pulse surges inside 22 km (PL-15E, Astra Mk2, R-77M, K-77ME), and micro-AESA anti-notch seekers (AAM-4B, AIM-120D-3).

- MICA-EM, R-77, Astra Mk1, PL-12, AIM-120C-7, Gokdogan, R-77-1, AAM-4, I-Derby ER, AIM-120D, PL-15E, TC-2C, AAM-4B, Astra Mk2, AIM-120D-3, R-77M, PL-15, K-77ME

#### 2. Legacy BVR and Silent IR BVR (14)
Lower-cost 48 to 80 km older BVR missiles (plus the 108 km AIM-54C on Tomcats) alongside 44 to 64 km passive IR BVR missiles that give no RWR warning and ignore chaff and Doppler notching.

- Legacy BVR (8): Aspide Mk1, AIM-7M, Skyflash, AIM-7P, Super 530D, R-27R, R-27ER, AIM-54C Phoenix
- Silent IR BVR (6): R-27T, R-27ET, PL-10E-ER, AIM-9X Block III, R-77T, IRIS-T SLX

#### 3. Ramjets and Home-on-Jam (13)
Variable-flow ramjets (80 to 130 km, Mach 4.0 to 5.0) sustain cruise speed out to max range; HOJ seekers gain +15% to +18% Pk against jammers and high-power radars (AIM-260B HOJ pairs 0.0005 m² stealth with HOJ).

- Ramjets (8): Gokhan, Meteor, FMRAAM, RVV-AE-PD, JNAAM, Astra Mk3 Gandiva, AIM-152 AAAM, PL-21
- Home-on-Jam (5): R-27P, R-27EP, AIM-120D-HOJ, PL-15B HOJ, AIM-260B HOJ

#### 4. Ultra-Long-Range and Hypersonic (7)
112 to 145 km interceptors (Mach 4.2 to 5.8). AIM-260 fits internal stealth bays (0.0005 m² RCS); R-37M and K-100 loft into the stratosphere for 5 to 6 HP bomber kills.

- R-33S, AIM-260 JATM, R-37M Axehead, AIM-174B (SM-6), PL-17, KS-172, K-100

#### 5. WVR Dogfight IR and Optical (15)
14 to 38 km high-off-boresight (90°) seekers (Mach 2.5 to 3.2). Python-5 supports 180° rearward shots; IRIS-T, AAM-5B, and MICA-IR filter decoys at 75% to 80%.

- R-60M, AIM-9M, Magic 2, Python-4, AAM-3, R-73, Bozdogan, PL-10, Python-5, AIM-9X-2, R-74M2, AAM-5B, IRIS-T, ASRAAM, MICA-IR

#### 6. Swarm Micro and Area Burst (10)
High-capacity 6x to 12x racks (Starstreak Mach 3.8 optical darts, CUDA 8x half-length hit-to-kill, ADMM 360° sphere volleys) plus MPBM and MPBM-II 8.5 to 10.5 km thermobaric blasts.

- Swarm and Micro (6): MAM, ATASK Starstreak, CACM-6, AIM-260X Peregrine, SADM-8, CUDA Hit-to-Kill
- Area Burst (4): ADMM-S, ADMM, MPBM, MPBM-II

</details>

### Air-to-Ground Ordnance (78)

<details>
<summary><b>Click to expand: All 78 air-to-ground weapons across 10 families</b></summary>
<br>

#### 1. Unguided Iron Bombs (7)
8.5 to 12.5 km cheap, jamming-immune blast bombs (2 to 22 HP). FAB-1500 and centerline FAB-3000 crack Fortified bunkers on direct hits.

- OFAB-250, Mk-82 Snakeye, Mk-83, FAB-500, Mk-84, FAB-1500, FAB-3000

#### 2. Cluster Dispensers (6)
15 to 74 km area weapons (5.5 to 7.0 km splash) for grouped SAMs, AAA, fuel depots, and exposed aircraft.

- CBU-87 CEM, RBK-500 SPBE-D, RBK-500U PTAB-1M, CBU-97 SFW, CBU-105 WCMD, AGM-154A JSOW-A

#### 3. Glide Bombs and SDBs (9)
26 to 78 km GPS/INS and tri-mode MMW/IIR glide weapons (8x internal SDB racks, 1-slot SPEAR-3 mini-cruise, stealth BROACH JSOW-C).

- FAB-500 UMPK, GBU-38 JDAM, KAB-500S, GBU-32 JDAM, GBU-39 SDB, SPEAR-3, GBU-53 StormBreaker, GBU-31 BLU-109, AGM-154C JSOW-C

#### 4. Laser and Dual-Mode Bombs (7)
18 to 30 km precision bombs (3.5 to 10 HP). Paveway IV and GBU-54 combine GPS/INS with laser guidance to work through heavy cloud decks.

- KAB-250L, GBU-12, KAB-500L, Paveway IV, GBU-16, GBU-54 LJDAM, GBU-10

#### 5. Bunker Penetrators and Anti-Runway (8)
Durandal, BetAB-500ShP, and JP233 deal 2.0x damage to runways; GBU-28 (18 HP), GBU-57 MOP (28 HP), and TAURUS (115 km stealth cruise) break underground C2 bunkers.

- BLU-107 Durandal, BetAB-500ShP, JP233, GBU-24 Paveway III, KAB-1500L-Pr, GBU-28, GBU-57 MOP, TAURUS KEPD-350

#### 6. Saturation and Laser Rockets (9)
11 to 19 km Mach 2.0 to 2.6 salvo pods immune to radar jamming. S-25L/OFM 340mm laser rockets deal 8.5 HP against bunkers.

- Hydra-70 (16x), S-8KOM (10x), Zuni 127mm (8x), CRV7-MPSM (12x), S-13OF (8x), S-24B (4x), S-25L/OFM (4x), APKWS-II (12x), CRV7-PG (10x)

#### 7. Tactical ATGMs (9)
14 to 42 km anti-armor and shelter killers (3.5 to 8.0 HP). Longbow, JAGM, and Brimstone II use MMW seekers to see through clouds; Kh-38ML flies at Mach 2.4.

- AGM-114L Longbow Hellfire, AGM-179A JAGM, Kh-25ML, AGM-65E2, AGM-65G, Spike-NLOS, Brimstone II, Kh-29TE, Kh-38ML

#### 8. Anti-Radiation Missiles (9)
34 to 95 km (Mach 2.0 to 3.6) radar killers dealing 3x damage to active emitters. Anti-EMCON models keep tracking after a SAM shuts down its radar.

- Legacy ARMs (5): AGM-45B Shrike, MAR-1, AS.37 Martel, Kh-31P, AGM-88C HARM
- Anti-EMCON ARMs (4): AGM-88E AARGM, ALARM Mk2, Kh-58UShKE, AGM-88G AARGM-ER

#### 9. Cruise and Hypersonic Standoff (10)
85 to 145 km long-range strike missiles (6 to 18 HP). SOM-J fits 4 stealth cruise missiles per bay; BrahMos-A (M 3.0), Kh-32 (M 4.6), and Kinzhal (M 6.2) push past CIWS.

- SOM-J, AGM-84H SLAM-ER, Kh-59MK2, Storm Shadow, AGM-158B JASSM-ER, AGM-158C LRASM, Kh-101, BrahMos-A, Kh-32, Kh-47M2 Kinzhal

#### 10. Loitering Munitions (4)
45 to 95 km autonomous hunters (89% to 92% base accuracy), including internal stealth SPEAR-EW and Harop anti-EMCON SEAD drones.

- Switchblade 600, SPEAR-EW, Delilah-AL, IAI Harop

</details>

### Built-in Cannons, Gunpods, and Utility Pods (54)

<details>
<summary><b>Click to expand: All 16 built-in weapons, 13 gun/laser pods, and 25 utility/ECM/TGP pods</b></summary>
<br>

#### 1. Built-in Ballistic and CAS Cannons (11)
3.6 to 6.0 km auto and manual strafing guns (0.88 to 2.50 HP per burst). CAS cannons carry 36 to 40 bursts with 1.55x to 1.70x ground damage and 85% to 92% armor piercing.

- M61A2 Vulcan (20mm), GSh-30-1 (30mm), BK-27 (27mm), GAU-12/U (25mm CAS), GAU-13/A (30mm CAS), GSh-30-2 (twin 30mm CAS), GAU-8/A Avenger (30mm), GSh-6-30 (6-barrel 30mm CAS), GAU-22/A (25mm stealth), GSh-23L (23mm), UCAV Micro-Gun (12.7mm)

#### 2. Built-in Directed Energy and Railguns (5)
7.5 to 18.0 km hitscan lasers (PLSL/DE-Pulse) and 9.5 km all-weather EML kinetic railgun slugs (1.90 HP/burst, 90% AP, 0.40 target energy drain).

- PLSL-10, PLSL-20, PLSL-30, Solid-State Laser (80 kW), EML Railgun

#### 3. External A2A and Energy Pods (8)
Fire alongside built-in guns on every burst (TLS fires 3.0 HP 3-pulse thermal beams).

- CC422 DEFA 30mm, SUU-23/A 20mm, SPPU-22 Twin 23mm, SPPU-6 6-Barrel 23mm, GPU-5/A 30mm, PLSL Pulse Laser Pod, HEL Solid-State Laser Pod, TLS High-Energy Laser Pod

#### 4. External A2G Strafe Pods (5)
Anti-armor strafe pods (1.5x to 2.0x ground damage, 70% to 100% AP; BK-37 penetrates Fortified bunkers).

- M230LF 30mm, UPK-23-250 Twin 23mm, GAU-12/U 25mm Pod, GSh-30-2K Twin 30mm, BK-37 37mm Tungsten AP

#### 5. Targeting, IRST, and ELINT Pods (11)
Add +14% to +28% A2G accuracy, reduce cloud laser scatter by up to 55%, spot RF and thermal ground decoys, provide silent 28 km anti-stealth IRST, or boost ARM range by +15%.

- LANTIRN (32 km), LITENING (38 km), Sapsan-E (44 km), ATFLIR (48 km), Damocles (53 km), Sniper XR (58 km), Legion (IRST + Laser, 56 km), Skyward-G IRST (40 km), IRST21 (50 km), AN/ALQ-218 ELINT (135 km), RAPTOR / ATARS (68 km)

#### 6. ECM Jammers and Decoy Pods (14)
Project 65 to 125 km radar jamming against fighters and SAMs (ALQ-165 fits inside stealth bays), launch decoy gliders to empty SAM racks, or deploy up to 10x RF repeaters.

- ECM Jammers (8): ALQ-184 (28%), ALQ-131 (36%), ALQ-165 Internal (32%), Khibiny L175V (38%), Sorbtsiya L005 (44%), ALQ-99 (48%), SAP-14 Tarantul (55%), ALQ-249 NGJ-MB (60%)
- Decoys (6): ADM-160B MALD (2x), ADM-141C ITALD (4x), BOL-518 (6x), BriteCloud DRFM (4x INT), AN/ALE-50 (8x), AN/ALE-55 FOTD (10x INT)

</details>

### Hardpoints, Flight Lead Bonuses, and Upgrades (25)

Aircraft use three hardpoint types: Internal Weapons Bays (no added drag or RCS), External Wing Pylons (Type S, M, H, and X weight classes), and Centerline Stations (for heavy stores like Kinzhal, BrahMos-A, Kh-32, and FAB-3000), with drag-and-drop mounting and station reordering.

Assigning a Flight Lead grants bonuses based on aircraft category:

| Flight Lead Category | Bonus |
| :--- | :--- |
| Stealth | -50% broadside beam spike, +15 km radar range |
| Superiority | +2 HP, -50% G-stress buildup |
| Multirole | +20% turn rate, faster RTB |
| Strike | +3 HP, -1 missile damage taken, 60% gun deflection, -40% ordnance drag |
| EW | +25% jamming output |
| Drones | 2x MALD decoys |
| Experimental | -40% heat signature, +0.30/s command tokens |

<details>
<summary><b>Click to expand: All 25 modular upgrades</b></summary>
<br>

#### Core Avionics, Engine, and Survivability (17)

| Upgrade | Effect |
| :--- | :--- |
| ADM-160 MALD Decoy Deployer | Carries 2x MALD radar decoys |
| Adaptive Digital ECCM Processor | -60% enemy jamming effect and faster burn-through |
| 3D Thrust-Vectoring Nozzles | +12% turn rate, unlocks post-stall maneuvers (+180 kg) |
| Variable-Cycle Supercruise Core | +10% top sprint speed, +12% dry acceleration, +10% heat signature |
| High-Bypass Fuel-Conservation Core | -15% aerodynamic drag, -4% top sprint speed |
| GaN AESA Radar Array Core | +20% radar range and 2x target classification speed |
| Dual-Band Electro-Optical IRST | Passive EO/IR tracking through Doppler notching and RF jamming |
| Wide-Band ESM Receiver | 2x threat warning range; instant ID of active ground and air emitters |
| Distributed Aperture Optical Suite (DAS) | +10% passive missile evasion and early launch detection |
| Titanium-Kevlar Cockpit Tub | +1 HP, G-LOC threshold raised to 1.05 (-5% agility, +380 kg) |
| Radar-Absorbent Material (RAM) Coating | -45% base RCS (+10% IR seeker vulnerability) |
| Expanded Countermeasure Dispenser | Expands countermeasure capacity from 4 to 8 salvos |
| Digital Autonomous Flight Computer | Drones/autonomous/COFFIN only; -40% reaction delay, +12% missile Pk |
| COFFIN Synthetic Vision System | Manual control; removes G-LOC, +15% agility, +20% turn bonus, +25% evasive dodge |
| Autonomous Swarm Datalink Processor | UCAVs only; full jamming immunity and +15% evasive agility |
| Multifunction Advanced Data Link (MADL) | Shares targeting tracks across the squadron; +0.10 command tokens/s |
| TACAN Egress Navigation Beacon | 50% faster RTB repair and rearming turnaround |

#### Strike, SEAD, and Defense (8)

| Upgrade | Effect |
| :--- | :--- |
| AN/APQ-174 Terrain-Following Radar | +2,500 ft SAM floor and -25% look-down detection below 10,000 ft |
| Digital CCIP/CCRP Strike Computer | +16% bomb and rocket Pk, +15% release range |
| AN/ASQ-213 HARM Targeting System | +20% ARM range, +14% ARM Pk, 130 km emitter ID |
| Conformal Ordnance Fairings | -40% external drag, -20% external store weight |
| Titanium-Kevlar Belly Flak Shielding | +1 HP and -45% AAA/CIWS damage |
| Integrated Gimbaled Laser Designator | +15% A2G Pk, -35% cloud laser scatter |
| Two-Way MITL Weapons Datalink | +14% GPS and cruise accuracy, -50% jamming impact |
| DIRCM Infrared Jammer Turret | +24% evasion against IR seekers plus 2 chaff |

</details>

## Hangar, Mission Editor, Inspector, and Replay

### Procurement Hangar

The left pane holds the searchable catalog (Airframes, A2A, A2G, Guns, Pods, Upgrades) with category filters, while the right pane lists collapsible squadron roster cards. Selecting bays or swapping weapons updates the roster without losing your scroll position. Aircraft stats show clean base figures alongside final modified values only when loadouts or upgrades actually change them.

### Custom Mission Editor

An unranked sandbox with per-field RANDOM toggles, separate Air and Attack difficulty and doctrine menus, custom $10M to $2,500M budgets for Blue and Red procedural fleets, cloud density, Ground IADS density (Full, Light, Off), civilian RoE toggles, and Inspection Mode.

### Live Inspector (6 Tabs + Time-Stop)

Pause simulation time or inspect a battle live across six tabs: Overview and AI Cognition (armor, corner speed, energy, VSI, active doctrine, role, focus slot timers, formation pairing, chain-of-command state, and active AI control arrows on the scope), Sensors and Weapons (beam alignment, RCS aspect multipliers, cloud loss, live Pk breakdowns, inbound defense steps), Graphs (DLZ Pk vs. Range, 360° RCS polar plot, turn speed gauge, 60s speed/altitude history, fleet power curve), plus clickable Events and raw entity Data.

### Replay, Debrief, and Flight Manual

Finished sorties record delta-compressed replays with 0.5x, 1x, and 2x playback, timeline scrubbing, and key event jump chips. The debrief screen includes Ace Podium rankings, a fleet strength graph, a full scoreboard, the persistent Top 10 leaderboard, and a searchable 18-section in-game flight manual.

## Controls and Platform Support

### Desktop Keybinds (Rebindable in Settings)

| Action | Key / Input | Function |
| :--- | :--- | :--- |
| Steering | Left / Right Arrow (or A / D) | Bank left or right |
| Throttle | [ / ] | Step thrust (Idle, Cruise, Mil Power, Afterburner) |
| Altitude / Energy | X / Z | Kinetic Dive (altitude to speed) / Zoom Climb (speed to altitude) |
| Squadron Selection | Up / Down Arrow | Cycle active friendly aircraft |
| Targeting | T (or Tab) / Space / Click Contact | Cycle contacts / Auto-lock nearest threat |
| Autocannon | G | Fire manual boresight cannon and gunpod burst |
| Weapons | 1 through 9 | Fire from Hardpoint Stations 1 through 9 |
| Countermeasures | F | Drop emergency chaff |
| Return to Base | R | Toggle RTB for repair and rearming |
| Map Overlays | V / B | Toggle label declutter / Toggle ground targets overlay |
| Camera | C / 0 (or Backspace) / Drag / Wheel | Track selected aircraft / Reset view / Pan and zoom |
| Time Scale | P (Pause), J (1x), K (2x), L (4x) | Pause or change simulation speed |
| Panels | I / O / M | Toggle Inspector / Settings and Audio / Flight Manual |

### Mobile, Tablet, and Offline Web App (PWA)

- Drag to pan, pinch with two fingers to zoom, and tap radar contacts to select aircraft, lock targets, or inspect telemetry.
- Designed for desktop and landscape mobile/tablet screens with an AMOLED black dark theme.
- Includes optional on-screen TURN LEFT / TURN RIGHT steering buttons and camera-cutout safe-zone padding in Settings.
- Web-only (no native APK or external app install). Install it from your browser as an offline web app (PWA).
- Offline caching downloads game files once. Updates fetch only changed files and copy unchanged files from the previous cache.
- Update checks run on load, focus, tab return, reconnect, and every 30 minutes. When idle in the hangar, updates reload automatically; during a sortie or open modal, an UPDATE READY button appears (saving your sortie first before reloading), and Settings > Data has a manual Check for Updates button.

## Technical Overview

| Layer | Implementation | Notes |
| :--- | :--- | :--- |
| Simulation | Vanilla JavaScript (ES6+) | Discrete physics step, ProNav guidance, 4th-root radar model, seeded `Xoshiro128**` PRNG |
| Rendering | HTML5 Canvas 2D | High-DPI radar viewport, 5 live telemetry graphs, sortie replay canvas |
| Audio | Web Audio API | Procedural synth with dynamics compressor and separate Master, RWR, and SFX buses |
| Interface | Modular Vanilla CSS | AMOLED black dark UI with no CSS frameworks |
| Storage | Browser Web Storage | Local storage for delta-compressed replays, Top 10 scores, custom squadrons, and keybinds |
| Offline / PWA | Service Worker and Web App Manifest | One-time asset caching, changed-file updates copied from previous cache, and automatic update checks |
| Dependencies | None | No external libraries, npm packages, or build step |

## How to Run

### Play Online

Open [https://farhan-real.github.io/airspace-standoff/](https://farhan-real.github.io/airspace-standoff/) or [https://airspace-standoff.pages.dev/](https://airspace-standoff.pages.dev/) in any modern browser.

### Run Locally

Clone or download the repository and open `index.html` directly in Chrome, Firefox, Safari, or Edge.

### Local HTTP Server (Optional)

Run `python3 -m http.server 8000` inside the project directory and open `http://localhost:8000`.

## License

Licensed under the GNU General Public License v3.0 (GPL-3.0). See [LICENSE](./LICENSE) for the full text.
