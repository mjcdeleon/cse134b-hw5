---
title: "Pilot Pichu"
course: "CSE 165 3D User Interaction"
order: 2
blurb: "A VR racing game where the player pilots through a checkpoint course as fast as they can."
image: "/assets/img/projects/pilot-pichu.svg"
imageAlt: "Stylized VR race course with glowing waypoint rings"
skills: ["C++", "VR locomotion"]
---
A VR game where the user is a pilot whose goal is to finish the race course they spawn in front of.

What was implemented:

- Hand tracking for the go, stop, and turn controls of the pilot in game
- World waypoints acting as checkpoints the player must pass
- Checkpoints that switch off once reached
- A visible timer that records and shows the player their time
- Respawn at the last checkpoint hit if the player crashes
