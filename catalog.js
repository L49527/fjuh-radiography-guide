// 共用部位目錄與檢查登錄表（支援 file:// 離線與 GitHub Pages 雙棲）
// 目錄只負責導覽。教材另在 exams/ 登錄，沒有對應資料時顯示待補。
(function () {
  const groups = [
    { id: 'head', label: '頭部', en: 'Skull' },
    { id: 'spine', label: '脊椎', en: 'Spine' },
    { id: 'chest', label: '胸部', en: 'Chest' },
    { id: 'upper', label: '上肢', en: 'Upper Limb' },
    { id: 'abdomen', label: '腹部', en: 'Abdomen' },
    { id: 'pelvis', label: '骨盆', en: 'Pelvis' },
    { id: 'lower', label: '下肢', en: 'Lower Limb' },
  ];

  const catalog = [
    {
      id: 'chest_pa',
      group: 'chest',
      title: '胸部後前位',
      shortTitle: 'Chest PA',
      en: 'Chest PA',
      keywords: ['chest', 'pa', '胸部', '後前位', '肩胛骨', 'scapula', '肺野', '旋轉', '吸氣', '肋膈角', '下巴'],
    },
    {
      id: 'chest_lateral',
      group: 'chest',
      title: '胸部左側位',
      shortTitle: 'Chest Lat',
      en: 'Chest Lateral',
      keywords: ['chest', 'lateral', 'lat', 'LL', 'left lateral', '胸部', '胸部側位', '側位', '左側位', '側胸片', '後肋'],
    },
    {
      id: 'chest_ap_lordotic',
      group: 'chest',
      title: '胸部 AP 前凸位',
      shortTitle: 'AP Lordotic',
      en: 'Chest AP Lordotic',
      keywords: ['胸部前凸位', '胸部 AP 前凸位', '前弓位', '肺尖位', '肺尖前凸', '前後軸位', 'ap axial', 'chest lordotic', 'apical lordotic', '後仰', '鎖骨'],
    },
    {
      id: 'chest_supine',
      group: 'chest',
      title: '胸部仰臥 AP',
      shortTitle: 'AP Supine',
      en: 'Chest Supine',
      keywords: ['胸部仰臥位', '胸部 AP 仰臥', '胸部躺姿', '仰躺', '臥位胸片', '平躺', '床邊', '移動式', 'bedside', 'mobile', 'portable', 'chest ap supine', 'supine ap'],
    },
    {id:'ribs_rao',group:'chest',title:'肋骨右前斜位',shortTitle:'Ribs RAO',en:'Ribs RAO',keywords:['rib','ribs','RAO','肋骨','斜位','右前斜位','左側肋骨']},
    {id:'ribs_lao',group:'chest',title:'肋骨左前斜位',shortTitle:'Ribs LAO',en:'Ribs LAO',keywords:['rib','ribs','LAO','肋骨','斜位','左前斜位','右側肋骨']},
    {
      id: 'skull_pa',
      group: 'head',
      title: '頭顱後前位',
      shortTitle: 'Skull PA',
      en: 'Skull PA',
      keywords: ['skull', 'head', 'cranium', '頭部', '頭顱', '頭骨', '後前位', 'pa', 'caldwell', '岩骨嵴'],
    },
    {
      id: 'skull_ap',
      group: 'head',
      title: '頭顱前後位',
      shortTitle: 'Skull AP',
      en: 'Skull AP',
      keywords: ['skull', 'head', 'cranium', '頭部', '頭顱', '頭骨', '前後位', 'ap', '眉間', '岩骨嵴', '眼眶'],
    },
    {
      id: 'skull_lateral',
      group: 'head',
      title: '頭顱側位',
      shortTitle: 'Skull Lat',
      en: 'Skull Lateral',
      keywords: ['skull', 'head', 'cranium', '頭部', '頭顱', '頭骨', '側位', 'lateral', 'lat', '蝶鞍', 'sella'],
    },
    {
      id: 'skull_towne',
      group: 'head',
      title: '頭顱 Towne 位',
      shortTitle: 'Skull Towne',
      en: 'Skull Towne',
      keywords: ['skull', 'head', '頭部', '頭顱', '頭骨', 'towne', 'ap axial', '軸位', '枕骨', '枕骨大孔', '鞍背', '岩骨'],
    },
    {
      id: 'skull_smv',
      group: 'head',
      title: '頭顱 SMV 位',
      shortTitle: 'Skull SMV',
      en: 'Skull SMV',
      keywords: ['skull', 'head', '頭部', '頭顱', '頭骨', 'smv', 'submentovertex', 'submentovertical', 'basal', '頦頂位', '顱底', '顴弓', '枕骨大孔'],
    },
    {
      id: 'skull_stenvers',
      group: 'head',
      title: '頭顱 Stenvers 位',
      shortTitle: 'Skull Stenvers',
      en: 'Skull Stenvers',
      keywords: ['skull', 'head', '頭部', '頭顱', '頭骨', 'stenvers', 'stenver', '斜位', 'petrous', '岩骨', '岩骨嵴', 'temporal bone', '顳骨', '內耳道', 'IAC', 'internal acoustic', 'mastoid', '乳突'],
    },
    {
      id: 'sinus_waters',
      group: 'head',
      title: '鼻竇 Waters 位',
      shortTitle: 'Sinus Waters',
      en: 'Sinus Waters',
      keywords: ['sinus', 'sinuses', 'paranasal', 'pns', '鼻竇', '副鼻竇', '鼻竇三方向', 'waters', 'occipitomental', '枕頦位', '上顎竇', '張口'],
    },
    {
      id: 'sinus_caldwell',
      group: 'head',
      title: '鼻竇 Caldwell 位',
      shortTitle: 'Sinus Caldwell',
      en: 'Sinus Caldwell',
      keywords: ['sinus', 'sinuses', 'paranasal', 'pns', '鼻竇', '副鼻竇', '鼻竇三方向', 'caldwell', 'occipitofrontal', '枕額位', '額竇', '篩竇'],
    },
    {
      id: 'sinus_lateral',
      group: 'head',
      title: '鼻竇側位',
      shortTitle: 'Sinus Lat',
      en: 'Sinus Lateral',
      keywords: ['sinus', 'sinuses', 'paranasal', 'pns', '鼻竇', '副鼻竇', '鼻竇三方向', 'lateral', 'lat', '側位', '蝶竇'],
    },
    {
      id: 'mandible_pa',
      group: 'head',
      title: '下顎骨 PA',
      shortTitle: 'Mandible PA',
      en: 'Mandible PA',
      keywords: ['mandible', 'jaw', 'head', '頭部', '下顎', '下顎骨', '下巴', 'pa', '正面', '髁突', '下顎枝', '下顎角', '骨折'],
    },
    {
      id: 'mandible_oblique',
      group: 'head',
      title: '下顎骨斜側位',
      shortTitle: 'Mandible Oblique',
      en: 'Mandible Axiolateral Oblique',
      keywords: ['mandible', 'jaw', 'head', '頭部', '下顎', '下顎骨', '下巴', '斜側位', '軸側斜位', 'axiolateral', 'oblique', 'lateral oblique', '下顎枝', '下顎角', '髁突', '下顎管'],
    },
    {
      id: 'tmj_closed',
      group: 'head',
      title: 'TMJ 閉口',
      shortTitle: 'TMJ Closed',
      en: 'TMJ Closed Mouth',
      keywords: ['tmj', 'head', '頭部', '顳顎關節', '顳顎', '下顎', 'schuller', 'closed', '閉口', '側位', '髁突', '關節窩'],
    },
    {
      id: 'tmj_open',
      group: 'head',
      title: 'TMJ 張口',
      shortTitle: 'TMJ Open',
      en: 'TMJ Open Mouth',
      keywords: ['tmj', 'head', '頭部', '顳顎關節', '顳顎', '下顎', 'schuller', 'open', '張口', '側位', '髁突', '關節結節'],
    },
    {
      id: 'zygoma_smv',
      group: 'head',
      title: '顴弓 SMV',
      shortTitle: 'Zygoma SMV',
      en: 'Zygomatic Arch SMV',
      keywords: ['zygoma', 'zygomatic', 'arch', 'head', '頭部', '顴弓', '顴骨', 'smv', 'submentovertex', '頦頂位', '顏面骨', '骨折'],
    },
    {
      id: 'nasal_lateral',
      group: 'head',
      title: '鼻骨側位',
      shortTitle: 'Nasal Lat',
      en: 'Nasal Bones Lateral',
      keywords: ['nasal', 'nose', 'nasal bone', '鼻骨', '鼻子', '鼻樑', '頭部', '顏面骨', '側位', 'lateral', 'lat', '前鼻棘'],
    },
    {
      id: 'mastoid_schuller',
      group: 'head',
      title: '乳突 Schuller 側位',
      shortTitle: 'Mastoid Schuller',
      en: 'Mastoid Schuller Lateral',
      keywords: ['mastoid', 'mastoids', 'schuller', '乳突', '乳突氣室', '顳骨', '頭部', '側位', '外耳道', '中耳炎'],
    },
    {
      id: 'neck_soft_ap',
      group: 'head',
      title: '頸部軟組織 AP',
      shortTitle: 'Neck Soft AP',
      en: 'Soft Tissue Neck AP',
      keywords: ['neck', 'soft tissue', '頸部', '軟組織', '氣道', '氣管', '喉', '異物', 'airway', 'ap', '正位'],
    },
    {
      id: 'neck_soft_lateral',
      group: 'head',
      title: '頸部軟組織側位',
      shortTitle: 'Neck Soft Lat',
      en: 'Soft Tissue Neck Lateral',
      keywords: ['neck', 'soft tissue', '頸部', '軟組織', '氣道', '會厭', '舌骨', '椎前軟組織', '異物', 'airway', 'epiglottis', 'lateral', 'lat', '側位'],
    },
    {
      id: 'cspine_ap',
      group: 'spine',
      title: '頸椎前後位',
      shortTitle: 'C-Spine AP',
      en: 'C-Spine AP',
      keywords: ['c-spine', 'cervical', '頸椎', 'ap', '前後位'],
    },
    {
      id: 'cspine_lat',
      group: 'spine',
      title: '頸椎側位',
      shortTitle: 'C-Spine Lat',
      en: 'C-Spine Lateral',
      keywords: ['c-spine', 'cervical', '頸椎', 'lat', '側位', 'c7'],
    },
    {
      id: 'cspine_flex',
      group: 'spine',
      title: '頸椎屈曲側位',
      shortTitle: 'C-Spine Flexion',
      en: 'C-Spine Flexion',
      keywords: ['c-spine', 'cervical', '頸椎', 'flex', 'flexion', '屈曲'],
    },
    {
      id: 'cspine_ext',
      group: 'spine',
      title: '頸椎伸展側位',
      shortTitle: 'C-Spine Extension',
      en: 'C-Spine Extension',
      keywords: ['c-spine', 'cervical', '頸椎', 'ext', 'extension', '伸展'],
    },
    {
      id: 'cspine_obl',
      group: 'spine',
      title: '頸椎 AP 斜位',
      shortTitle: 'C-Spine AP Oblique',
      en: 'C-Spine AP Oblique',
      keywords: ['c-spine', 'cervical', '頸椎', 'obl', 'oblique', '斜位', 'rpo', 'lpo'],
    },
    {"id":"tspine_ap","group":"spine","title":"胸椎前後位","shortTitle":"T-Spine AP","en":"T-Spine AP","keywords":["t-spine","thoracic","胸椎","胸椎前後位","T-Spine AP"]},
    {"id":"tspine_lat","group":"spine","title":"胸椎側位","shortTitle":"T-Spine Lateral","en":"T-Spine Lateral","keywords":["t-spine","thoracic","胸椎","胸椎側位","T-Spine Lateral"]},
    {id:'lspine_ap', group:'spine', title:'腰椎前後位', shortTitle:'L-Spine AP', en:'L-Spine AP', keywords:['l-spine','lumbar','腰椎','前後位','ap','脊椎']},
    {id:'lspine_lat', group:'spine', title:'腰椎中立側位', shortTitle:'L-Spine Lateral', en:'L-Spine Lateral', keywords:['l-spine','lumbar','腰椎','中立側位','lateral','脊椎']},
    {id:'lspine_flexion', group:'spine', title:'腰椎前屈側位', shortTitle:'L-Spine Flexion', en:'L-Spine Flexion', keywords:['l-spine','lumbar','腰椎','前屈側位','flexion','脊椎']},
    {id:'lspine_extension', group:'spine', title:'腰椎後伸側位', shortTitle:'L-Spine Extension', en:'L-Spine Extension', keywords:['l-spine','lumbar','腰椎','後伸側位','extension','脊椎']},
    {id:'lspine_rpo', group:'spine', title:'腰椎右後斜位', shortTitle:'L-Spine RPO', en:'L-Spine RPO', keywords:['l-spine','lumbar','腰椎','右後斜位','rpo','oblique obl 斜位']},
    {id:'lspine_lpo', group:'spine', title:'腰椎左後斜位', shortTitle:'L-Spine LPO', en:'L-Spine LPO', keywords:['l-spine','lumbar','腰椎','左後斜位','lpo','oblique obl 斜位']},
    {id:'coccyx_ap', group:'spine', subgroup:'Coccyx', title:'尾骨前後位', shortTitle:'Coccyx AP', en:'Coccyx AP Axial', keywords:['coccyx','tailbone','尾骨','尾椎','前後位','ap','axial','脊椎']},
    {id:'coccyx_lat', group:'spine', subgroup:'Coccyx', title:'尾骨側位', shortTitle:'Coccyx Lateral', en:'Coccyx Lateral', keywords:['coccyx','sacrum','tailbone','尾骨','尾椎','薦骨','側位','lateral','脊椎']},
    {
      id:'shoulder_external', group:'upper', title:'肩關節外旋位', shortTitle:'AP External Rotation', en:'Shoulder AP External Rotation',
      keywords:['肩關節 AP','肩膀','肩部','外旋','shoulder','external rotation','上肢'],
    },
    {
      id:'shoulder_internal', group:'upper', title:'肩關節內旋位', shortTitle:'AP Internal Rotation', en:'Shoulder AP Internal Rotation',
      keywords:['肩關節 AP','肩膀','肩部','內旋','shoulder','internal rotation','上肢'],
    },
    {
      id:'humerus_ap', group:'upper', title:'肱骨前後位', shortTitle:'Humerus AP', en:'Humerus AP',
      keywords:['humerus','肱骨','上臂','上臂正位','肱骨正位','右肱骨','上肢','ap'],
    },
    {
      id:'humerus_lateral', group:'upper', title:'肱骨側位', shortTitle:'Humerus Lat', en:'Humerus Lateral',
      keywords:['humerus','肱骨','上臂','上臂側位','右肱骨','內旋','上肢','lat','lateral'],
    },
    {
      id: 'elbow_ap',
      group: 'upper',
      title: '肘關節前後位', shortTitle: 'Elbow AP', en: 'Elbow AP',
      keywords: ['elbow','手肘','肘部','肘關節 AP','肘正位','手肘正面','左肘','上肢','ap elbow'],
    },
    {
      id: 'elbow_lateral', group: 'upper',
      title: '肘關節側位', shortTitle: 'Elbow Lat', en: 'Elbow Lateral',
      keywords: ['elbow','手肘','手肘側位','肘側位','肘部','左肘','上肢','lateral elbow','lateromedial'],
    },
    {
      id:'forearm_ap', group:'upper', title:'前臂前後位', shortTitle:'Forearm AP', en:'Forearm AP',
      keywords:['forearm','前臂','下臂','前臂正位','橈骨','尺骨','右前臂','上肢','ap'],
    },
    {
      id:'forearm_lateral', group:'upper', title:'前臂側位', shortTitle:'Forearm Lat', en:'Forearm Lateral',
      keywords:['forearm','前臂','下臂','橈骨','尺骨','右前臂','上肢','lat','lateral','lateromedial'],
    },
    {
      id: 'wrist_pa',
      group: 'upper',
      title: '手腕後前位', shortTitle:'Wrist PA', en:'Wrist PA',
      keywords:['wrist','手腕','腕關節','左腕','正位','pa','上肢'],
    },
    {
      id:'wrist_lateral',group:'upper',title:'手腕側位',shortTitle:'Wrist Lateral',en:'Wrist Lateral',
      keywords:['wrist','手腕','腕關節','左腕','lat','上肢'],
    },
    {
      id:'wrist_ulnar_deviation',group:'upper',title:'手腕尺偏位',shortTitle:'Ulnar Deviation',en:'Wrist Ulnar Deviation',
      keywords:['手腕','腕關節','尺偏','尺側偏移','右腕','wrist','ulnar deviation','舟狀骨','上肢'],
    },
    {
      id:'wrist_radial_deviation',group:'upper',title:'手腕橈偏位',shortTitle:'Radial Deviation',en:'Wrist Radial Deviation',
      keywords:['手腕','腕關節','橈偏','橈側偏移','右腕','wrist','radial deviation','舟狀骨','上肢'],
    },
    {
      id: 'hand_pa',
      group: 'upper',
      title: '手部 PA',
      shortTitle: 'Hand PA',
      en: 'Hand PA',
      keywords: ['hand', '手部', '手指', 'pa', '上肢'],
    }, {
      id:'hand_oblique', group:'upper', title:'手部斜位', shortTitle:'Hand Obl', en:'Hand Oblique', keywords:['hand','手部','手指','斜位','oblique','上肢'],
    },
    {id:'finger_pa',group:'upper',subgroup:'Finger',title:'手指 PA',shortTitle:'Finger PA',en:'Finger PA',keywords:['finger','pa','手指','食指','中指','無名指','小指','正位','上肢']},
    {id:'finger_oblique',group:'upper',subgroup:'Finger',title:'手指斜位',shortTitle:'Finger Obl',en:'Finger Oblique',keywords:['finger','oblique','手指','食指','中指','無名指','小指','斜位','上肢']},
    {id:'finger_lateral',group:'upper',subgroup:'Finger',title:'手指側位',shortTitle:'Finger Lat',en:'Finger Lateral',keywords:['finger','lateral','手指','食指','中指','無名指','小指','側位','上肢']},
    {id:'thumb_ap',group:'upper',subgroup:'Thumb',title:'拇指 AP',shortTitle:'Thumb AP',en:'Thumb AP',keywords:['thumb','ap','拇指','大拇指','正位','上肢']},
    {id:'thumb_oblique',group:'upper',subgroup:'Thumb',title:'拇指斜位',shortTitle:'Thumb Obl',en:'Thumb Oblique',keywords:['thumb','oblique','拇指','大拇指','斜位','上肢']},
    {id:'thumb_lateral',group:'upper',subgroup:'Thumb',title:'拇指側位',shortTitle:'Thumb Lat',en:'Thumb Lateral',keywords:['thumb','lateral','拇指','大拇指','側位','上肢']},
    {
      id: 'kub',
      group: 'abdomen',
      title: '腹部 KUB 仰臥 AP',
      shortTitle: 'KUB',
      en: 'Abdomen KUB',
      keywords: ['kub', 'k.u.b.', 'abdomen', 'abdomen ap supine', 'abdomen supine', '腹部', '腹部仰臥', '腎臟', '輸尿管', '膀胱', '泌尿道', '髂嵴'],
    },
    {
      id: 'abdomen_pa_erect',
      group: 'abdomen',
      title: '腹部站立 PA',
      shortTitle: 'PA Erect',
      en: 'Abdomen PA Erect',
      keywords: ['腹部立位', '腹部站立後前位', '站立腹部', '腹部直立', '腹部 PA 站立', 'abdomen erect', 'erect abdomen', 'upright abdomen', '水平射束', '膈下', '氣液面'],
    },
    {
      id: 'abdomen_lld',
      group: 'abdomen',
      title: '腹部左側臥 AP',
      shortTitle: 'L Decubitus',
      en: 'Abdomen Left Lateral Decubitus',
      keywords: ['decubitus', 'decub', 'lld', 'left lateral decubitus', '側臥', '左側臥', '左側臥位', '腹部側臥', '游離氣體', '氣液面', '水平射束', 'free air', 'pneumoperitoneum'],
    },
    {
      id: 'pelvis_ap',
      group: 'pelvis',
      title: '骨盆 AP',
      shortTitle: 'Pelvis AP',
      en: 'Pelvis AP',
      keywords: ['pelvis', 'pelvic ap', '骨盆', '骨盆前後位', '髖', 'ap', '內旋', '閉孔', '骨盆環'],
    },
    {
      id: 'hip_ap',
      group: 'pelvis',
      title: '髖關節 AP',
      shortTitle: 'Hip AP',
      en: 'Hip AP',
      keywords: ['hip', '髖關節', '股骨頸', 'ap', '骨盆', 'pelvis', 'pelvic'],
    },
    {
      id: 'hip_lateral',
      group: 'pelvis',
      title: '髖關節側位',
      shortTitle: 'Hip Lat',
      en: 'Hip Lateral',
      keywords: ['hip', 'hip lateral', '髖關節', '髖側位', '左髖', '股骨頸', '骨盆', 'pelvis', 'pelvic'],
    },
    {
      id: 'femur_ap',
      group: 'lower',
      title: '股骨前後位',
      shortTitle: 'Femur AP',
      en: 'Femur AP',
      keywords: ['femur', '股骨', '大腿', '左股骨', '股骨正面', '大腿骨', '下肢', 'ap femur', 'thigh'],
    },
    {
      id: 'femur_lateral',
      group: 'lower',
      title: '股骨側位',
      shortTitle: 'Femur Lat',
      en: 'Femur Lateral',
      keywords: ['femur', '股骨', '大腿', '左股骨', '股骨側面', '大腿骨', '下肢', 'lateral femur', 'thigh', 'mediolateral'],
    },
    {
      id: 'knee_ap',
      group: 'lower',
      title: '膝關節前後位',
      shortTitle: 'Knee AP',
      en: 'Knee AP',
      keywords: ['knee', '膝關節', '膝蓋', '右膝', '膝關節 AP', '膝正面', '膝部正位', '膝關節正位', '下肢', 'ap knee', 'anteroposterior'],
    },
    {
      id: 'knee_lateral',
      group: 'lower',
      title: '膝關節側位',
      shortTitle: 'Knee Lat',
      en: 'Knee Lateral',
      keywords: ['knee', '膝關節', '膝蓋', '右膝', '膝關節側面', '膝側位', '膝蓋側面', '下肢', 'lateral knee', 'knee lat', 'mediolateral'],
    },
    {
      id: 'standing_knee_ap', group: 'lower', subgroup: 'Standing Knee', title: '雙膝站立前後位', shortTitle: 'Standing AP',
      en: 'Bilateral Standing Knee AP', keywords: ['站立膝','膝關節','雙膝','負重','standing knee','Bilateral Standing Knee AP'],
    },
    {
      id: 'standing_knee_lateral', group: 'lower', subgroup: 'Standing Knee', title: '膝關節站立側位', shortTitle: 'Standing Lat',
      en: 'Standing Knee Lateral', keywords: ['站立膝','膝關節','雙膝','負重','standing knee','Standing Knee Lateral'],
    },
    {
      id: 'knee_merchant', group: 'lower', title: '髕骨軸位 Merchant 法', shortTitle: 'Merchant',
      en: 'Knee Merchant View', keywords: ['merchant','髕骨','膝蓋骨','髕股關節','膝關節','軸位','patella','patellofemoral','skyline','sunrise','tangential','下肢'],
    },
    {
      id: 'leg_ap',
      group: 'lower',
      subgroup: 'Lower Leg',
      title: '小腿前後位',
      shortTitle: 'Leg AP',
      en: 'Lower Leg AP',
      keywords: ['tibia', 'fibula', '小腿', '脛骨', '腓骨', '右小腿', '脛腓骨', '下肢', 'lower leg', 'tib fib', 'ap leg'],
    },
    {
      id: 'leg_lateral',
      group: 'lower',
      subgroup: 'Lower Leg',
      title: '小腿側位',
      shortTitle: 'Leg Lat',
      en: 'Lower Leg Lateral',
      keywords: ['tibia', 'fibula', '小腿', '脛骨', '腓骨', '右小腿', '脛腓骨', '下肢', 'lower leg', 'tib fib', 'lateral leg', 'mediolateral'],
    },
    {
      id: 'ankle_ap',
      group: 'lower',
      title: '踝關節前後位',
      shortTitle: 'Ankle AP',
      en: 'Ankle AP',
      keywords: ['ankle', '腳踝', '踝關節', '正面', '前後位', '下肢'],
    },
    {
      id: 'ankle_mortise',
      group: 'lower',
      title: '踝關節 Mortise',
      shortTitle: 'Ankle Mortise',
      en: 'Ankle Mortise',
      keywords: ['ankle', '腳踝', '踝關節', 'mortise', '下肢'],
    },
    {
      id: 'ankle_lateral',
      group: 'lower',
      title: '踝關節側位',
      shortTitle: 'Ankle Lat',
      en: 'Ankle Lateral',
      keywords: ['ankle', '腳踝', 'lateral', 'lat', '踝關節', '側面', '下肢'],
    },
    {
      id: 'foot_ap',
      group: 'lower',
      title: '足部前後位',
      shortTitle: 'Foot AP',
      en: 'Foot AP',
      keywords: ['foot', '足部', '腳掌', 'ap', 'dorsoplantar', '足背至足底', '下肢'],
    },
    {
      id: 'foot_oblique',
      group: 'lower',
      title: '足部斜位',
      shortTitle: 'Foot Obl',
      en: 'Foot Oblique',
      keywords: ['foot', '足部', '腳掌', 'oblique', '斜位', '下肢'],
    },
    {id:'calcaneus_axial',subgroup:'Calcaneus',group:'lower',title:'跟骨軸位',shortTitle:'Calcaneus Axial',en:'Calcaneus Axial (Plantodorsal)',keywords:['calcaneus','os calcis','heel','跟骨','足跟','下肢','軸位','axial','harris']},
    {id:'calcaneus_lateral',subgroup:'Calcaneus',group:'lower',title:'跟骨側位',shortTitle:'Calcaneus Lat',en:'Calcaneus Lateral',keywords:['calcaneus','os calcis','heel','跟骨','足跟','下肢','側位','lateral']},
    {id:'flat_foot_lateral',subgroup:'Foot',group:'lower',title:'扁平足側位',shortTitle:'Flat Foot Lat',en:'Flat Foot Lateral',keywords:['足部','扁平足','flat foot','pes planus','負重','足弓']},
  ];

  // The short credit shown under the player, one entry per film file. The full
  // records with links stay in LICENSES.md and in each lesson's references.
  const filmCredits = new Map(Object.entries({
    'Usman Bashir · Radiopaedia rID 18394 · CC BY-NC-SA 3.0': 'chest_pa_film',
    'CDC / Phyllis Q. Edwards · PHIL #20123 · 公共領域': 'chest_lateral_film',
    'CDC / Phyllis Q. Edwards · PHIL #20122 · 公共領域': 'chest_lateral_pair_pa',
    'Jeremy Jones · Radiopaedia rID 34067 · CC BY-NC-SA 3.0': 'kub_film',
    'Ian Bickle · Radiopaedia rID 56489 · CC BY-NC-SA 3.0': 'chest_ap_lordotic_film',
    'Yi-Jin Kuok · Radiopaedia rID 17910 · CC BY-NC-SA 3.0': 'chest_supine_film chest_supine_pair_pa',
    'Craig Hacking · Radiopaedia rID 40900 · CC BY-NC-SA 3.0': 'abdomen_pa_erect_film abdomen_pa_erect_pair_supine',
    'Craig Hacking · Radiopaedia rID 69095 · CC BY-NC-SA 3.0': 'calcaneus_axial_film calcaneus_lateral_film',
    'Daniel J Bell · Radiopaedia rID 66293 · CC BY-NC-SA 3.0': 'coccyx_ap_film coccyx_lat_film',
    'Dalia Ibrahim · Radiopaedia rID 210356 · CC BY-NC-SA 3.0': 'ribs_rao_film ribs_lao_film',
    'Jmarchn · Wikimedia Commons · CC BY-SA 3.0': 'coccyx_range_film',
    'Popescu 等 2024 · J Clin Med · CC BY 4.0': 'mastoid_schuller_film mastoid_other_film mastoid_split_film',
    'Badki 等 2023 · Cureus · CC BY': 'skull_smv_film',
    'Ian Bickle · Radiopaedia rID 76412 · CC BY-NC-SA 3.0': 'mandible_oblique_film',
    'Amanda Er · Radiopaedia rID 165713 · CC BY-NC-SA 3.0': 'skull_ap_film',
    'Andrew Murphy · Radiopaedia rID 54433 · CC BY-NC-SA 3.0': 'mandible_fracture_film',
    'Gni Liew · Radiopaedia rID 165961 · CC BY-NC-SA 3.0': 'tmj_closed_film tmj_open_film tmj_left_open_film',
    'Andrew Murphy · Radiopaedia rID 48597 · CC BY-NC-SA 3.0': 'zygoma_smv_film',
    'Andrew Murphy · Radiopaedia rID 55516 · CC BY-NC-SA 3.0': 'skull_stenvers_film',
    'Hellerhoff · Wikimedia Commons · CC BY-SA 3.0': 'skull_towne_film abdomen_lld_film abdomen_lld_supine_film finger_middle_lateral_film finger_middle_pa_film',
    'Hellerhoff · Wikimedia Commons · CC BY-SA 4.0': 'finger_index_lateral_film finger_little_pa_film finger_little_oblique_film thumb_ap_film thumb_lateral_film',
    'Mikael Häggström · Wikimedia Commons · CC0': 'knee_ap_film knee_lateral_film hip_ap_film hip_lateral_film hip_left_ap_film pelvis_ap_film ankle_ap_film ankle_mortise_film ankle_lateral_film foot_ap_film foot_oblique_film elbow_ap_film elbow_lateral_film wrist_pa_film wrist_lateral_film wrist_deviation_film hand_pa_film hand_oblique_film',
    'Stillwaterising · Wikimedia Commons · CC0': 'cspine_ap_film cspine_lat_film cspine_flex_film cspine_ext_film',
    'Hikmah 等 2025 · JURRIKE 圖 2 · CC BY-SA 4.0': 'cspine_obl_rpo_film cspine_obl_lpo_film',
    'Nevit Dilmen · Wikimedia Commons · CC BY-SA 3.0': 'neck_soft_ap_film neck_soft_lateral_film neck_calcium_film nasal_lateral_film nasal_fracture_film skull_pa_film skull_pa_high_film sinus_waters_open_film finger_fan_lateral_film forearm_film humerus_ap_film humerus_lateral_film femur_ap_film femur_ap_hip_film femur_lateral_film femur_lateral_shaft_film leg_ap_film leg_ap_ankle_film leg_lateral_film leg_lateral_ankle_film',
    'Tomáš Vendiš · Wikimedia Commons · CC BY 3.0': 'skull_lateral_film',
    'Ptrump16 · Wikimedia Commons · CC BY-SA 4.0': 'sinus_waters_film sinus_caldwell_film sinus_caldwell_low_film sinus_lateral_film',
    'IanWhyte · Wikimedia Commons · CC BY-SA 4.0': 'tspine_ap_film tspine_lat_film',
    'Arai 等 2013 · Case Rep Orthop 圖 1、2 · CC BY': 'lspine_ap_film lspine_lat_film lspine_flexion_film lspine_extension_film lspine_rpo_film lspine_lpo_film',
    'Jamal & Shaqroon 2025 · Cureus 圖 1 · CC BY 4.0': 'standing_knee_film',
    'Na 等 2022 · Knee Surg Relat Res 圖 4A · CC BY 4.0': 'knee_merchant_film',
    'Linscheid 等 2026 · Ochsner J 圖 3 · CC BY 4.0': 'knee_merchant_pair_film',
    'Polichetti 等 2023 · Diagnostics 圖 5、6 · CC BY 4.0': 'flat_fig5_film flat_fig6_film',
    'Kadi 等 2017 · JBSR 圖 1 · CC BY 4.0': 'shoulder_rotation_film',
  }).flatMap(([credit, stems]) => stems.split(' ').map(stem => [stem, credit])));

  // Null for an image made while the lesson loads, such as one panel cut from a figure.
  function filmCredit(src) {
    const m = /^assets\/([\w-]+)\.\w+$/.exec(src || '');
    return m ? filmCredits.get(m[1]) || '來源待補' : null;
  }

  const exams = Object.create(null);

  function registerExam(id, config) {
    if (!getItem(id) || exams[id] || config?.id !== id) {
      throw new Error('重複或無效的檢查 ID: ' + id);
    }
    if (!Array.isArray(config.topics) || !config.topics.length ||
        !config.filmSrc || !(config.filmWidth > 0 && config.filmHeight > 0) ||
        config.sourceLinks?.some(k => !config.references[k])) {
      throw new Error(id + ' 缺少教材主題、影像或尺寸');
    }
    const ids = new Set();
    for (const t of config.topics) {
      if (!t.id || ids.has(t.id) || !config.groups.some(g => g.id === t.group) ||
          !t.refs?.length || t.refs.some(k => !config.references[k]) ||
          (!t.roi && typeof config.drawProjection !== 'function')) {
        throw new Error(id + ' 主題或來源設定不完整：' + t.id);
      }
      ids.add(t.id);
    }
    // Taken now, because some lessons swap filmSrc for a cut panel when they open.
    config.filmCredit = filmCredit(config.sourceFigure || config.filmSrc) || '來源待補';
    exams[id] = config;
  }

  function getGroup(groupId) {
    return groups.find((g) => g.id === groupId) || null;
  }

  function getItem(id) {
    return catalog.find((item) => item.id === id) || null;
  }

  // Heavy data loads on demand with classic <script> tags, which also work
  // from file://. Each bundled film data/X.js holds the bytes of assets/X.*.
  window.XRAY_DATA = window.XRAY_DATA || {};
  const bundledFilms = new Set([
    'skull_ap_film', 'skull_pa_film', 'skull_pa_high_film', 'skull_lateral_film', 'skull_towne_film', 'skull_smv_film', 'skull_stenvers_film', 'mandible_oblique_film',
    'mandible_fracture_film', 'tmj_closed_film', 'tmj_open_film', 'tmj_left_open_film', 'zygoma_smv_film',
    'sinus_waters_film', 'sinus_waters_open_film', 'sinus_caldwell_film', 'sinus_caldwell_low_film', 'sinus_lateral_film',
    'coccyx_ap_film', 'coccyx_lat_film', 'coccyx_range_film',
    'calcaneus_axial_film', 'calcaneus_lateral_film',
    'tspine_ap_film', 'tspine_lat_film', 'ribs_rao_film', 'ribs_lao_film',
    'lspine_ap_film', 'lspine_lat_film', 'lspine_flexion_film', 'lspine_extension_film', 'lspine_rpo_film', 'lspine_lpo_film',
    'cspine_ap_film', 'cspine_lat_film', 'cspine_flex_film', 'cspine_ext_film', 'cspine_obl_rpo_film', 'cspine_obl_lpo_film',
    'abdomen_pa_erect_film', 'abdomen_lld_film', 'abdomen_lld_supine_film', 'chest_ap_lordotic_film', 'chest_lateral_film', 'chest_pa_film',
    'chest_supine_film', 'elbow_ap_film', 'elbow_lateral_film', 'forearm_film', 'humerus_ap_film', 'humerus_lateral_film', 'standing_knee_film', 'knee_merchant_film', 'knee_merchant_pair_film', 'knee_ap_film', 'knee_lateral_film',
    'ankle_ap_film', 'ankle_mortise_film', 'ankle_lateral_film', 'foot_ap_film', 'foot_oblique_film', 'flat_fig5_film', 'flat_fig6_film',
    'femur_ap_film', 'femur_ap_hip_film', 'femur_lateral_film', 'femur_lateral_shaft_film', 'leg_ap_film', 'leg_ap_ankle_film', 'leg_lateral_film', 'leg_lateral_ankle_film',
    'pelvis_ap_film', 'hip_ap_film', 'hip_left_ap_film', 'hip_lateral_film', 'kub_film', 'shoulder_rotation_film', 'wrist_deviation_film', 'wrist_lateral_film', 'wrist_pa_film', 'hand_pa_film', 'hand_oblique_film',
    'nasal_lateral_film', 'nasal_fracture_film', 'mastoid_schuller_film', 'mastoid_other_film', 'mastoid_split_film', 'neck_soft_ap_film', 'neck_soft_lateral_film', 'neck_calcium_film',
    'finger_index_lateral_film', 'finger_middle_lateral_film', 'finger_middle_pa_film', 'finger_fan_lateral_film', 'finger_little_pa_film', 'finger_little_oblique_film', 'thumb_ap_film', 'thumb_lateral_film',
  ]);
  // Abdomen exams hide the chest meshes, so they skip the chest anatomy.
  const chest = ['data/mannequin_male.js', 'data/chest_anatomy_1.js', 'data/chest_anatomy_2.js'];
  const abdomen = ['data/mannequin_male.js', 'data/abdominal_anatomy.js'];
  const modelData = {
    'standing-knee': ['data/standing_left.js'], merchant: ['data/standing_left.js'],
    tspine: ['data/tspine_anatomy.js'],
    ribs: ['data/tspine_anatomy.js', 'data/sternum_anatomy.js'], finger: ['data/hand_anatomy.js'],
    lspine: ['data/lspine_anatomy.js'], coccyx: ['data/lspine_anatomy.js'],
    'right-forearm': ['data/forearm_anatomy.js'], 'right-humerus': ['data/humerus_anatomy.js'],
    cspine: ['data/cspine_anatomy.js'],
    skull: ['data/skull_anatomy.js'],
    'left-femur': ['data/femur_anatomy.js'], 'right-leg': ['data/leg_anatomy.js'],
    'chest-pa': chest, 'chest-lateral': chest, 'chest-lordotic': chest, 'chest-supine': chest,
    'kub': abdomen, 'abdomen-erect': abdomen,
    'abdomen-lld': ['data/abdominal_anatomy.js', 'data/liver_anatomy.js'],
  };
  const scripts = new Map();

  function filmStem(src) {
    const m = /^assets\/([\w-]+)\.\w+$/.exec(src || '');
    return m && bundledFilms.has(m[1]) ? m[1] : null;
  }

  function loadScript(src) {
    if (!scripts.has(src)) {
      scripts.set(src, new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => {
          scripts.delete(src);
          s.remove();
          reject(new Error('無法載入 ' + src));
        };
        document.head.appendChild(s);
      }));
    }
    return scripts.get(src);
  }

  // An offline data URL when its script has loaded, otherwise the path as given.
  function resolveSrc(src) {
    const stem = filmStem(src);
    if (!stem) return src;
    const key = stem.replace(/_(\w)/g, (_, c) => c.toUpperCase()) + 'DataUrl';
    return window.XRAY_DATA[key] || src;
  }

  function dataFor(exam) {
    const films = [exam.sourceFigure, exam.filmSrc, exam.comparison?.src, exam.comparison?.currentFilm?.src, ...Object.values(exam.films || {}).map(f => f.src)].map(filmStem).filter(Boolean);
    return [...(modelData[exam.model] || []), ...(exam.data || []), ...[...new Set(films)].map(stem => 'data/' + stem + '.js')];
  }

  function loadExamData(id) {
    const exam = exams[id];
    if (!exam) return Promise.resolve();
    const scripts = dataFor(exam).map(loadScript);
    const extra = filmStem(exam.comparison?.extra?.src);
    if (extra) scripts.push(loadScript('data/' + extra + '.js').catch(() => {}));
    return Promise.all(scripts);
  }

  // Shared named guide for existing, reviewed film coordinates.
  function drawFilmLandmark(ctx, name, x, y, radius, boxHeight) {
    const {W,H,u,stroke,circle,rect,drawLabel,mint,amber,navy} = ctx;
    const color = u >= .25 && u < .75 ? amber : mint;
    const size = Math.min(56,W * .056);
    const width = Math.max(1,W * .006);
    const tx = Math.max(size * (name.length / 2 + .4),
      Math.min(W - size * (name.length / 2 + .4), x < W / 2 ? x + W * .23 : x - W * .23));
    const ty = y < H * .6 ? Math.min(H - size,y + W * .19) : Math.max(size,y - W * .19);
    const dy = ty - y;
    const startY = y + Math.sign(dy) * (boxHeight ? boxHeight / 2 : radius);
    if (boxHeight) rect(x-radius,y-boxHeight/2,2*radius,boxHeight,color,width,[2.6*width,1.5*width]);
    else circle(x,y,radius,color,width);
    stroke('M'+x+' '+startY+'L'+tx+' '+ty,color,width * .72);
    drawLabel(tx,ty,name,color,navy,size);
  }

  window.XrayApp = {
    defaultExamId: 'chest_pa',
    groups,
    catalog,
    exams,
    registerExam,
    getGroup,
    getItem,
    loadExamData,
    resolveSrc,
    filmCredit,
    drawFilmLandmark,
  };
})();
