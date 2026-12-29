/* Fifteen jobs, fifteen hats. Each drawing sits on a head at (0, 0): up is minus.
   `top` is where the next hat rests when they are stacked. Light comes from upper-left. */
import { Pen, ell } from './pen.js?v=e66b1092';

const HATS = {
  selling: { hat: 'fedora', felt: '#c8763f', deep: '#8f4a20', top: -60, wide: 106, draw(p) {
    // Snap brim: slightly lifted on the lit left, dipped on the shaded right
    const brim = [[-106, -13], [-68, -17], [0, -16], [68, -13], [106, -5], [98, 7], [58, 14], [0, 16], [-58, 13], [-98, 4]];
    p.fill(brim, 'felt').fill([[10, -2], [96, -5], [96, 6], [56, 13], [4, 15]], 'deep');
    p.hatch([[18, 2], [94, -2], [60, 12], [12, 14]], 10, 5, 1.25);
    p.shape(brim, 3.8, null);
    // Pinched fedora crown with upper-left light and right-side deep plane
    const crown = [[-56, -10], [-55, -44], [-40, -76], [-18, -80], [0, -65], [20, -81], [42, -75], [55, -44], [56, -10], [0, -4]];
    p.fill(crown, 'felt').fill([[16, -77], [40, -73], [54, -44], [55, -18], [22, -16], [14, -46]], 'deep');
    p.hatch([[24, -74], [42, -71], [53, -44], [54, -24], [26, -22]], 62, 5.5, 1.3);
    p.line([[-46, -42], [-39, -64], [-25, -73]], 3, 'shine', { t0: .4, t1: .3 });
    p.line([[0, -65], [-5, -51], [-1, -39]], 2.4);
    p.shape(crown, 3.8, null);
    // Grosgrain hatband
    p.shape([[-57, -10], [-56, -27], [0, -20], [56, -27], [57, -10], [0, -4]], 2.6, 'black');
    p.line([[-46, -21], [-22, -18]], 2, 'shine', { t0: .4, t1: .3 });
    // Tucked price ticket on the lit left
    p.shape([[-46, -21], [-53, -55], [-24, -61], [-19, -21]], 2.6, 'paper', { curved: false });
    p.dot(-45, -49, 2.2).line([[-41, -43], [-28, -46]], 1.8).line([[-39, -34], [-26, -37]], 1.8);
  } },

  operating: { hat: 'conductor’s cap', felt: '#2f8f6b', deep: '#1b5c44', top: -54, wide: 78, draw(p) {
    // Proud flared green railway crown — reads unmistakably green at 48px and in the pile
    const crown = [[-58, -12], [-64, -34], [-76, -54], [-40, -68], [0, -72], [40, -68], [76, -54], [64, -34], [58, -12], [0, -6]];
    p.fill(crown, 'felt').fill([[24, -68], [74, -54], [63, -34], [58, -14], [24, -12]], 'deep');
    p.hatch([[32, -62], [72, -52], [61, -32], [56, -18], [30, -16]], 62, 5.5, 1.3);
    p.line([[-62, -53], [-32, -62], [-4, -64]], 3.2, 'shine', { t0: .35, t1: .3 });
    p.line([[-74, -52], [-36, -42], [0, -40], [36, -42], [74, -52]], 2.6);
    p.shape(crown, 3.8, null);
    // Compact dark hatband with bold gold piping
    p.shape([[-58, -16], [0, -10], [58, -16], [56, -1], [0, 5], [-56, -1]], 2.6, 'black');
    p.line([[-57, -15], [0, -9], [57, -15]], 2.6, 'gold').line([[-55, -2], [0, 4], [55, -2]], 2.4, 'gold');
    // Glossy patent-leather peak with bright upper-left reflection
    p.shape([[-50, -1], [0, 5], [50, -1], [60, 10], [30, 18], [0, 20], [-30, 18], [-60, 10]], 3.2, 'black');
    p.line([[-42, 9], [-16, 14], [4, 15]], 3.2, 'shine', { t0: .4, t1: .3 });
    // Winged gold rail badge on the front green crown
    p.shape([[-26, -34], [-14, -40], [14, -40], [26, -34], [14, -27], [-14, -27]], 2.2, 'gold', { curved: false });
    p.shape(ell(0, -34, 10, 10), 2.4, 'gold').line([[-5, -34], [5, -34]], 2).line([[0, -39], [0, -29]], 2);
  } },

  growth: { hat: 'gardener’s straw hat', felt: '#f0c648', deep: '#b58818', top: -48, wide: 118, draw(p) {
    // Wide sun-hat brim with clean straw weave and right-side shadow
    const brim = [[-118, -2], [-82, -14], [-30, -19], [30, -19], [82, -14], [118, -3], [104, 11], [54, 17], [4, 19], [-48, 16], [-102, 11]];
    p.fill(brim, 'felt').fill([[14, 0], [114, -2], [102, 11], [52, 16], [8, 18]], 'deep');
    p.line([[-100, 3], [-52, 9], [0, 12], [54, 9], [102, 2]], 1.4).line([[-82, -4], [-40, 2], [0, 5], [42, 2], [84, -4]], 1.3);
    p.hatch([[22, 3], [106, 0], [88, 11], [18, 17]], 12, 5.5, 1.25);
    p.shape(brim, 3.8, null);
    // Warm domed straw crown
    const crown = [[-56, -8], [-52, -36], [-34, -54], [0, -60], [34, -54], [52, -36], [56, -8], [0, 0]];
    p.fill(crown, 'felt').fill([[16, -56], [34, -52], [51, -35], [55, -14], [18, -12]], 'deep');
    p.line([[-48, -34], [0, -41], [48, -34]], 1.4).line([[-38, -46], [0, -52], [38, -46]], 1.4);
    p.hatch([[22, -52], [50, -35], [53, -18], [22, -15]], 62, 5.5, 1.3);
    p.line([[-42, -34], [-32, -48], [-16, -54]], 3, 'shine', { t0: .4, t1: .3 });
    p.shape(crown, 3.8, null);
    // Green ribbon band
    p.shape([[-56, -8], [-55, -22], [0, -14], [55, -22], [56, -8], [0, 0]], 2.6, 'green');
    // Bold two-leaf seedling sprouting out of the crown
    p.line([[-18, -56], [-24, -76], [-18, -94]], 3.6, 'ink', { t0: .85, t1: .7 });
    p.shape([[-19, -91], [-40, -106], [-62, -100], [-50, -85], [-30, -84]], 2.8, 'green');
    p.line([[-24, -90], [-48, -96]], 1.5);
    p.shape([[-18, -93], [-6, -114], [14, -114], [10, -98], [-8, -89]], 2.8, 'green');
    p.line([[-14, -95], [4, -107]], 1.5);
  } },

  people: { hat: 'bellhop’s cap', felt: '#d8423b', deep: '#911f1b', top: -50, wide: 60, draw(p) {
    // Classic jaunty pillbox bellhop cap with crisp taper, braided cord, button, and front strap
    const body = [[-51, 2], [-56, -48], [56, -48], [51, 2], [0, 9]];
    p.fill(body, 'felt', false).fill([[18, -48], [56, -48], [51, 2], [18, 6]], 'deep', false);
    p.hatch([[24, -44], [53, -44], [49, -6], [24, -4]], 62, 5.5, 1.3, 'ink', { curved: false });
    p.line([[-45, -36], [-43, -14]], 3.2, 'shine', { t0: .4, t1: .35 });
    p.shape(body, 3.8, null, { curved: false });
    // Oval crown top with subtle seams and gold top button
    const top = ell(0, -48, 56, 10);
    p.fill(top, 'felt').fill([[12, -57], [54, -48], [40, -40], [8, -39]], 'deep');
    p.shape(top, 3.2, null);
    p.line([[-44, -48], [44, -48]], 1.4).line([[0, -56], [0, -40]], 1.4);
    // Gold lower trim, black front strap & side buttons, braided upper cord
    p.shape([[-51, -10], [0, -3], [51, -10], [51, 2], [0, 9], [-51, 2]], 2.4, 'gold');
    p.line([[-49, -6], [0, 2], [49, -6]], 3.8, 'black', { t0: .85, t1: .85 });
    p.shape(ell(-49, -6, 4.2, 4.2), 1.8, 'gold').shape(ell(49, -6, 4.2, 4.2), 1.8, 'gold');
    p.line([[-55, -37], [0, -29], [55, -37]], 3.6, 'gold', { t0: .85, t1: .85 });
    p.shape(ell(0, -54, 9, 6.5), 2.6, 'gold');
    for (const x of [-26, 0, 26]) p.dot(x, -21 + Math.abs(x) * -.06, 3.2, 'gold');
  } },

  marketing: { hat: 'ringmaster’s top hat', felt: '#7b4fc9', deep: '#4b2a87', top: -92, wide: 90, draw(p) {
    // Rolled Victorian brim
    const brim = [[-90, -14], [-62, -4], [-30, -6], [0, -8], [30, -6], [62, -4], [90, -14], [82, 6], [44, 14], [0, 16], [-44, 14], [-82, 6]];
    p.fill(brim, 'felt').fill([[14, -4], [88, -12], [80, 6], [42, 13], [10, 15]], 'deep');
    p.hatch([[22, 0], [80, -6], [64, 10], [18, 14]], 14, 5, 1.25);
    p.shape(brim, 3.8, null);
    // Concave-flared tall stovepipe crown
    const crown = [[-50, -4], [-46, -46], [-60, -96], [60, -96], [46, -46], [50, -4], [0, 3]];
    p.fill(crown, 'felt').fill([[16, -95], [59, -95], [46, -46], [49, -16], [18, -14], [14, -52]], 'deep');
    p.hatch([[24, -92], [56, -92], [44, -46], [47, -26], [22, -24]], 64, 5.5, 1.35);
    p.line([[-44, -82], [-37, -50], [-40, -32]], 3.8, 'shine', { t0: .4, t1: .35 });
    p.shape(crown, 3.8, null);
    // Top flat oval
    p.shape(ell(0, -96, 60, 10), 3.2, 'felt').line(ell(0, -96, 44, 5.5, 0, 14, 166), 1.5);
    // Bold gold satin band & five-point showman star
    p.shape([[-50, -4], [-48, -28], [0, -21], [48, -28], [50, -4], [0, 3]], 2.6, 'gold');
    const star = [];
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 7.5 : 18; star.push([-14 + r * Math.cos(a), -58 + r * Math.sin(a)]); }
    p.shape(star, 2.2, 'gold', { curved: false });
  } },

  design: { hat: 'beret', felt: '#e8638c', deep: '#a62b52', top: -46, wide: 88, draw(p) {
    // Jaunty asymmetric wool beret: lifted high on the lit left, drooping softly on the shaded right
    const puff = [[-50, 4], [-74, -4], [-88, -28], [-72, -52], [-28, -60], [26, -56], [70, -42], [82, -20], [66, 0], [50, 4], [0, 9]];
    p.fill(puff, 'felt').fill([[10, -54], [68, -40], [80, -20], [64, 0], [24, 4], [18, -20]], 'deep');
    p.hatch([[22, -48], [68, -36], [77, -20], [62, -4], [24, -10]], 48, 5.8, 1.35);
    p.line([[-68, -34], [-52, -48], [-22, -53]], 3.6, 'shine', { t0: .4, t1: .3 });
    p.line([[-64, -14], [-24, -22], [26, -20], [66, -10]], 2.2);
    p.shape(puff, 3.8, null);
    // Snug dark leather sweatband
    p.shape([[-50, 0], [0, -5], [50, 0], [49, 10], [0, 14], [-49, 10]], 2.6, 'black');
    // Signature top stem
    p.line([[-18, -58], [-15, -70], [-6, -75]], 4.6, 'ink', { t0: .85, t1: .75 });
  } },

  strategy: { hat: 'general’s bicorne', felt: '#2f5fc4', deep: '#1b3a7d', top: -70, wide: 114, draw(p) {
    // Back fold peeking slightly behind the crest for true sculpted bicorne depth
    p.shape([[-102, -4], [-64, -46], [0, -84], [64, -46], [102, -4], [60, -20], [0, -34], [-60, -20]], 3.4, 'deep');
    // Front upturned Napoleonic crescent brim
    const front = [[-114, 6], [-102, -16], [-66, -46], [-28, -72], [0, -82], [28, -72], [66, -46], [102, -16], [114, 6], [58, -5], [0, 6], [-58, -5]];
    p.fill(front, 'felt').fill([[14, -74], [64, -44], [100, -14], [110, 4], [58, -5], [10, 2]], 'deep');
    p.hatch([[24, -56], [66, -34], [96, -12], [62, -8], [18, -6]], 54, 6, 1.35);
    p.line([[-86, -18], [-54, -44], [-22, -64]], 3.2, 'shine', { t0: .35, t1: .3 });
    p.shape(front, 3.8, null);
    // Gold bullion border along the crest & cockade strap
    p.line([[-100, -10], [-62, -38], [-26, -62], [0, -71], [26, -62], [62, -38], [100, -10]], 3.6, 'gold', { t0: .85, t1: .85 });
    p.line([[-12, -52], [-4, -28], [-2, -2]], 3.4, 'gold');
    // Tri-colour cockade on the lit left
    p.shape(ell(-14, -52, 14, 14), 2.6, 'paper').shape(ell(-14, -52, 9, 9), 2, 'red').dot(-14, -52, 4, 'blue');
    // Corner gold tassels
    p.line([[-110, 5], [-118, 13], [-113, 22]], 3.4, 'gold').dot(-113, 22, 3.4, 'gold');
    p.line([[110, 5], [118, 13], [113, 22]], 3.4, 'gold').dot(113, 22, 3.4, 'gold');
  } },

  demand: { hat: 'deerstalker', felt: '#b98a52', deep: '#785124', top: -58, wide: 102, draw(p) {
    // Front and rear detective bills (left lit, right shaded)
    p.shape([[-44, -10], [-76, -5], [-102, 11], [-88, 22], [-58, 16], [-42, 9]], 3.4, 'felt');
    p.line([[-90, 9], [-72, 2], [-56, -2]], 2.4, 'shine', { t0: .4, t1: .3 });
    const rbill = [[44, -10], [76, -5], [102, 11], [88, 22], [58, 16], [42, 9]];
    p.fill(rbill, 'deep').hatch([[50, -4], [96, 11], [86, 19], [48, 10]], 26, 5, 1.25).shape(rbill, 3.4, null);
    // Six-panel plaid dome
    const dome = [[-56, 2], [-56, -28], [-40, -54], [0, -66], [40, -54], [56, -28], [56, 2], [0, 8]];
    p.fill(dome, 'felt').fill([[12, -62], [39, -52], [55, -28], [55, 2], [14, 6]], 'deep');
    p.hatch(dome, 80, 14, 1.4).hatch(dome, 2, 14, 1.4);
    p.line([[0, -66], [-2, -30], [0, 6]], 2.6);
    p.shape(dome, 3.8, null);
    // Tied-up ear flaps (left lit, right shaded)
    p.shape([[-56, 2], [-52, -34], [-22, -61], [-8, -64], [-22, -34], [-30, 3]], 3, 'felt');
    const rflap = [[56, 2], [52, -34], [22, -61], [8, -64], [22, -34], [30, 3]];
    p.fill(rflap, 'deep').hatch([[53, -4], [49, -34], [24, -56], [24, -28], [31, 0]], 64, 5.5, 1.3).shape(rflap, 3, null);
    // Bold red top bow & ribbon ties
    p.shape([[0, -67], [-22, -82], [-32, -71], [-20, -60]], 2.6, 'red').shape([[0, -67], [22, -82], [32, -71], [20, -60]], 2.6, 'red');
    p.line([[-4, -63], [-12, -50], [-9, -42]], 2.8, 'red').line([[4, -63], [12, -50], [9, -40]], 2.8, 'red');
    p.shape(ell(0, -67, 6.5, 5.5), 2.4, 'red');
  } },

  building: { hat: 'hard hat', felt: '#f28c28', deep: '#ad560a', top: -60, wide: 84, draw(p) {
    // Safety helmet dome with bold right-side shadow plane & glossy upper-left highlight
    const dome = [[-60, 0], [-61, -26], [-45, -54], [0, -68], [45, -54], [61, -26], [60, 0], [0, 6]];
    p.fill(dome, 'felt').fill([[20, -63], [44, -53], [60, -26], [59, -2], [24, -2]], 'deep');
    p.hatch([[28, -56], [56, -28], [57, -6], [30, -4]], 62, 5.5, 1.35);
    p.line([[-50, -34], [-44, -47], [-32, -56]], 4.2, 'shine', { t0: .45, t1: .35 });
    p.shape(dome, 3.8, null);
    // Central raised structural ridge & side ribs
    const ridge = [[-12, -66], [0, -75], [12, -66], [14, -30], [12, 0], [-12, 0], [-14, -30]];
    p.fill(ridge, 'felt').fill([[3, -72], [12, -65], [13, -30], [11, 0], [3, 0]], 'deep').shape(ridge, 3, null);
    p.line([[-34, -58], [-39, -30], [-36, -4]], 2.5).line([[34, -58], [39, -30], [36, -4]], 2.5);
    // Forward molded visor brim
    const brim = [[-84, 6], [-60, -6], [0, -2], [60, -6], [84, 6], [52, 16], [0, 19], [-52, 16]];
    p.fill(brim, 'felt').fill([[14, 0], [60, -5], [82, 6], [50, 15], [12, 18]], 'deep');
    p.line([[-66, 7], [0, 10], [66, 7]], 1.8);
    p.shape(brim, 3.4, null);
  } },

  speaking: { hat: 'newsboy cap', felt: '#8d9a6a', deep: '#556138', top: -46, wide: 94, draw(p) {
    // Stiff curved peak extending slightly forward-left
    const peak = [[-50, -4], [-82, 2], [-96, 16], [-66, 21], [-24, 15], [16, 8], [4, -2]];
    p.fill(peak, 'deep').hatch([[-64, 4], [-88, 15], [-56, 18], [-8, 10]], 12, 5, 1.25).shape(peak, 3.4, null);
    // Full 8-panel puffed baker-boy crown with consistent upper-left light
    const puff = [[-50, 4], [-76, -4], [-86, -26], [-62, -52], [-10, -62], [44, -54], [74, -32], [72, -10], [52, 4], [0, 8]];
    p.fill(puff, 'felt').fill([[14, -58], [44, -52], [72, -32], [70, -10], [50, 4], [14, 4]], 'deep');
    p.hatch([[22, -52], [68, -30], [66, -10], [22, -2]], 60, 5.8, 1.3);
    p.line([[-70, -28], [-54, -44], [-28, -53]], 3.4, 'shine', { t0: .4, t1: .3 });
    p.line([[-8, -60], [-46, -38], [-56, -2]], 2.2).line([[-6, -60], [2, -30], [4, 4]], 2.2).line([[-4, -60], [42, -40], [54, -2]], 2.2);
    p.shape(puff, 3.8, null);
    // Top covered button
    p.shape(ell(-7, -63, 9, 5.5), 2.6, 'felt');
  } },

  careers: { hat: 'cowboy hat', felt: '#d9a066', deep: '#8e5a24', top: -64, wide: 120, draw(p) {
    // Sweeping curled Stetson brim with right-side deep curve shadow
    const brim = [[-120, -30], [-94, -10], [-52, -2], [0, -4], [52, -2], [94, -10], [120, -30], [102, 5], [54, 16], [0, 19], [-54, 16], [-102, 5]];
    p.fill(brim, 'felt').fill([[16, 0], [66, -2], [116, -26], [100, 5], [50, 15], [10, 18]], 'deep');
    p.hatch([[24, 3], [72, -2], [110, -20], [92, 6], [38, 15]], 14, 5.2, 1.25);
    p.shape(brim, 3.8, null);
    // Cattleman's pinched crown
    const crown = [[-52, 0], [-52, -34], [-46, -72], [-26, -86], [0, -70], [26, -86], [46, -72], [52, -34], [52, 0], [0, 6]];
    p.fill(crown, 'felt').fill([[16, -80], [44, -70], [51, -34], [51, -14], [18, -12]], 'deep');
    p.hatch([[24, -78], [44, -68], [50, -34], [49, -20], [24, -18]], 62, 5.5, 1.35);
    p.line([[-44, -44], [-40, -66], [-28, -77]], 3.2, 'shine', { t0: .4, t1: .3 });
    p.line([[-22, -79], [-13, -60], [-14, -42]], 2.4).line([[22, -79], [13, -60], [14, -42]], 2.4);
    p.shape(crown, 3.8, null);
    // Red patterned hatband with crisp white diamonds
    p.shape([[-52, -2], [-52, -19], [0, -11], [52, -19], [52, -2], [0, 6]], 2.6, 'red');
    for (const x of [-36, -18, 0, 18, 36]) p.shape([[x, -13], [x + 5.5, -7], [x, -1], [x - 5.5, -7]], 1.6, 'paper', { curved: false });
  } },

  security: { hat: 'constable’s helmet', felt: '#34507a', deep: '#1c2f4d', top: -88, wide: 74, draw(p) {
    // Tall domed British bobby custodian helmet
    const dome = [[-54, 0], [-55, -34], [-44, -68], [-22, -90], [0, -96], [22, -90], [44, -68], [55, -34], [54, 0], [0, 7]];
    p.fill(dome, 'felt').fill([[16, -91], [43, -67], [54, -34], [53, -4], [20, 0]], 'deep');
    p.hatch([[24, -84], [43, -64], [52, -32], [51, -8], [24, -4]], 64, 5.5, 1.45);
    p.line([[-44, -42], [-36, -68], [-20, -83]], 3.8, 'shine', { t0: .4, t1: .3 });
    p.shape(dome, 3.8, null);
    // Raised central helmet comb & gold top finial
    p.line([[0, -94], [-2, -62], [-1, -48]], 2.8);
    p.shape(ell(0, -99, 9.5, 7), 2.6, 'gold');
    // Curved protective brim
    const brim = [[-56, -6], [0, 2], [56, -6], [74, 8], [38, 17], [0, 19], [-38, 17], [-74, 8]];
    p.fill(brim, 'felt').fill([[16, 1], [56, -5], [72, 8], [36, 16], [14, 18]], 'deep').shape(brim, 3.4, null);
    // Iconic 8-pointed Brunswick star badge
    const s = [];
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 12 : 21; s.push([r * Math.cos(a), -32 + r * Math.sin(a)]); }
    p.shape(s, 2.2, 'paper', { curved: false }).shape(ell(0, -32, 7.5, 7.5), 2.2, 'gold');
  } },

  self: { hat: 'nightcap', felt: '#8cc4e8', deep: '#417ea8', top: -50, wide: 98, draw(p) {
    // Cozy drooping striped nightcap
    const bag = [[-52, 0], [-48, -32], [-24, -58], [10, -68], [50, -58], [80, -32], [93, -2], [95, 22], [82, 24], [76, 4], [58, -16], [52, 0], [0, 6]];
    p.fill(bag, 'felt').fill([[36, -56], [78, -30], [92, 0], [93, 21], [82, 22], [75, 4], [56, -16], [42, -20]], 'deep');
    for (const st of [
      [[-48, -20], [-14, -14], [24, -14], [54, -20]],
      [[-40, -40], [-6, -32], [32, -34], [68, -32]],
      [[-18, -58], [10, -50], [46, -52], [74, -40]],
    ]) p.line(st, 5.2, 'shine', { t0: .75, t1: .65 });
    p.hatch([[44, -48], [76, -30], [90, 0], [78, 2], [58, -18], [40, -20]], 44, 6, 1.3);
    p.shape(bag, 3.8, null);
    // Thick folded white ribbed cuff
    const cuff = [[-55, -4], [0, 2], [55, -4], [57, 9], [0, 15], [-57, 9]];
    p.fill(cuff, 'paper').fill([[18, 0], [54, -3], [56, 9], [18, 13]], 'shade');
    p.hatch([[-53, -1], [0, 4], [53, -1], [54, 8], [0, 13], [-54, 8]], 80, 9, 1.25);
    p.shape(cuff, 3.2, null);
    // Plump fluffy pom-pom
    p.fill(ell(88, 35, 16, 16), 'paper').fill(ell(92, 39, 11, 11), 'shade');
    p.hatch(ell(91, 38, 12, 12), 45, 5, 1.2).shape(ell(88, 35, 16, 16), 3.2, null);
  } },

  future: { hat: 'space helmet', felt: '#b9b3e6', deep: '#6359a6', top: -96, wide: 74, draw(p) {
    // Retro-futuristic antenna with bright red beacon
    p.line([[34, -92], [46, -116], [45, -128]], 3.2, 'ink', { t0: .85, t1: .75 }).shape(ell(45, -133, 7, 7), 2.6, 'red');
    // Side comms ear-pods
    p.shape([[-56, -42], [-72, -36], [-72, -18], [-56, -14]], 2.8, 'paper');
    p.shape([[56, -42], [72, -36], [72, -18], [56, -14]], 2.8, 'shade');
    // Spherical domed outer shell
    const shell = [[-54, 0], [-64, -28], [-62, -64], [-38, -94], [0, -106], [38, -94], [62, -64], [64, -28], [54, 0]];
    p.fill(shell, 'felt').fill([[24, -98], [60, -64], [62, -28], [52, 0], [34, -4], [40, -56]], 'deep');
    p.hatch([[38, -86], [59, -60], [60, -28], [48, -6], [42, -40]], 62, 5.8, 1.35);
    p.line([[-50, -60], [-42, -80], [-24, -94]], 4.2, 'shine', { t0: .45, t1: .3 });
    p.shape(shell, 3.8, null);
    // Unmistakable recessed curved dark space visor + diagonal upper-left glass reflections
    const visor = [[-42, -24], [-41, -64], [-22, -79], [0, -83], [22, -79], [41, -64], [42, -24], [0, -16]];
    p.shape(visor, 3, '#222845');
    p.line([[-30, -56], [-20, -68], [-8, -73]], 5.5, 'shine', { t0: .5, t1: .35 });
    p.line([[-28, -42], [-18, -53]], 2.8, 'shine', { t0: .4, t1: .3 });
    // Heavy bolted white neck-ring collar
    const ring = [[-62, -4], [0, 3], [62, -4], [60, 10], [0, 16], [-60, 10]];
    p.fill(ring, 'paper').fill([[20, 1], [61, -3], [59, 10], [20, 14]], 'shade').shape(ring, 3.4, null);
    for (const x of [-42, -21, 0, 21, 42]) p.dot(x, 7 - Math.abs(x) * .09, 2.8);
  } },

  founder: { hat: 'paper crown', felt: '#ffd23f', deep: '#c48d08', top: -54, wide: 64, draw(p) {
    // Inner back points in `deep` give true circular 3D paper-crown depth
    p.shape([[-52, -10], [-44, -54], [-18, -28], [0, -58], [18, -28], [44, -54], [52, -10]], 3, 'deep', { curved: false });
    // Front five-point folded paper crown
    const front = [[-58, 4], [-64, -54], [-34, -26], [-21, -68], [0, -30], [21, -68], [34, -26], [64, -54], [58, 4], [0, 10]];
    p.fill(front, 'felt', false).fill([[24, -60], [34, -26], [62, -52], [57, 4], [24, 7]], 'deep', false);
    p.hatch([[32, -26], [59, -46], [55, 2], [30, 5]], 62, 5.8, 1.3, 'ink', { curved: false });
    p.line([[-57, -9], [0, -2], [57, -9]], 2.4);
    p.line([[-34, -26], [-32, -6]], 1.6).line([[0, -30], [0, -2]], 1.6).line([[34, -26], [32, -6]], 1.6);
    p.line([[-56, -42], [-53, -16]], 3, 'shine', { t0: .4, t1: .35 });
    p.shape(front, 3.6, null, { curved: false });
    // Crown tip spheres & paper jewels
    p.shape(ell(-64, -58, 6.5, 6.5), 2.4, 'red').shape(ell(-21, -73, 6.5, 6.5), 2.4, 'blue').shape(ell(21, -73, 6.5, 6.5), 2.4, 'red').shape(ell(64, -58, 6.5, 6.5), 2.4, 'blue');
    p.shape(ell(0, -15, 7.5, 7.5), 2.2, 'red').shape([[-34, -19], [-25, -11], [-34, -3], [-43, -11]], 2.2, 'blue', { curved: false }).shape([[34, -19], [43, -11], [34, -3], [25, -11]], 2.2, 'blue', { curved: false });
  } },
};

/** Order of the stack, from the head up. */
export const ORDER = ['selling', 'operating', 'growth', 'people', 'demand', 'design', 'marketing', 'strategy', 'building', 'speaking', 'careers', 'security', 'self', 'future', 'founder'];

const cache = {};
export const ops = id => cache[id] ||= (() => { const p = new Pen(id); HATS[id].draw(p); return p.ops; })();
export default HATS;

/** The one person under all of it. Eyes and brows are drawn live in stage.js so they look around and blink. */
let who;
export function person() {
  if (who) return who;
  const p = new Pen('one person');
  // Broad shoulders & shirt with flat right-side shadow + clean diagonal hatching
  const coat = [[-150, 210], [-132, 150], [-84, 122], [-30, 108], [30, 108], [84, 122], [132, 150], [150, 210], [150, 260], [-150, 260]];
  p.fill(coat, 'coat').fill([[44, 114], [86, 124], [130, 152], [148, 210], [148, 258], [66, 258]], 'shade');
  p.hatch([[52, 120], [90, 128], [130, 154], [146, 210], [146, 256], [72, 256]], 64, 7.2, 1.45);
  p.shape(coat, 3.8, null);
  // Neck with cast shadow directly under the jaw (consistent upper-left light)
  const neck = [[-25, 74], [-27, 114], [0, 132], [27, 114], [25, 74]];
  p.fill(neck, 'skin').fill([[-20, 78], [24, 76], [26, 112], [6, 124], [-4, 98]], 'shade');
  p.hatch([[0, 84], [24, 82], [25, 110], [8, 120]], 42, 5.2, 1.25);
  p.shape(neck, 3.2, null);
  // Crisp buttoned shirt collar & placket
  p.shape([[-30, 106], [-48, 118], [-17, 152], [0, 130]], 3.2, 'paper', { curved: false });
  const rcol = [[30, 106], [48, 118], [17, 152], [0, 130]];
  p.fill(rcol, 'paper', false).fill([[14, 114], [46, 118], [17, 150], [4, 132]], 'shade', false).shape(rcol, 3.2, null, { curved: false });
  p.line([[0, 132], [-1, 192], [0, 258]], 2.6).dot(11, 168, 4.2).dot(11, 206, 4.2).dot(11, 242, 4.2);
  // Ears with inner contour line (right ear shaded)
  p.shape([[-50, 18], [-66, 12], [-70, 29], [-61, 46], [-49, 43]], 3, 'skin').line([[-56, 22], [-61, 30], [-56, 37]], 1.8);
  const rear = [[50, 18], [66, 12], [70, 29], [61, 46], [49, 43]];
  p.fill(rear, 'shade').shape(rear, 3, null).line([[56, 22], [61, 30], [56, 37]], 1.8);
  // Head with natural cheekbone/jaw taper, subtle brim shadow & right-cheek shade
  const head = [[-52, -12], [-54, 20], [-45, 58], [-22, 83], [0, 89], [22, 83], [45, 58], [54, 20], [52, -12], [0, -28]];
  p.fill(head, 'skin');
  p.fill([[-50, -10], [50, -10], [52, 2], [0, 0], [-52, 2]], 'shade');
  p.fill([[30, 0], [52, 6], [46, 56], [20, 82], [18, 66], [32, 34]], 'shade');
  p.hatch([[34, 8], [51, 14], [45, 54], [22, 79], [28, 46]], 58, 6.2, 1.25);
  p.shape(head, 3.8, null);
  // Hair tufts peeking from beneath the hat at both temples
  p.shape([[-53, -10], [-42, -6], [-47, 8], [-53, 18], [-56, 4]], 2.4, 'black');
  p.shape([[53, -10], [42, -6], [47, 8], [53, 18], [56, 4]], 2.4, 'black');
  // Warm, lively nose & asymmetric smile
  p.line([[-1, 21], [-10, 40], [-2, 47], [7, 44]], 2.9, 'ink', { t0: .45, t1: .45 });
  p.line([[1, 49], [6, 48]], 1.5, 'ink');
  p.line([[-16, 62], [-1, 68], [16, 60]], 3.2, 'ink', { t0: .45, t1: .5 });
  p.line([[15, 56], [19, 62]], 1.7, 'ink');
  p.line([[-5, 74], [4, 73]], 1.6, 'ink');
  return who = p.ops;
}
