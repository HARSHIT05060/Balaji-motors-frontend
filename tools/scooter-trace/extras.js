// Hand-placed lines the colour trace cannot find (black-on-black parts), measured on gridded
// crops of the mirrored Lithino Pro photo (src.png coordinates).
module.exports = function extras() {
  // rear shock: axis (295,578) → (245,705), 24 px wide, coil spring over the upper two-thirds
  const ax = [295, 578], bx = [245, 705];
  const dx = bx[0] - ax[0], dy = bx[1] - ax[1], len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const at = (t, o) => [(ax[0] + dx * t + nx * o).toFixed(1), (ax[1] + dy * t + ny * o).toFixed(1)].join(',');
  let coil = `M${at(0.06, -12)}`;
  for (let i = 0; i < 9; i++) coil += `L${at(0.06 + (i + 0.5) * 0.07, 12)}L${at(0.06 + (i + 1) * 0.07, -12)}`;
  const shock = [`M${at(0, -7)}L${at(1, -6)}`, `M${at(0, 7)}L${at(1, 6)}`, coil];

  return {
    rearBody: [
      ...shock,
      // swing arm / motor arm: rear hub → chassis pivot
      'M150,733 C176,705 214,698 262,697 L470,690',
      'M150,800 C200,812 250,806 300,796 L470,772',
      'M150,733 C128,748 128,786 150,800',
      // joins to the traced rear body above and below the tail lamp
      'M100,368 L100,384',
      'M130,458 C118,462 109,465 104,470',
      // "Tunwal" plate on the motor cover
      'M150,770 C150,754 176,748 205,748 C236,748 262,754 262,768 C262,784 236,792 205,792 C176,792 150,786 150,770 Z'
    ],
    handlebar: [
      // mirror head (seen edge-on) + glass edge
      'M806,16 L846,9 C862,8 876,14 880,26 L881,52 C880,66 870,74 856,76 L822,86 C810,88 802,82 801,72 L800,30 C800,22 802,18 806,16 Z',
      'M818,19 L822,84',
      // mirror stalk down to the switch housing
      'M848,80 C846,104 845,126 844,150',
      'M862,77 C871,96 869,122 860,150',
      // grip, bar-end weight, switch housing
      'M819,178 L846,172', 'M819,204 L846,206',
      'M805,176 A15,15 0 1 0 805.1,176', 'M805,184 A7,7 0 1 0 805.1,184',
      'M846,168 L876,164 C882,176 882,200 876,212 L846,212 C842,198 842,182 846,168 Z',
      // headlight cowl
      'M862,150 C880,130 900,118 922,118 C960,128 996,168 1016,212 L1010,224 C988,232 962,236 940,240 C922,232 902,218 882,206',
      // steering column cover and the cowl neck, joining the traced apron below
      'M842,214 C842,240 846,270 852,300',
      'M940,240 C948,252 953,262 962,274 C976,271 990,268 1006,268'
    ],
    tail: [
      // tail-lamp housing (clear lens) and red lens
      'M72,402 L100,384 L150,384 C156,400 160,420 160,440 L130,458 C112,446 92,426 72,402 Z',
      'M104,418 L146,416 L148,446 L128,452 Z'
    ],
    headlight: [
      'M948,168 C975,180 1000,198 1014,214 L1000,219 C984,206 964,190 948,178 Z',
      'M956,202 L1004,222'
    ],
    frontSuspension: [
      // telescopic fork, steering head (under the apron) → front axle
      'M1093,606 L1136,792',
      'M1117,600 L1160,786',
      'M1124,742 C1150,736 1176,744 1180,766 L1170,798',
      // brake arm + cable stay to the drum
      'M1143,781 L1196,838'
    ]
  };
};
