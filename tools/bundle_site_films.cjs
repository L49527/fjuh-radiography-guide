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
  ['skull_ap', 'png', 'skullApFilmDataUrl', '604eb481b6b06b2af37d6503442513e65cfaaa6c5502f8b73d2d41de576ab3a9'],
  ['skull_pa', 'jpg', 'skullPaFilmDataUrl', 'b813035abc1410ea25e021770271417fbafa43dffeb0bc612f952868c08e02e1'],
  ['skull_pa_high', 'jpg', 'skullPaHighFilmDataUrl', '8be5a6fcbc1cbf4591962d22f1635f243146ed53e193f58d084523be06920981'],
  ['skull_lateral', 'jpg', 'skullLateralFilmDataUrl', '0002971bd3e700d5254ddc9040c83971b99c7c3339d2a3e786ee2d6bdb7a9117'],
  ['skull_towne', 'jpg', 'skullTowneFilmDataUrl', '94b0859728315b42f803f9fd0a566d745a7af0b38994949275361859c83f1afb'],
  ['skull_smv', 'jpg', 'skullSmvFilmDataUrl', '403053c545eedfee75acd6618b896259981d24f03b710dd24757bd65e0217f94'],
  ['mandible_fracture', 'png', 'mandibleFractureFilmDataUrl', '62b1c9cdfa501e9324382d1c6e29c686dfb49d1994d7ef3b18604a2fcd2fdd13'],
  ['tmj_closed', 'png', 'tmjClosedFilmDataUrl', '9a4d13699f8c1b6af665c9ae854792341c3b038e1a63fcd9936815e940c520ab'],
  ['tmj_open', 'png', 'tmjOpenFilmDataUrl', 'f55fb50cf5badded7095270876f9063b395c70efbf04149a51b7aca2215be1a5'],
  ['tmj_left_open', 'png', 'tmjLeftOpenFilmDataUrl', '15c38889a1f01930277dd8f08042136eb2ab141930708a5e8e3a570468fd5be8'],
  ['zygoma_smv', 'png', 'zygomaSmvFilmDataUrl', '0f2b84500f7d2f4117ac9070cfaf2c2352519f64207100b41e0b788c83eb550f'],
  ['mandible_oblique', 'png', 'mandibleObliqueFilmDataUrl', 'ef32e2a82bba31fdcafe6e3ae157d2cdb3db7cf1149997b82d968baa7526c358'],
  ['skull_stenvers', 'png', 'skullStenversFilmDataUrl', 'c9bb4c4a5e2b9e1f62f1f540426ab4eb1eeead6cf82d8b72dbf211156f945ace'],
  ['nasal_lateral', 'jpg', 'nasalLateralFilmDataUrl', '3552101b92c8ca683f24ebddd17e22fdad71b8a00c0208f4ac3f5a35a7f60b9d'],
  ['nasal_fracture', 'jpg', 'nasalFractureFilmDataUrl', '8fc79d89f18fbbaed37659db691a0a0a0b1fba780411148e9e024329be93f923'],
  ['mastoid_schuller', 'jpg', 'mastoidSchullerFilmDataUrl', '69bb4d793625bcfff00e1f800f6d7b11094332017ef3fd62966fd08324013171'],
  ['mastoid_other', 'jpg', 'mastoidOtherFilmDataUrl', '0c7d4a95455808cd84882560ba7c447240c9c25ac96111608ee8528a8397a0c8'],
  ['mastoid_split', 'jpg', 'mastoidSplitFilmDataUrl', 'ec6cd63c325504555cdceec369f81c08b2c91c889c557d95e68168c5e021f7e1'],
  ['neck_soft_ap', 'jpg', 'neckSoftApFilmDataUrl', 'fafda3475c470e01e05a95f6e56a301b91705082a31a9d27f8e9b201c59bb6ec'],
  ['neck_soft_lateral', 'jpg', 'neckSoftLateralFilmDataUrl', 'b68c0a0192e2fdf34020ab8a4ba6dd7c7dbdfe30c892c7d5a9151b893e8fdc70'],
  ['neck_calcium', 'jpg', 'neckCalciumFilmDataUrl', 'c62e01cbdc2fd8fd544ad8c7409c8e033158d0092ba212fb7a325b157b9b9060'],
  // Both flat foot films are masked copies. See tools/mask_flat_foot_text.py.
  ['flat_fig5', 'jpg', 'flatFig5FilmDataUrl', '3cbf2e3aa9c50952dd44542cbc5ecefa2616fc22b427dc3d2df42df65cca08bc'],
  ['flat_fig6', 'jpg', 'flatFig6FilmDataUrl', 'f3608bf6fd0030d17c181de7b979bfb80d0ab0eb04d6e534f8f3e2ddd959406f'],
  ['standing_knee', 'png', 'standingKneeFilmDataUrl', 'ac08bc077f897c97dbfa8e556ac5ddd0cd3b485b1deca218f9915796387fd794'],
  // Merchant main film: the whole Figure 4. The lesson crops panel A in the browser.
  ['knee_merchant', 'jpg', 'kneeMerchantFilmDataUrl', 'da0dad41563f56404a297de1f6d92c4ef6906923dbaa721bddd6405aa1cb4634'],
  ['knee_merchant_pair', 'jpg', 'kneeMerchantPairFilmDataUrl', '3ccbde5a3165016d7444fc2929ee0d5015fed862d0886108ace04b970f595b81'],
  ['cspine_ap', 'jpg', 'cspineApFilmDataUrl', '106859c8fd7ae886a929aeb68a1cfdcda4e1d59a6ab5cc009772440114a85342'],
  ['cspine_lat', 'jpg', 'cspineLatFilmDataUrl', 'cbdf31446d58873a7cd0060991708c376222977413069b4cf9a90bcbbde49d9f'],
  ['cspine_flex', 'jpg', 'cspineFlexFilmDataUrl', 'e4138417cd664731ce15c82e207e84fea41a077029d0a415e6744ca9ed743e52'],
  ['cspine_ext', 'jpg', 'cspineExtFilmDataUrl', '942a5017510a0c8776aabfdbb587ebdd78b69da37e3d8845457a09d6b4f6e433'],
  ['cspine_obl_rpo', 'png', 'cspineOblRpoFilmDataUrl', 'de096429e4d9bdf7948feceda94ea8b77f919b6f1bbf2abd5cb9c6dcd3338657'],
  ['cspine_obl_lpo', 'jpg', 'cspineOblLpoFilmDataUrl', 'c43884f05f040990341e476e3b18a73b2cd79ed9ef386f3e2fe6d7dd0bdb8f1a'],
  ['chest_pa', 'png', 'chestPaFilmDataUrl', '673bcaffa92f9f95bc1f9405691d6cc69aa5b9dd8a5cc14f9c2f85a0ede37b8f'],
  ['chest_lateral', 'jpg', 'chestLateralFilmDataUrl', '22a11485ebfa9358ee5d080c07ff10096eb970c4bfdeb677f1309f9f015ea0e2'],
  ['kub', 'jpg', 'kubFilmDataUrl', '8b2e27fc75f9e22b2006e9c4c5c292706370efe3947c74a48f54f1586e10d909'],
  ['chest_ap_lordotic', 'jpg', 'chestApLordoticFilmDataUrl', '53dc0771e8cec7ef4d3493f537d2320ac70368d600bbf80af58c6849f8ab9eb0'],
  ['chest_supine', 'jpg', 'chestSupineFilmDataUrl', '3e83e9888ffa27a5967bbf06f7ce1838a190da814ecb795a946e7b90ba1af406'],
  ['abdomen_pa_erect', 'png', 'abdomenPaErectFilmDataUrl', '3e870d078c9bf7c9626334f769f932b5821f30d24bb8fb386d457d799246733d'],
  ['ankle_ap', 'jpg', 'ankleApFilmDataUrl', 'c386843f8d030d49c2d56f4f748dda97286293888bbff15a03fbc245e60a4fac'],
  ['ankle_lateral', 'jpg', 'ankleLateralFilmDataUrl', '21fe7a5e39ad71e37593d4b9ef522d844748bfde1ee55128b3db05aaae5336e0'],
  ['ankle_mortise', 'jpg', 'ankleMortiseFilmDataUrl', 'f613645118488cf4e0c91bc9e280c9552c418101fa8e3c9f66ceda91c7c76e8e'],
  ['foot_ap', 'jpg', 'footApFilmDataUrl', '51b2160fe2b827d1e96b63baaf87ee51f892926da1a9ac725ffa86dd1c372801'],
  ['foot_oblique', 'jpg', 'footObliqueFilmDataUrl', 'fad6242e57c74133c4915601d3eb12c1fc6ad0e9a58c38ca8901d24de6c38d56'],
  ['hip_ap', 'jpg', 'hipApFilmDataUrl', 'c2a06c9fc97eaf8043478cd78dbf31b1585260efb0a3899a372f9168b0c6b013'],
  ['hip_lateral', 'jpg', 'hipLateralFilmDataUrl', '40530e04a5cf0cb21774f3dc259535ae05c1c3936c5942b2c80c2cc9c11e3b16'],
  ['hip_left_ap', 'jpg', 'hipLeftApFilmDataUrl', '99d9ced44cef8824ae44b12749737ff3ab0f34291bf186212c0dca11deb9f98e'],
  ['pelvis_ap', 'jpg', 'pelvisApFilmDataUrl', 'de6888b41adb6cfb9928141afc81c388a7e2b276816a312ac2443aa6e9dfd9fb'],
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
  assert(
    content.includes('window.XRAY_DATA.' + key + " = '" + data + "'") ||
    content.includes('window.XRAY_DATA.' + key + ' = "' + data + '"'),
    id + ' offline copy differs from original'
  );
  assert(Buffer.byteLength(content) < 5000000);
  console.log(id, bytes.length, 'bytes match');
}
