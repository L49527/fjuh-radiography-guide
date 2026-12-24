// Embed the original image bytes for origin-clean canvas operations on file://.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const site = path.resolve(__dirname, '..');
const films = [
  ['coccyx_ap', 'png', 'coccyxApFilmDataUrl', '1c4351b7c6a95ee89e498871d220b4c6ce8d68d5088ecacf3a3c151ea1d5d253'],
  ['coccyx_lat', 'png', 'coccyxLatFilmDataUrl', '0dd98e053098ca1010528f9e1c08f0c4a47bfd5664e5ae97da685bcde76d29e0'],
  ['coccyx_range', 'jpg', 'coccyxRangeFilmDataUrl', '561b6f5a8becaf3adfa3bd3a0ca5fdd77920441793cee8e7733005a11584d7b6'],
  ['ribs_rao', 'png', 'ribsRaoFilmDataUrl', 'ba57e5b602d2736d66bb31eca7ab3430d167f523fa94046e816bf317371a1d70'],
  ['ribs_lao', 'png', 'ribsLaoFilmDataUrl', 'cae9027392ca18ede2a277f7914ed32d4f850fc3ba6138d3acc4c5e8ed4dc6f0'],
  ['finger_index_lateral', 'jpg', 'fingerIndexLateralFilmDataUrl', '9ea619ca9b4e3de6e8461f579b1aeddf21372b4a2bd2a77f6fd2d0690a0e8d89'],
  ['finger_middle_lateral', 'png', 'fingerMiddleLateralFilmDataUrl', '1fe19c94f3bf79dfd0a64b39e81c213c59e38b3a32f44a6c9ab05a311797dec3'],
  ['finger_middle_pa', 'png', 'fingerMiddlePaFilmDataUrl', '66107698707ca721ff14bea2497eb596f1518591fd2081b4a9fb34e713a138d4'],
  ['finger_fan_lateral', 'jpg', 'fingerFanLateralFilmDataUrl', '552396d49f6e5a6c245a6416b29bc8c333649887ca0a50385f6e640a82b67e6c'],
  ['finger_little_pa', 'png', 'fingerLittlePaFilmDataUrl', '4f2336b4272430b9519f353ff274f286ec113e5f59c2e827f92d6d4339b1face'],
  ['finger_little_oblique', 'png', 'fingerLittleObliqueFilmDataUrl', '40e4f564d08155092757c7b6fd27c72b6bb0a0920eeb29c643067d05f55526f3'],
  ['thumb_ap', 'png', 'thumbApFilmDataUrl', 'd175ad7fe6685fd0adb067f961662d9734bbb3289381936d8f95de1cfd227ad4'],
  ['thumb_lateral', 'png', 'thumbLateralFilmDataUrl', '02589a4567def83dcda8b9609cba852140b4f5f61f5fb2238eeccafc51332405'],
  ['calcaneus_axial', 'png', 'calcaneusAxialFilmDataUrl', 'c7b892e2a9a9df8af99ccc77584d7b9d183ce5ca2dc9d02d9148b7c019f65ec8'],
  ['calcaneus_lateral', 'png', 'calcaneusLateralFilmDataUrl', '5301470455165f29083fc78b3f40b3ce8deedf85650cd5e2629a60e7d3370b65'],
  ['tspine_ap', 'png', 'tspineApFilmDataUrl', 'c0848abc962aa20b8cd36404986725f4410986e215ebfc8d81b3abea1b55e2ec'],
  ['tspine_lat', 'png', 'tspineLatFilmDataUrl', 'd4dac196ed9efb21592488148355e054f0f5ca0d78b07d2407313d958a31dc6b'],
  ['lspine_ap', 'png', 'lspineApFilmDataUrl', '5754672e4216503a4c89e258431c1f8f4c0cfc710e63b592a12cd2e6c296f284'],
  ['lspine_lat', 'png', 'lspineLatFilmDataUrl', 'cd67863f95ec07ac4364ddd3e11519357faa97ed972c8394a4992a62989500ad'],
  ['lspine_flexion', 'png', 'lspineFlexionFilmDataUrl', 'dfc3c9a734a4708bfbfd72667aab8100f5e0d4c05482004cd5d6f0c8c5745462'],
  ['lspine_extension', 'png', 'lspineExtensionFilmDataUrl', 'd3b68fddb79a5b930ebde6a7da9caa6839a326f4c2eebe1b0115314ad2732d04'],
  ['lspine_rpo', 'png', 'lspineRpoFilmDataUrl', '1f4de4ca62d55ed0de8133f12a599b8fe810f7a37109ff5cfd7a83eb1ef2e639'],
  ['lspine_lpo', 'png', 'lspineLpoFilmDataUrl', 'ea3f31e536807792161185d5badd934a3b19e00947799e947d2e73b372988b0e'],
  ['sinus_waters', 'jpg', 'sinusWatersFilmDataUrl', '26bc2bbc7fe0c83bd2a3f8a912086744de0ef127757bcdea7d6d446243ae857a'],
  ['sinus_waters_open', 'jpg', 'sinusWatersOpenFilmDataUrl', '8e07e943bc473d8da8aef4d902d93fac250c5ab70203c22595f13fdc4768c6fb'],
  ['sinus_caldwell', 'jpg', 'sinusCaldwellFilmDataUrl', '84ea566f133eb35ed824f64cc0422f8af0397dcce88c58a83b9d5f50a3821bce'],
  ['sinus_caldwell_low', 'jpg', 'sinusCaldwellLowFilmDataUrl', '9957ae238e1876942f51231086321cb064e84e62b13bdadf1e1d6c1c6304c2f3'],
  ['sinus_lateral', 'jpg', 'sinusLateralFilmDataUrl', 'ca85f733e371db0e3f7d0759c2f8f3bcfcb74cefe661a151e742125bb091d95b'],
  ['skull_pa', 'jpg', 'skullPaFilmDataUrl', 'b813035abc1410ea25e021770271417fbafa43dffeb0bc612f952868c08e02e1'],
  ['skull_pa_high', 'jpg', 'skullPaHighFilmDataUrl', '8be5a6fcbc1cbf4591962d22f1635f243146ed53e193f58d084523be06920981'],
  ['skull_lateral', 'jpg', 'skullLateralFilmDataUrl', '0002971bd3e700d5254ddc9040c83971b99c7c3339d2a3e786ee2d6bdb7a9117'],
  // Both flat foot films are masked copies. See tools/mask_flat_foot_text.py.
  ['flat_fig5', 'jpg', 'flatFig5FilmDataUrl', '3cbf2e3aa9c50952dd44542cbc5ecefa2616fc22b427dc3d2df42df65cca08bc'],
  ['flat_fig6', 'jpg', 'flatFig6FilmDataUrl', 'f3608bf6fd0030d17c181de7b979bfb80d0ab0eb04d6e534f8f3e2ddd959406f'],
  ['standing_knee', 'png', 'standingKneeFilmDataUrl', 'ac08bc077f897c97dbfa8e556ac5ddd0cd3b485b1deca218f9915796387fd794'],
  ['cspine_ap', 'jpg', 'cspineApFilmDataUrl'],
  ['cspine_lat', 'jpg', 'cspineLatFilmDataUrl'],
  ['cspine_flex', 'jpg', 'cspineFlexFilmDataUrl'],
  ['cspine_ext', 'jpg', 'cspineExtFilmDataUrl'],
  ['cspine_obl_rpo', 'png', 'cspineOblRpoFilmDataUrl'],
  ['cspine_obl_lpo', 'jpg', 'cspineOblLpoFilmDataUrl'],
  ['chest_pa', 'png', 'chestPaFilmDataUrl'],
  ['chest_lateral', 'jpg', 'chestLateralFilmDataUrl'],
  ['kub', 'jpg', 'kubFilmDataUrl'],
  ['chest_ap_lordotic', 'jpg', 'chestApLordoticFilmDataUrl'],
  ['chest_supine', 'jpg', 'chestSupineFilmDataUrl'],
  ['abdomen_pa_erect', 'png', 'abdomenPaErectFilmDataUrl'],
  ['abdomen_lld', 'png', 'abdomenLldFilmDataUrl', '6e3b240d87178e2f1bd17a311aa228fec715cf943301e7950a113897c38c10c8'],
  ['abdomen_lld_supine', 'png', 'abdomenLldSupineFilmDataUrl', '073f93280252a74c1e22c1976ecdea8554f1a1013031e0972c00a5ed88177149'],
  ['shoulder_rotation','jpg','shoulderRotationFilmDataUrl','228937c670fca6e16ea28116b83eaf5923f65ead12f8a1f275abe8d78b7131ca'],
  ['wrist_deviation','jpg','wristDeviationFilmDataUrl','61e4ed9f3d822ea9b7babecf5b580baf96b7bb8006c52a4d94b50438bfc30a67'],
  ['wrist_lateral','jpg','wristLateralFilmDataUrl','41350729d8c3f1bb7c680dce7cba58152cfc6cb4b1c65d38a7bbacad3c594dc0'],
  ['hand_pa','jpg','handPaFilmDataUrl','fc625315086c915ab0170a6bcb1fc93ffc58ab1cd2bdf331ec2710ee03192b35'],
  ['hand_oblique','jpg','handObliqueFilmDataUrl','c9f8c5a86b6567bc87345bca089708ed667429e857d3e03d39d1d663ec1135a5'],
  ['wrist_pa','jpg','wristPaFilmDataUrl','74b612b1c562c91bfcc375139f1af0c37ceafbcf6ed07fa3497920eb101b4324'],
  ['elbow_ap','jpg','elbowApFilmDataUrl','89cd1ca067ecfc2bf52f7b015b563043938b7801194df6cb993279ffae9dee38'],
  ['elbow_lateral','jpg','elbowLateralFilmDataUrl','00f9e12ee716e59c709bd6beaf1a91ba52c6ea315394256979b65e40e7b35b63'],
  ['forearm','jpg','forearmFilmDataUrl','a6e9dee357e02ab2704549114e877a19b63e5812de343d12d7ffb77a4ac1c3c9'],
  ['humerus_ap','jpg','humerusApFilmDataUrl','2bc95d6568bd48449462e321b5198fed8311fbcf63e39d03622fcaafe819e610'],
  ['humerus_lateral','jpg','humerusLateralFilmDataUrl','56d2d019e4e481d540c3eb293724ef5b77f07fc633af297d0e482678d429b09d'],
  ['knee_ap', 'jpg', 'kneeApFilmDataUrl', '12c6ea7926ce2b064208dfbb3dfa0b32212e3b966eb63b6166f5b4a210106400'],
  ['knee_lateral', 'jpg', 'kneeLateralFilmDataUrl', '47d94c6770b3dfe1eef7553e8723e829dfb1b4d7e92b425c366f064d2936d64f'],
  ['femur_ap','jpg','femurApFilmDataUrl','35bc79b3a00834556d30e36b8ad20275c861d9a3738f95a7c7a7adb9246abd0d'],
  ['femur_ap_hip','jpg','femurApHipFilmDataUrl','5a087cf7ac31dd8f8f697cd6750c44ddf402d1c0a5cef9a036fb0292f74a120e'],
  ['femur_lateral','jpg','femurLateralFilmDataUrl','6d13ede502481de50a205d812102ec3347b522e44bc7847eb4293c92b74b21d2'],
  ['femur_lateral_shaft','jpg','femurLateralShaftFilmDataUrl','8cf98351993fae40a975deb815fb26a24270eec37dbeff8911324a84ea5dc7f3'],
  ['leg_ap','jpg','legApFilmDataUrl','5a593fbcf3f68c6025d7a7a0b05a6fa3023cf250577722bf6bbf36c5ffdfd3d1'],
  ['leg_ap_ankle','jpg','legApAnkleFilmDataUrl','810061e2ceaf7877a2b08b68089cba84f27a1af0f768961f837f6cbda05da815'],
  ['leg_lateral','jpg','legLateralFilmDataUrl','73f2cef17d3854d1c5c5f943655d4a87d7c2faa283bb915880155f536eecfc62'],
  ['leg_lateral_ankle','jpg','legLateralAnkleFilmDataUrl','b80bfe1c14553e41d437a17b72556635391bc54d75f2f8aabb825c68a0fca073'],
];
for (const [id, extension, key, digest] of films) {
  const source = 'assets/' + id + '_film.' + extension;
  const dest = path.join(site,'data',id + '_film.js');
  const bytes = fs.readFileSync(path.join(site,source));
  if (digest) assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'), digest, id);
  const type = extension === 'jpg' ? 'jpeg' : 'png';
  const data = 'data:image/' + type + ';base64,' + bytes.toString('base64');
  if (!process.argv.includes('--check') && (!fs.existsSync(dest) || !fs.readFileSync(dest,'utf8').includes(key + " = '" + data + "'"))) {
    fs.writeFileSync(dest, '// Offline copy of ' + source + ' generated by tools/bundle_site_films.cjs\n' +
      'window.XRAY_DATA = window.XRAY_DATA || {};\nwindow.XRAY_DATA.' + key + " = '" + data + "';\n");
  }
  const content = fs.readFileSync(dest,'utf8');
  assert(content.includes('window.XRAY_DATA.' + key + " = '" + data + "'"), id + ' offline copy differs from original');
  assert(Buffer.byteLength(content) < 5000000);
  console.log(id, bytes.length, 'bytes match');
}
