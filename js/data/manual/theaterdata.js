/**
 * AIRSPACE STANDOFF: Manual Submodule Data for Theater Comparison Tables & Tactical Roles
 */

window.MANUAL_THEATER_TABLES = {
  difficultyComparisonTable: `
    <div class="table-scroll-wrapper">
      <table class="ge-table">
        <thead>
          <tr>
            <th>DOCTRINE ELEMENT</th>
            <th style="color:#9aa0ad;">PERMISSIVE SECTOR<br><span style="font-size:0.52rem;opacity:0.7;">0.50x VP</span></th>
            <th style="color:#b8cff8;">BUFFER ZONE<br><span style="font-size:0.52rem;opacity:0.7;">0.75x VP</span></th>
            <th style="color:#a8c7fa;">CONTESTED AIRSPACE<br><span style="font-size:0.52rem;opacity:0.7;">1.00x VP</span></th>
            <th style="color:#c2d9fc;">ESCALATED AIRSPACE<br><span style="font-size:0.52rem;opacity:0.7;">1.25x VP</span></th>
            <th style="color:#a8c7fa;">HOSTILE AIRSPACE<br><span style="font-size:0.52rem;opacity:0.7;">1.50x VP</span></th>
            <th style="color:#d3e3fd;">FORWARD COMBAT ZONE<br><span style="font-size:0.52rem;opacity:0.7;">1.75x VP</span></th>
            <th style="color:#f5d376;">HIGH-THREAT SECTOR<br><span style="font-size:0.52rem;opacity:0.7;">2.00x VP</span></th>
            <th style="color:#f5d376;">FORTIFIED AIRSPACE<br><span style="font-size:0.52rem;opacity:0.7;">2.30x VP</span></th>
            <th style="color:#d0bcff;">AIR DENIAL ZONE<br><span style="font-size:0.52rem;opacity:0.7;">2.60x VP</span></th>
            <th style="color:#f26d7d;">EXTREME THREAT SECTOR<br><span style="font-size:0.52rem;opacity:0.7;">3.20x VP</span></th>
          </tr>
        </thead>
        <tbody>
          <tr><td><b>Score Multiplier</b></td><td style="color:#9aa0ad;font-weight:700;">0.50x</td><td style="color:#b8cff8;font-weight:700;">0.75x</td><td style="color:#a8c7fa;font-weight:700;">1.00x</td><td style="color:#c2d9fc;font-weight:700;">1.25x</td><td style="color:#a8c7fa;font-weight:700;">1.50x</td><td style="color:#d3e3fd;font-weight:700;">1.75x</td><td style="color:#f26d7d;font-weight:700;">2.00x</td><td style="color:#f5d376;font-weight:700;">2.30x</td><td style="color:#f26d7d;font-weight:700;">2.60x</td><td style="color:#f26d7d;font-weight:700;">3.20x</td></tr>
          <tr><td><b>Estimated Fleet Size</b></td><td style="color:#a8c7fa;">3 - 5 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(Patrol Flight)</span></td><td style="color:#a8c7fa;">4 - 6 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(Buffer Patrol)</span></td><td style="color:#a8c7fa;">5 - 7 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(0-1 Ace Lead)</span></td><td style="color:#a8c7fa;">6 - 8 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(1 Ace Lead)</span></td><td style="color:#a8c7fa;">7 - 9 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(1 Ace Lead)</span></td><td style="color:#a8c7fa;">7 - 9 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(1 Ace Lead)</span></td><td style="color:#f3c874;">8 - 10 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(2 Aces)</span></td><td style="color:#f3c874;">8 - 11 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(2 Aces)</span></td><td style="color:#f3c874;">9 - 11 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(2-3 Flagship Aces)</span></td><td style="color:#f26d7d;">9 - 12 Aircraft<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(3 Flagship Aces)</span></td></tr>
          <tr><td><b>Defense Budget Cap</b></td><td style="color:#9aa0ad;">150.0M CR</td><td style="color:#b8cff8;">205.0M CR</td><td style="color:#a8c7fa;">265.0M CR</td><td style="color:#c2d9fc;">315.0M CR</td><td style="color:#f3c874;">360.0M CR</td><td style="color:#d3e3fd;">400.0M CR</td><td style="color:#f3c874;">445.0M CR</td><td style="color:#f5d376;">490.0M CR</td><td style="color:#f3c874;">540.0M CR</td><td style="color:#f26d7d;">600.0M CR</td></tr>
          <tr><td><b>Reaction Delay</b></td><td style="color:#9aa0ad;">6.5s - 7.5s</td><td style="color:#b8cff8;">5.8s - 6.4s</td><td style="color:#a8c7fa;">4.5s - 5.5s</td><td style="color:#c2d9fc;">4.0s - 4.5s</td><td style="color:#f3c874;">3.4s - 4.0s</td><td style="color:#d3e3fd;">3.0s - 3.4s</td><td style="color:#f3c874;">2.6s - 3.0s</td><td style="color:#f5d376;">2.3s - 2.7s</td><td style="color:#f3c874;">2.0s - 2.4s</td><td style="color:#f26d7d;">1.6s - 1.9s</td></tr>
          <tr><td><b>Target Focus Slots</b></td><td style="color:#a8c7fa;">1 Target</td><td style="color:#a8c7fa;">1 Target</td><td style="color:#a8c7fa;">1 Target</td><td style="color:#c2d9fc;">2 Targets</td><td style="color:#f3c874;">2 Targets</td><td style="color:#d3e3fd;">2 Targets</td><td style="color:#f3c874;">2 Targets</td><td style="color:#f5d376;">3 Targets</td><td style="color:#f3c874;">2 - 3 Targets</td><td style="color:#f26d7d;">3 Targets</td></tr>
          <tr><td><b>Decoy Drone Defense</b></td><td style="color:#9aa0ad;">0%</td><td style="color:#b8cff8;">8% spot rate</td><td style="color:#a8c7fa;">15% spot rate</td><td style="color:#c2d9fc;">22% spot rate</td><td style="color:#a8c7fa;">30% spot rate</td><td style="color:#d3e3fd;">38% spot rate</td><td style="color:#a8c7fa;">45% spot rate</td><td style="color:#f5d376;">50% spot rate</td><td style="color:#a8c7fa;">55% spot rate</td><td style="color:#f3c874;">65% spot rate</td></tr>
          <tr><td><b>Defensive Maneuvers</b></td><td style="color:#9aa0ad;">58% / 9.5s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(11.5km Basic)</span></td><td style="color:#b8cff8;">65% / 8.5s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(13km Basic)</span></td><td style="color:#a8c7fa;">72% / 7.5s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(15km +Split-S)</span></td><td style="color:#c2d9fc;">78% / 6.8s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(17km +Corner)</span></td><td style="color:#a8c7fa;">83% / 6.0s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(19km +Cobra)</span></td><td style="color:#d3e3fd;">87% / 5.4s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(21km Full)</span></td><td style="color:#f3c874;">90% / 4.8s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(23km Full)</span></td><td style="color:#f5d376;">93% / 4.3s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(25km Full)</span></td><td style="color:#d0bcff;">96% / 3.8s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(27km Full)</span></td><td style="color:#f26d7d;">98% / 3.2s<br><span style="font-size:0.50rem;color:var(--color-moon-mist);">(30km Master)</span></td></tr>
          <tr><td><b>Radar Notch (Beam 90&deg;)</b></td><td style="color:#9aa0ad;">12%</td><td style="color:#b8cff8;">18%</td><td style="color:#a8c7fa;">24%</td><td style="color:#c2d9fc;">30%</td><td style="color:#a8c7fa;">36%</td><td style="color:#d3e3fd;">42%</td><td style="color:#a8c7fa;">48%</td><td style="color:#f5d376;">54%</td><td style="color:#d0bcff;">60%</td><td style="color:#f3c874;">68%</td></tr>
          <tr><td><b>Firing Distance</b></td><td style="color:#9aa0ad;">Max distance</td><td style="color:#b8cff8;">65% - 90% Max</td><td style="color:#f3c874;">55% - 85% Max</td><td style="color:#c2d9fc;">45% - 80% Max</td><td style="color:#f3c874;">40% - 75% Max</td><td style="color:#d3e3fd;">40% - 70% Max</td><td style="color:#f26d7d;">35% - 70% Max</td><td style="color:#f5d376;">30% - 65% Max</td><td style="color:#f26d7d;">Top speed &amp; accuracy</td><td style="color:#f26d7d;">Lethal traps</td></tr>
          <tr><td><b>Missiles per Attack</b></td><td style="color:#a8c7fa;">1 Missile</td><td style="color:#a8c7fa;">1 Missile</td><td style="color:#a8c7fa;">1 Missile</td><td style="color:#c2d9fc;">1 - 2 Missiles</td><td style="color:#a8c7fa;">1 - 2 Missiles</td><td style="color:#d3e3fd;">2-Missile volley</td><td style="color:#f3c874;">2-Missile volley</td><td style="color:#f5d376;">2 - 3 Missiles</td><td style="color:#f3c874;">2-Missile volley</td><td style="color:#f26d7d;">2 - 3 Missiles</td></tr>
          <tr><td><b>Mixed Missiles (Radar + Heat)</b></td><td style="color:#9aa0ad;">0%</td><td style="color:#b8cff8;">0%</td><td style="color:#9aa0ad;">0%</td><td style="color:#9aa0ad;">0%</td><td style="color:#9aa0ad;">0%</td><td style="color:#d3e3fd;">5%</td><td style="color:#a8c7fa;">10%</td><td style="color:#f5d376;">18%</td><td style="color:#f3c874;">25%</td><td style="color:#f3c874;">35%</td></tr>
          <tr><td><b>Speed &amp; Turn Control</b></td><td style="color:#9aa0ad;">Flat afterburner</td><td style="color:#b8cff8;">Cruising throttle</td><td style="color:#a8c7fa;">Normal cruise</td><td style="color:#c2d9fc;">Turn throttle step</td><td style="color:#a8c7fa;">Best turn speed</td><td style="color:#d3e3fd;">Cornering speed</td><td style="color:#f3c874;">Corner speed</td><td style="color:#f5d376;">Smooth energy steps</td><td style="color:#f3c874;">Smooth turns</td><td style="color:#f3c874;">Master energy control</td></tr>
          <tr><td><b>3D Altitude Fighting</b></td><td style="color:#9aa0ad;">Level flight</td><td style="color:#b8cff8;">Rare climbs</td><td style="color:#9aa0ad;">Occasional climbs</td><td style="color:#c2d9fc;">Basic energy climbs</td><td style="color:#a8c7fa;">Climbs when needed</td><td style="color:#d3e3fd;">Tactical climbing</td><td style="color:#f3c874;">High perch</td><td style="color:#f5d376;">Stratospheric sweep</td><td style="color:#f3c874;">High &amp; low spread</td><td style="color:#f26d7d;">Aggressive climbs</td></tr>
          <tr><td><b>Formation Teamwork</b></td><td style="color:#9aa0ad;">Solo / scattered</td><td style="color:#b8cff8;">Staggered trail</td><td style="color:#a8c7fa;">Loose trail follow</td><td style="color:#c2d9fc;">Loose tactical pairs</td><td style="color:#f3c874;">2-Plane pairs</td><td style="color:#d3e3fd;">Combat spread</td><td style="color:#f3c874;">Pairs mutual defense</td><td style="color:#f5d376;">Pincer bracket</td><td style="color:#f3c874;">High-low bracket</td><td style="color:#f3c874;">Crossfire pairs</td></tr>
          <tr><td><b>Attack Approach Route</b></td><td style="color:#9aa0ad;">Direct charge</td><td style="color:#b8cff8;">Direct center route</td><td style="color:#9aa0ad;">Straight flight path</td><td style="color:#c2d9fc;">Offset approach</td><td style="color:#f3c874;">High altitude sweep</td><td style="color:#d3e3fd;">Flank sweep</td><td style="color:#a8c7fa;">Outer edge hold</td><td style="color:#f5d376;">Pincer convergence</td><td style="color:#f3c874;">Flank attack</td><td style="color:#f3c874;">Multi-angle convergence</td></tr>
          <tr><td><b>Tactical Roles</b></td><td style="color:#9aa0ad;">Basic Sweep</td><td style="color:#b8cff8;">Sweep, Intercept</td><td style="color:#a8c7fa;">Sweep, Intercept, Dogfight</td><td style="color:#c2d9fc;">Sweep, Intercept, Dogfight, SEAD</td><td style="color:#a8c7fa;">Intercept, Dogfight, Strike, SEAD, Swarm</td><td style="color:#d3e3fd;">Snipers, Strike, SEAD, Swarm</td><td style="color:#f5d376;">Snipers, Ambush, Dogfight, SEAD, Swarm</td><td style="color:#f5d376;">Superfighters, Snipers, Ambush, SEAD</td><td style="color:#d0bcff;">Superfighters, Snipers, Ambush, SEAD, Swarm</td><td style="color:#f26d7d;">Full Superfighter Wing</td></tr>
          <tr><td><b>Reserve Conservation</b></td><td style="color:#9aa0ad;">15% reserve (+4% Pk)</td><td style="color:#b8cff8;">20% reserve (+6% Pk)</td><td style="color:#a8c7fa;">26% reserve (+8% Pk)</td><td style="color:#c2d9fc;">32% reserve (+9% Pk)</td><td style="color:#a8c7fa;">36% reserve (+10% Pk)</td><td style="color:#d3e3fd;">40% reserve (+11% Pk)</td><td style="color:#f3c874;">42% reserve (+12% Pk)</td><td style="color:#f5d376;">45% reserve (+12% Pk)</td><td style="color:#d0bcff;">48% reserve (+13% Pk)</td><td style="color:#f26d7d;">50% reserve (+14% Pk)</td></tr>
          <tr><td><b>Per-Jet Shot Cooldown</b></td><td style="color:#9aa0ad;">2.8s spacing</td><td style="color:#b8cff8;">3.2s spacing</td><td style="color:#a8c7fa;">3.6s spacing</td><td style="color:#c2d9fc;">4.0s spacing</td><td style="color:#a8c7fa;">4.3s spacing</td><td style="color:#d3e3fd;">4.6s spacing</td><td style="color:#f3c874;">4.9s spacing</td><td style="color:#f5d376;">5.1s spacing</td><td style="color:#d0bcff;">5.3s spacing</td><td style="color:#f26d7d;">5.6s spacing</td></tr>
          <tr><td><b>Inbound Cap &amp; Overkill</b></td><td style="color:#9aa0ad;">Max 3 / 20% discount</td><td style="color:#b8cff8;">Max 3 / 35% discount</td><td style="color:#a8c7fa;">Max 2 / 50% discount</td><td style="color:#c2d9fc;">Max 2 / 62% discount</td><td style="color:#a8c7fa;">Max 2 / 70% discount</td><td style="color:#d3e3fd;">Max 2 / 76% discount</td><td style="color:#f3c874;">Max 2 / 82% discount</td><td style="color:#f5d376;">Max 2 / 86% discount</td><td style="color:#d0bcff;">Max 2 / 90% discount</td><td style="color:#f26d7d;">Max 2 / 95% discount</td></tr>
          <tr><td><b>Dynamic Load / Threat AI</b></td><td style="color:#9aa0ad;">25% adapt weight</td><td style="color:#b8cff8;">35% adapt weight</td><td style="color:#a8c7fa;">50% adapt weight</td><td style="color:#c2d9fc;">65% adapt weight</td><td style="color:#a8c7fa;">78% adapt weight</td><td style="color:#d3e3fd;">85% adapt weight</td><td style="color:#f3c874;">92% adapt weight</td><td style="color:#f5d376;">96% adapt weight</td><td style="color:#d0bcff;">100% adapt weight</td><td style="color:#f26d7d;">100% adapt weight</td></tr>
          <tr><td><b>Reaction if Flight Lead Dies</b></td><td style="color:#9aa0ad;">Panic (6.0s)</td><td style="color:#b8cff8;">Hesitation (5.5s)</td><td style="color:#9aa0ad;">Confused (5.0s)</td><td style="color:#c2d9fc;">Hesitation (4.5s)</td><td style="color:#a8c7fa;">Pause (4.0s)</td><td style="color:#d3e3fd;">Pause (3.8s)</td><td style="color:#a8c7fa;">Wingman takes lead (3.5s)</td><td style="color:#f5d376;">Wingman takes lead (3.0s)</td><td style="color:#a8c7fa;">Falls back (2.5s)</td><td style="color:#f26d7d;">Instant defense (1.8s)</td></tr>
        </tbody>
      </table>
    </div>
  `,
  tacticalRolesGrid: `
    <div class="ge-grid-2">
      <div class="ge-card ge-tone-primary">
        <b style="color:#a8c7fa;">STANDOFF SNIPER</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>High-Threat Sector to Extreme Threat Sector:</b> Stratospheric FL420 to FL500 cruise holding 50 to 90 km perimeter separation. Fires ultra-long-range ramjet missiles (PL-21, R-37M, AIM-260) and cranks 65&deg; off boresight at radar gimbal limits to deny return fire.
        </div>
      </div>
      <div class="ge-card ge-tone-primary">
        <b style="color:#a8c7fa;">HIGH-SPEED INTERCEPTOR</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>All Difficulties:</b> Fast supersonic sprinters (MiG-31BM, DARKSTAR, F-15EX, Eurofighter, F-14D) cruising FL340 to FL420. Pushes afterburner thrust to achieve maximum closing velocity against high-value targets, delivering high-Mach BVR volleys.
        </div>
      </div>
      <div class="ge-card ge-tone-orange">
        <b style="color:#f2a66e;">WVR DOGFIGHTER</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>All Difficulties:</b> Agile high-AOA fighters (Su-35S, Mirage-2000, F-16V, Su-37, Rafale-C) operating FL180 to FL220. Drives into visual range (&lt; 20 km), modulating throttle into optimal corner speed (sOpt) for high-G snapshot bursts and gunpod strafes.
        </div>
      </div>
      <div class="ge-card ge-tone-purple">
        <b style="color:#d0bcff;">SWARM FLIGHT SCREEN</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>Hostile Airspace through Extreme Threat Sector:</b> High-G autonomous drones (MQ-99, MQ-101, XQ-58A, Kizilelma) holding outer corner positions. Flanks formation boundaries to draw enemy missile fire, deploying saturation micro-missile ripples (MAM) with zero pilot G-LOC constraints.
        </div>
      </div>
      <div class="ge-card ge-tone-green">
        <b style="color:#7cdca6;">FORMATION ESCORT</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>All Difficulties:</b> Balanced multirole platforms (Rafale-C, F-18E, KF-21) cruising FL260 to FL300. Maintains protective perimeter coverage around the Flight Lead or strike aircraft, engaging incoming interceptors with datalink-coordinated volleys.
        </div>
      </div>
      <div class="ge-card ge-tone-green">
        <b style="color:#7cdca6;">STEALTH AMBUSH</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>Hostile Airspace through Extreme Threat Sector:</b> Pure stealth airframes (F-22A, YF-23, Su-57, J-20, Su-75) cruising FL360 to FL420 with clean internal bays. Stalks lateral sector boundaries, exploiting player beam-aspect radar spikes to deliver surprise BVR missile traps.
        </div>
      </div>
      <div class="ge-card ge-tone-red">
        <b style="color:#f28b9c;">STRIKE INTERDICTION</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>Contested Airspace through Extreme Threat Sector:</b> Armored ground-attack aircraft and bombers (A-10C, Su-25SM3, Su-34, B-1B, F-15EX). Penetrates low beneath sensor horizons (FL055 to FL140) to deliver precision cruise missiles (JASSM-ER), glide bombs (SDB), or hypersonic Kinzhal strikes.
        </div>
      </div>
      <div class="ge-card ge-tone-purple">
        <b style="color:#eaddff;">SEAD ESCORT (AIR DEFENSE SUPPRESSION)</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>All Difficulties:</b> Electronic warfare escorts (EA-18G, J-16D, Tornado ECR, EF-111A) cruising FL300 to FL360. Projects broadband microwave jamming while geolocating and neutralizing surface radar arrays and SAM batteries with AGM-88Gs.
        </div>
      </div>
      <div class="ge-card ge-tone-green">
        <b style="color:#7cdca6;">AIR DOMINANCE SWEEP</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>All Difficulties:</b> Balanced offensive fighter elements engaging in forward air merges, screening friendly strike wings, and executing 2-plane element crossfire tactics.
        </div>
      </div>
      <div class="ge-card ge-tone-amber">
        <b style="color:#f5d376;">COMMAND FLAGSHIP (ACE CADRE)</b>
        <div style="font-size:0.72rem;color:#b9c0ce;line-height:1.45;">
          <b>Contested Airspace through Extreme Threat Sector:</b> Elite formation leaders flying superfighters (ADF-11F, CFA-44, X-02S, ADFX-01, DARKSTAR) or top 5th-gen platforms. Possesses sub-second reaction latencies, directed-energy pulse lasers, EML railguns, and post-stall maneuvers.
        </div>
      </div>
    </div>
  `
};
