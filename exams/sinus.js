// Sinus Waters, Caldwell and lateral. Film coordinates are pixels of the original JPEGs.
(function (App) {
  const camosun = 'https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=';
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const films = {
    sinus_waters:{label:'閉口 Waters',file:'Paranasal_sinuses_radiograph_occipitomental_projection.jpg',width:1096,height:870,date:'2020-01-08'},
    sinus_waters_open:{label:'張口 Waters',file:'Medical_X-Ray_imaging_CUK03_nevit.jpg',width:1784,height:2384},
    sinus_caldwell:{label:'Caldwell',file:'Paranasal_sinuses_radiograph_occipitofrontal.jpg',width:1028,height:1137,date:'2019-12-16'},
    sinus_caldwell_low:{label:'岩骨嵴太低',file:'Paranasal_sinuses_radiograph_(occipitofrontal).jpg',width:987,height:943},
    sinus_lateral:{label:'側位',file:'Paranasal_sinuses_radiograph_lateral_projection.jpg',width:1231,height:1049,date:'2020-01-08'},
  };
  const references = {
    ...Object.fromEntries(Object.entries(films).map(([id,f]) => [id,[(id === 'sinus_waters_open' ? '© Nevit Dilmen' : 'Ptrump16')+' · '+f.label,commons+f.file]])),
    license:['CC BY-SA 4.0 · Ptrump16 四張','https://creativecommons.org/licenses/by-sa/4.0/'],
    licenseOpen:['CC BY-SA 3.0 · 張口 Waters','https://creativecommons.org/licenses/by-sa/3.0/'],
    caldwell:['Camosun College · Caldwell 影像評估，第 50 頁',camosun+'50'],
    waters:['Camosun College · Waters 影像評估，第 51 頁',camosun+'51'],
    lateral:['Camosun College · 側位影像評估，第 52 頁',camosun+'52'],
    clark:["Clark's Positioning · 顏面骨與鼻竇",'https://doctorlib.org/medical/clarks-positioning/9.html'],
    gate:['Clinical Gate · 頭顱、顏面骨與鼻竇','https://clinicalgate.com/2015/05/03/skull-facial-bones-and-paranasal-sinuses/'],
    protocol:['Dartmouth Health · 鼻竇投照，第 32 頁','https://geiselmed.dartmouth.edu/radiology/wp-content/uploads/sites/47/2025/12/DX-Protocol-2025-Updated.pdf#page=32'],
    erad:['eRADIMAGING · 顏面骨攝影，第 49、52、61 頁','http://assets.asimcme.com/erad1051/FacialBoneDR_CMS_opt3.pdf#page=49'],
    r101:['Radiography101 · 顏面骨擺位','https://radiography101.org/articles/facial-bones-xray-positioning'],
    trt:['The Radiologic Technologist · Waters 與張口 Waters','https://theradiologictechnologist.com/standard-modified-waters-methods-radiology/'],
    model:['BodyParts3D · 頭骨','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html'],
  };

  // Every leader line: name, landmark x/y, label x/y, close-up width.
  const marks = {
    sinus_waters:{
      side:['側標',932,165,940,320,150], frontal:['額竇',430,175,300,60,240], septum:['鼻中隔',483,400,620,270,260],
      right:['右上顎竇',362,460,190,330,220], left:['左上顎竇',632,440,800,330,220],
      floor:['上顎竇底',622,514,640,700,200], ridge:['岩骨嵴',705,517,900,650,220],
      rightRim:['右眼眶外緣',250,262,200,110,260], leftRim:['左眼眶外緣',722,240,640,100,260],
      exit:['acanthion',488,525,500,700,240], upper:['上排牙齒',515,550,780,690,220], lower:['下排牙齒',510,625,290,730,220],
      mouth:['嘴巴',500,575,500,740,220], tooth:['植牙金屬',382,605,230,740,220], outer:['顱骨外緣',868,330,950,450,200],
    },
    sinus_waters_open:{
      sphenoid:['蝶竇',1026,1588,1240,1780,640], upper:['上排牙齒',972,1507,1200,1330,640], lower:['下排牙齒',930,1900,1190,2080,640],
      antrum:['上顎竇',1220,1285,1440,1100,560],
    },
    sinus_caldwell:{
      side:['側標 L',920,120,830,270,180], mid:['鼻中隔',537,660,537,900,260], frontal:['額竇',490,535,320,370,260],
      ethmoid:['前篩竇',592,645,700,880,240], exit:['nasion',537,612,537,370,260],
      rightRim:['右眼眶外緣',302,562,260,400,260], leftRim:['左眼眶外緣',773,547,780,390,260],
      roof:['眼眶上緣',695,515,720,370,300], ridge:['岩骨嵴',770,609,870,440,300], petrous:['眼眶內的岩骨',700,660,770,900,300],
      wire:['金屬線',540,762,540,960,300], outer:['顱骨外緣',925,400,790,270,200], antrum:['上顎竇',420,745,270,950,260],
      tooth:['植牙金屬',430,930,640,1060,260],
    },
    sinus_caldwell_low:{
      roof:['眼眶上緣',620,478,620,330,320], low:['眼眶下緣',331,686,190,560,320], ridge:['岩骨嵴',690,680,800,560,320],
    },
    sinus_lateral:{
      side:['側標',1035,165,1000,340,160], face:['臉部',905,680,1090,560,260], skull:['顱底',300,790,300,980,300],
      frontal:['額竇',835,345,1040,430,240], ethmoid:['篩竇',720,500,1040,500,260], antrum:['上顎竇',705,650,1060,640,320],
      sphenoid:['蝶竇',572,535,310,420,240], sella:['蝶鞍',478,565,210,540,240], roof:['眼眶頂',680,385,470,230,300],
      wing:['蝶骨大翼',645,490,400,310,260], ramus:['下顎枝',445,880,230,960,260], atlas:['C1 後弓',235,880,250,1000,240],
      palate:['硬顎',745,742,1060,750,260], center:['中心投影區',590,585,300,740,260], outer:['額骨外緣',868,330,1040,440,200],
    },
  };

  const turned = ['兩側等距','臉轉向右，右側較窄 → 往左轉回','臉轉向左，左側較窄 → 往右轉回'];
  const faults = {
    sinus_waters_rotation:turned, sinus_caldwell_rotation:turned,
    sinus_waters_chin:['岩骨嵴在竇底緊下方','下巴太低，岩骨嵴疊進上顎竇 → 抬下巴','下巴太高，岩骨嵴離竇底太遠 → 收下巴'],
    sinus_waters_drift:['嘴張開，頭不動','頭跟著後仰 → 頭放回原位','頭跟著前低 → 頭抬回原位'],
    sinus_caldwell_chin:['岩骨嵴在眼眶下三分之一','下巴太低，岩骨嵴太高 → 抬下巴','下巴太高，岩骨嵴太低 → 收下巴'],
    sinus_lateral_rotation:['左右前後重疊','臉朝向板 → 轉離板','臉離開板 → 轉向板'],
    sinus_lateral_tilt:['眼眶頂上下重疊','頭頂歪向板 → 扶離板','頭頂歪離板 → 扶向板'],
    sinus_lateral_tell:['左右都重疊','前後分開是旋轉 → 把臉轉正','上下分開是側傾 → 把頭扶正'],
    sinus_lateral_chin:['IOML 平行地面','下巴太高 → 收下巴','下巴太低 → 抬下巴'],
  };
  const single = {
    sinus_waters_oml:['下巴還沒抬夠','OML 與板 37°'],
    sinus_waters_open:['閉口','張口'],
    sinus_waters_upright:['射束斜射','射束水平'],
    sinus_caldwell_oml:['OML 還是水平','OML 抬高 15°'],
    sinus_caldwell_beam:['尾側 15° 斜射','射束水平'],
    sinus_lateral_upright:['射束斜射','射束水平'],
  };

  // [slug, name, English, group, view, marks, question, check, action, note, refs, captions, second film]
  const lessons = {
    sinus_waters:[
      ['marker','PA 方向與側標','PA direction and marker','position','front',['side','septum','right'],
        '射束從哪一面進去？','病人面向板。射束從後腦進，從臉部出。看片時，病人的右側在畫面左邊。','先找側標，再確認左右。側標不要蓋到骨頭。',
        '這張片的側標是 L，在畫面右邊，是病人的左側。',['sinus_waters','clark'],
        ['先找側標。','再找鼻中隔。','病人右側在畫面左邊。']],
      ['coverage','照野：額竇到上顎竇','Coverage','position','front',['frontal','right','floor'],
        '鼻竇都有入片嗎？','上面要有額竇，下面要有完整的上顎竇。左右兩側的上顎竇都要看到。','由上往下看一次。有切邊就重新對中心，再調整照野。',
        '骨模沒有鼻竇的氣腔，圓圈只標出大概位置。',['waters','protocol'],
        ['先看額竇。','再看上顎竇。','上顎竇底也要入片。']],
      ['center','中心：acanthion','Centring at the acanthion','position','side',['exit','right','frontal'],
        '射束要從哪裡出來？','射束水平，垂直於板，從 acanthion 出來。acanthion 在鼻子和上唇的交界。','中心太高或太低，鼻竇都會偏到一邊。把中心移回 acanthion。',
        '中心偏移的樣子為推得。片上的點是骨頭的參考位置，不是皮膚上的定位點。',['waters','gate'],
        ['射束從 acanthion 出來。','上顎竇要在照野中間。','額竇也要一起入片。']],
      ['oml','OML 37°，MML 垂直','OML and MML','position','side',['floor','ridge','upper'],
        '下巴要抬多高？','OML 和板面夾 37°。閉口時，MML 會接近垂直於板。','下巴先靠板，再從側面看 OML。夾角大於 37°，是下巴還沒抬夠，就繼續抬。',
        'MML 是頦部到外耳道的連線。Clark’s 寫 45°，本課用 37°。脖子抬不起來時不要勉強。',['gate','r101','trt','clark'],
        ['OML 和板面要夾 37°。','岩骨嵴太高，是下巴還沒抬夠。','抬下巴，抬到 MML 垂直於板。']],
      ['rotation','旋轉：比兩側寬度','Rotation','fault','front',['septum','rightRim','leftRim'],
        '兩側眼眶外緣到顱骨外緣一樣寬嗎？','標準是左右等距。右側較窄，是臉轉向病人右側。左側較窄，是臉轉向病人左側。','臉轉向右，就往左轉回。臉轉向左，就往右轉回。轉到兩側一樣寬。',
        '這張片右側略窄，臉稍微轉向病人右側。右側也略低，頭有輕微側傾。程度輕，仍可用來認位置。',['waters','gate','clark']],
      ['chin','下巴：岩骨嵴和竇底','Chin position','fault','side',['floor','ridge','floor'],
        '岩骨嵴在上顎竇的哪裡？','標準是岩骨嵴在上顎竇底緊下方。岩骨嵴疊進上顎竇，是下巴太低。岩骨嵴離竇底太遠，是下巴太高。','下巴太低就抬下巴。下巴太高就收下巴。調到 OML 和板面夾 37°。',
        '下巴太高時，臼齒也會疊到上顎竇。骨模的竇底位置是估計值。',['waters','r101','trt','erad']],
      ['open','張口：頭不動，下顎下降','Open mouth','fault','side',['mouth','upper','lower'],
        '為什麼要張開嘴？','閉口時，蝶竇被牙齒蓋住。張口後，蝶竇會落在張開的嘴裡。','先擺好閉口 Waters。頭不要動，只讓下顎慢慢降下來。曝光前再看一次 OML。',
        '張口後 MML 不再垂直於板，所以改看 OML。骨模沒有下排牙齒，牙緣位置是估計值。',['clark','trt','protocol'],
        ['閉口時，蝶竇被牙齒蓋住。','頭的位置先不要動。','慢慢張開嘴，蝶竇就露出來。'],
        {film:'other',keys:['sphenoid','upper','lower'],bone:true}],
      ['drift','張口時，頭跟著動','Head drift with the open mouth','fault','side',['floor','ridge','floor'],
        '張口後，岩骨嵴還在原位嗎？','標準和閉口一樣，岩骨嵴在上顎竇底緊下方。離竇底太遠，是頭跟著後仰。疊進上顎竇，是頭跟著前低。','頭後仰，就把頭放回原位。頭前低，就把頭抬回原位。嘴巴保持張開，再看一次 OML。',
        '判斷方法和第 6 章相同。張口時的方向是推得，已由放射師確認。',['trt','waters','clark']],
      ['antrum','上顎竇與岩骨嵴','Maxillary sinuses','anatomy','front',['right','left','ridge'],
        '兩側上顎竇都清楚嗎？','上顎竇在鼻腔兩側，眼眶下方。Waters 最適合看這裡。','左右各看一次，再往下找竇底和岩骨嵴。',
        '這張片只用來找位置，不判讀有沒有病灶。引線位置已由放射師確認。',['waters','protocol'],
        ['先看右上顎竇。','再看左上顎竇。','最後往下找岩骨嵴。']],
      ['sphenoid','張口片上的蝶竇','Sphenoid sinuses through the open mouth','anatomy','front',['mouth','upper','lower'],
        '蝶竇在張口片的哪裡？','先找上排牙齒，再找下排牙齒。蝶竇在兩排牙齒中間的透亮區。','蝶竇被牙齒蓋住，先看嘴有沒有張夠，再看頭有沒有動。',
        '左窗是張口片，右窗是閉口片。兩張片是不同病人。',['sinus_waters_open','clark','trt'],
        ['蝶竇在張開的嘴裡。','上面是上排牙齒。','下面是下排牙齒。'],
        {film:'other',keys:['sphenoid','upper','lower']}],
      ['upright','直立、水平射束與液面','Erect position and air-fluid level','anatomy','side',['right','left','outer'],
        '為什麼一定要直立？','直立時，液體沉在下面，空氣在上面。射束水平，才會順著液面穿過。','讓病人坐著或站著。確認管球水平，再曝光。骨緣模糊時，先想到移動。',
        '這張片沒有紀錄體位，不能用來證明有沒有液面。眼鏡、口罩和活動假牙要先取下。',['waters','clark','protocol'],
        ['直立時，液體會沉在下面。','射束斜了，液面會看不清楚。','管球轉回水平，再曝光。']],
      ['review','閉口與張口對照','Closed and open mouth','anatomy','front',['left','upper','mouth'],
        '張口多看到什麼？','上顎竇在兩張片都看得到。蝶竇只有在張口片才落在嘴裡。','先比上顎竇，再比上排牙齒，最後看嘴巴中間。',
        '閉口片的作者是 Ptrump16，張口片是 Nevit Dilmen。兩張片是不同病人。',['sinus_waters','sinus_waters_open'],
        ['兩張都看得到上顎竇。','上排牙齒是分界。','張口後，才看得到蝶竇。'],
        {film:'other',keys:['antrum','upper','sphenoid']}],
    ],
    sinus_caldwell:[
      ['marker','PA 方向與側標','PA direction and marker','position','front',['side','mid','rightRim'],
        '射束從哪一面進去？','病人面向板。射束從後腦進，從臉部出。側標 L 在畫面右邊，是病人的左側。','先找側標，再確認左右。側標不要蓋到骨頭。',
        '看片時，病人的右側在畫面左邊。',['sinus_caldwell','clark'],
        ['先找側標 L。','再找鼻中隔。','病人右側在畫面左邊。']],
      ['coverage','照野：額竇到篩竇','Coverage','position','front',['frontal','ethmoid','outer'],
        '額竇和篩竇都有入片嗎？','上面要有完整的額竇，往下要有前篩竇。兩側顱骨外緣也要入片。','由上往下看，再比兩側。有切邊就重新對中心，再調整照野。',
        '骨模沒有鼻竇的氣腔，圓圈只標出大概位置。',['caldwell','clark'],
        ['先看額竇。','再看前篩竇。','兩側顱骨外緣也要入片。']],
      ['center','中心：nasion','Centring at the nasion','position','side',['exit','frontal','ethmoid'],
        '射束要從哪裡出來？','射束水平，垂直於板，從 nasion 出來。nasion 是鼻根的凹處。','中心太高或太低，額竇和篩竇都會偏到一邊。把中心移回 nasion。',
        '中心偏移的樣子為推得。',['caldwell','gate','clark'],
        ['射束從 nasion 出來。','額竇在中心上方。','篩竇在中心旁邊。']],
      ['oml','OML 抬高 15°','OML raised 15 degrees','position','side',['roof','ridge','petrous'],
        '額頭要不要靠板？','鼻尖靠板，額頭離開板。OML 的前端比水平高 15°。','從側面看 OML。還是水平的，就抬下巴，抬到 15°。',
        'OML 是外眼角到外耳道的連線。這副骨模在 15° 時，岩骨嵴比下三分之一的上緣高約 1 公釐。這是骨模的差距，標準還是下三分之一。',['clark','gate','caldwell'],
        ['鼻尖靠板，額頭離開板。','OML 還是水平，岩骨嵴會太高。','抬下巴，讓前端抬高 15°。']],
      ['rotation','旋轉：比兩側寬度','Rotation','fault','front',['mid','rightRim','leftRim'],
        '兩側眼眶外緣到顱骨外緣一樣寬嗎？','標準是左右等距。右側較窄，是臉轉向病人右側。左側較窄，是臉轉向病人左側。','臉轉向右，就往左轉回。臉轉向左，就往右轉回。轉到兩側一樣寬。',
        '這張片右側略窄，臉稍微轉向病人右側。程度輕，仍可用來認位置。',['caldwell','gate']],
      ['chin','下巴：岩骨嵴的高低','Chin position','fault','side',['roof','ridge','petrous'],
        '岩骨嵴在眼眶的哪個高度？','把眼眶分成三等分。標準是岩骨嵴在下三分之一。岩骨嵴太高，是下巴太低。岩骨嵴太低，是下巴太高。','下巴太低就抬下巴。下巴太高就收下巴。調到 OML 抬高 15°。',
        'Clark’s 寫岩骨嵴剛好在眼眶下緣上方。本課用下三分之一。',['caldwell','gate','erad','clark']],
      ['beam','水平射束和尾側 15°','Level beam or caudal 15 degrees','fault','side',['ridge','roof','frontal'],
        '兩種做法差在哪裡？','兩種做法的岩骨嵴高度差不多。尾側 15° 是斜射，液面會看不清楚。','鼻竇要用水平射束。管球轉平，改成抬高下巴 15°。',
        'Dartmouth 用尾側 15° 斜射，請依院內規範。只看片子，分不出是哪一種做法。',['caldwell','clark','protocol'],
        ['兩種做法，岩骨嵴差不多高。','尾側斜射，液面會看不清楚。','管球轉平，改成抬高下巴。']],
      ['low','實例：岩骨嵴太低','Petrous ridges too low','fault','front',['roof','ridge','petrous'],
        '左窗的岩骨嵴在哪裡？','左窗的岩骨嵴落在眼眶下緣附近，低於下三分之一。右窗的岩骨嵴還在眼眶裡。','回現場先看 OML，再看管球。下巴太高就收下巴，射束偏尾側就轉回水平。',
        '單看這張片，分不出是下巴還是射束造成。來源沒有寫擺位方式。',['sinus_caldwell_low','caldwell','erad'],
        ['先找眼眶上緣。','左邊這張，岩骨嵴太低。','回現場查下巴和管球。'],
        {film:'extra',keys:['roof','ridge','low']}],
      ['frontal','額竇','Frontal sinuses','anatomy','front',['frontal','exit','mid'],
        '額竇邊緣清楚嗎？','額竇在兩側眼眶中間的上方。Caldwell 最適合看這裡。邊緣要清楚。','先找鼻根，再往上看額竇，左右各看一次。',
        '額竇的大小和形狀因人而異，左右不對稱很常見。',['caldwell','clark'],
        ['先看額竇邊緣。','往下找鼻根。','中間是鼻中隔。']],
      ['ethmoid','前篩竇與眼眶','Anterior ethmoid cells','anatomy','front',['ethmoid','roof','antrum'],
        '篩竇在哪裡？','前篩竇在兩側眼眶中間，靠近鼻腔上方。上顎竇有一部分被岩骨蓋住。','先看篩竇，再對照眼眶。上顎竇要改看 Waters。',
        '引線位置已由放射師確認。',['caldwell','clark'],
        ['篩竇在兩側眼眶中間。','眼眶在它的外側。','上顎竇要改看 Waters。']],
      ['detail','清晰度與金屬異物','Sharpness and artefacts','anatomy','front',['outer','wire','tooth'],
        '骨緣清楚嗎？有沒有金屬？','額竇和顱骨外緣要銳利。眼鏡、髮夾、口罩和活動假牙要先取下。','邊緣都模糊，先想到移動。固定頭部，暫停呼吸，再曝光。',
        '這張片有一條細金屬線橫過上顎，形狀像口罩的鼻條。這是放射師的判讀，來源沒有說明。公開 JPEG 不能判斷曝光指標。',['clark','sinus_caldwell'],
        ['先看顱骨外緣。','這條金屬線可以先取下。','植牙拿不掉，照實記錄。']],
      ['review','和 Waters 對照','Compare with the Waters','anatomy','front',['frontal','ridge','antrum'],
        '岩骨嵴的位置差在哪裡？','Caldwell 的岩骨嵴在眼眶裡，適合看額竇。Waters 的岩骨嵴在上顎竇底緊下方，適合看上顎竇。','三個地標各比一次。先看額竇，再看岩骨嵴，最後看上顎竇。',
        '兩張片是同一位作者的影像。來源沒有寫是同一位病人。',['sinus_caldwell','sinus_waters'],
        ['兩張都看得到額竇。','岩骨嵴的位置不一樣。','上顎竇看 Waters 最清楚。'],
        {film:'other',keys:['frontal','ridge','left']}],
    ],
    sinus_lateral:[
      ['marker','側位方向與靠板側','Lateral direction and marker','position','side',['side','face','skull'],
        '哪一側靠板？','側標標靠板的那一側。這張片的臉朝向畫面右邊。','曝光前先放好側標，不要蓋到骨頭。',
        '這張片的側標是 L，表示左側靠板。原片像從管球那一側看，臉朝右。骨模從板的那一側看，臉朝左。',['sinus_lateral','lateral'],
        ['先找側標。','臉朝畫面右邊。','另一頭是顱底。']],
      ['coverage','照野：四組鼻竇','Coverage','position','side',['frontal','antrum','sphenoid'],
        '四組鼻竇都有入片嗎？','前面要有額竇，下面要有上顎竇，後面要到蝶竇和蝶鞍。篩竇在中間。','繞著四組鼻竇看一圈。有切邊就重新對中心，再調整照野。',
        '鼻竇側位不用包含整個頭頂和枕部。骨模的圓圈只標出大概位置。',['lateral','protocol'],
        ['前面看額竇。','下面看上顎竇。','後面看到蝶竇和蝶鞍。']],
      ['center','中心：兩點的中點','Centring','position','side',['center','ethmoid','antrum'],
        '中心要對哪裡？','射束水平，垂直於板。中心在外眼角和外耳道的中點。','先摸到外眼角，再摸到外耳道，取中間那一點。',
        'Clark’s 寫外眼角後方 2.5 公分。原片上的中心點只作示意。',['lateral','gate','clark'],
        ['先找外眼角和外耳道。','中心在兩點的中間。','四組鼻竇才會都入片。']],
      ['planes','兩條基準線','Midsagittal plane and interpupillary line','position','front',['roof','wing','sella'],
        '頭有擺正嗎？','正中矢狀面要平行於板。瞳孔連線要垂直於板。','從正面看兩條線。先調正中矢狀面，再看瞳孔連線。',
        '這兩條線要在現場看。片上只能看左右構造有沒有重疊。',['gate','clark'],
        ['正中矢狀面平行於板。','瞳孔連線垂直於板。','擺正了，左右構造會重疊。']],
      ['rotation','旋轉：前後分開','Rotation','fault','side',['sella','wing','ramus'],
        '蝶骨大翼有前後分開嗎？','標準是蝶鞍呈側影，兩側蝶骨大翼和下顎枝前後重疊。前後分開就是旋轉。','到現場看病人的臉。臉朝向板，就轉離板。臉離開板，就轉向板。轉到正中矢狀面平行於板。',
        '單看片子，不能判斷往哪一邊轉。方向一定要看病人。',['lateral','gate','r101']],
      ['tilt','側傾：上下分開','Tilt','fault','side',['roof','atlas','atlas'],
        '兩側眼眶頂是一條線嗎？','標準是兩側眼眶頂重疊。上下分開就是側傾。C1 的孔關閉，是頭頂歪向板。C1 的孔打開，是頭頂歪離板。','歪向板就把頭頂扶離板。歪離板就扶向板。扶到瞳孔連線垂直於板。',
        '用 C1 判斷方向只有一個來源。骨模沒有 C1，要在原片上看。這張片的眼眶頂有兩條線，上下略分開，頭有輕微側傾。程度輕，仍可用來認位置。',['lateral','gate','r101']],
      ['tell','先分清楚旋轉和側傾','Rotation or tilt','fault','side',['roof','wing','roof'],
        '左右沒有重疊，是哪一種偏差？','前後分開是旋轉。上下分開是側傾。兩種可能同時出現。','先看蝶骨大翼和下顎枝，再看眼眶頂。旋轉就把臉轉正。側傾就把頭扶正。',
        '每次只調一個方向，調完再看另一個。',['lateral','gate','r101']],
      ['chin','下巴與 IOML','Chin and infraorbitomeatal line','fault','side',['antrum','palate','palate'],
        '下巴要抬多高？','IOML 是眶下緣到外耳道的連線。它要平行地面，也就是和板的上下緣平行。','從側面看 IOML。前端太高就收下巴。前端太低就抬下巴。',
        '這是現場的擺位標準。來源沒有寫下巴偏差在片上的樣子，所以不從片子判斷。',['gate']],
      ['front','額竇與篩竇','Frontal and ethmoid sinuses','anatomy','side',['frontal','ethmoid','outer'],
        '額竇的前後壁看得到嗎？','額竇在額骨下部，側位看得到前壁和後壁。篩竇在眼眶的位置，左右會重疊。','先找額骨外緣，再往後看額竇，然後往下看篩竇。',
        '左右兩側在側位會疊在一起，不能分側。',['lateral','clark'],
        ['先看額竇。','往下看篩竇。','再看額骨外緣。']],
      ['antrum','上顎竇','Maxillary sinuses','anatomy','side',['antrum','palate','ethmoid'],
        '上顎竇在哪裡？','上顎竇在眼眶下方，硬顎上方。左右兩側會重疊。','先找硬顎，再往上看上顎竇。要分左右，就看 Waters。',
        '這張片只用來找位置，不判讀有沒有病灶。',['lateral','clark'],
        ['先看上顎竇。','下面是硬顎。','上面接到篩竇。']],
      ['sphenoid','蝶竇與蝶鞍','Sphenoid sinus and sella','anatomy','side',['sphenoid','sella','wing'],
        '蝶竇在蝶鞍的哪一邊？','蝶竇在蝶鞍的前下方。蝶鞍要呈側影，鞍底是一條清楚的弧線。','先找蝶鞍的弧線，再往前下方找蝶竇。',
        '引線位置已由放射師確認。',['lateral','clark'],
        ['先看蝶竇。','後上方是蝶鞍。','前面是蝶骨大翼。']],
      ['upright','直立、水平射束與液面','Erect position and air-fluid level','anatomy','front',['antrum','sphenoid','outer'],
        '側位也要直立嗎？','直立時，液體沉在下面，空氣在上面。射束水平，才會順著液面穿過。','讓病人坐著或站著。確認管球水平，再曝光。骨緣模糊時，先想到移動。',
        '這張片沒有紀錄體位，不能用來證明有沒有液面。骨模從正面看，板在病人左側。',['lateral','clark','protocol'],
        ['直立時，液體會沉在下面。','射束斜了，液面會看不清楚。','管球轉回水平，再曝光。']],
    ],
  };
  const groups = [
    {id:'position',label:'擺位與照野'},
    {id:'fault',label:'Criteria｜偏差與修正'},
    {id:'anatomy',label:'鼻竇與細節'},
  ];

  function drawLandmark({t,choice,W,stroke,circle,drawLabel,mint,navy}) {
    const [x,y,,name] = t.roi[choice], [tx,ty] = t.roiLandmarks[choice];
    const weight = W/400, color = choice === 1 ? '#ffbf59' : mint;
    stroke('M'+x+' '+y+'L'+tx+' '+ty,color,2.5*weight);
    circle(x,y,5*weight,navy,2*weight,color);
    drawLabel(tx,ty,name,color,navy,20*weight);
    // The status chip names the step. Open mouth and beam choice are comparisons, not faults.
    if (t.corrections) return {kind:'inspect',label:['看標準','修正第一種偏差','修正第二種偏差'][choice]};
    if (t.to) return {kind:'inspect',label:[t.from,'調整中',t.to][choice]};
  }

  // The second film fills the left window with its own leader line, in its own scale.
  function drawSecond(exam,{film,keys}) {
    const id = film === 'extra' ? 'sinus_caldwell_low' : exam === 'sinus_waters' ? 'sinus_waters_open' : 'sinus_waters';
    return (ctx,choice,images) => {
      const [name,x,y,tx,ty,span] = marks[id][keys[choice]], {width,height} = films[id];
      ctx.save();
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0,0,600,600);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 30px system-ui, sans-serif';
      if (!images[film]) {
        ctx.fillStyle = '#ffbf59';
        ctx.fillText(films[id].label+' 未載入',300,300);
        return ctx.restore();
      }
      // Wide enough for the landmark and its neighbours, kept inside the film.
      const size = Math.min(width,height,span*2);
      const left = Math.max(0,Math.min(width-size,x-size/2)), top = Math.max(0,Math.min(height-size,y-size/2)), k = 600/size;
      ctx.drawImage(images[film],left,top,size,size,0,0,600,600);
      const at = [(x-left)*k,(y-top)*k], half = ctx.measureText(name).width/2+14;
      const to = [Math.max(half+6,Math.min(594-half,(tx-left)*k)),Math.max(80,Math.min(560,(ty-top)*k))];
      const color = choice === 1 ? '#ffbf59' : '#38d6b2';
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(...at);
      ctx.lineTo(...to);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...at,8,0,7);
      ctx.fillStyle = '#07141f';
      ctx.fill();
      ctx.stroke();
      for (const [text,cx,cy,w] of [[name,...to,half],[films[id].label,300,28,ctx.measureText(films[id].label).width/2+14]]) {
        ctx.fillStyle = 'rgba(7,20,31,.88)';
        ctx.fillRect(cx-w,cy-22,2*w,44);
        ctx.fillStyle = text === name ? color : '#dfeaf3';
        ctx.fillText(text,cx,cy);
      }
      ctx.restore();
    };
  }

  function topic(exam,[slug,name,en,group,view,keys,question,check,action,note,refs,lines,second]) {
    const id = exam+'_'+slug, corrections = faults[id], ends = single[id];
    const list = keys.map(key => marks[exam][key]);
    const spoken = lines || corrections.map(text => text.replace(' → ','，')+'。');
    const paired = second && !second.bone, secondId = second?.film === 'extra' ? 'sinus_caldwell_low' : exam === 'sinus_waters' ? 'sinus_waters_open' : 'sinus_waters';
    return {
      id,group,name,en,question,check,action,note,refs,view,layer:0,
      lines:spoken,label:corrections || ends ? '修正步驟' : '解剖地標',
      key:[...new Set(list.map(m => m[0]))].join(' → '),
      roi:list.map(([label,x,y,,,span]) => [x,y,span,label]),
      roiLandmarks:list.map(([,,,tx,ty]) => [tx,ty]),
      left:'左窗放大右側引線指向的地標。',
      ...(paired && {
        pairRoi:second.keys.map(key => { const [,x,y,,,span] = marks[secondId][key]; return [x,y,span]; }),
        drawDetail:drawSecond(exam,second),detailTitle:films[secondId].label,
      }),
      ...(corrections || ends ? {motionSec:1.6} : {mode:'inspect'}),
      ...(corrections && {corrections,from:corrections[1].split(' → ')[0],to:corrections[2].split(' → ')[0]}),
      ...(ends && {from:ends[0],to:ends[1]}),
      motionView:'頭骨模型 · '+(view === 'front' ? '從正面看' : '從側面看')+(corrections || ends ? '，示意，未校正' : ''),
    };
  }

  const setup = {
    sinus_waters:{pair:'sinus_waters_open',order:['current','other'],button:'閉口／張口',title:'Waters · 閉口與張口',
      note:'兩張片的作者不同，是不同病人。各片顯示倍率獨立。',position:'直立 PA，水平射束',
      overview:'先確認 OML 和中心，再用岩骨嵴和上顎竇底判斷下巴，最後比較閉口和張口。'},
    sinus_caldwell:{pair:'sinus_waters',extra:'sinus_caldwell_low',order:['current','extra','other'],button:'對照片',title:'Caldwell · 岩骨嵴太低與 Waters',
      note:'三張片是同一位作者的影像，來源沒有寫是同一位病人。各片顯示倍率獨立。',position:'直立 PA，水平射束',
      overview:'先確認 OML 和中心，再用眼眶寬度和岩骨嵴判斷偏差，最後看額竇和篩竇。'},
    sinus_lateral:{pair:'sinus_waters',order:['current','other'],button:'側位／Waters',title:'鼻竇側位與 Waters',
      note:'兩張片是同一位作者的影像，來源沒有寫是同一位病人。各片顯示倍率獨立。',position:'直立側位，水平射束',
      overview:'先確認中心和兩條基準線，再用左右構造的重疊判斷旋轉和側傾，最後看四組鼻竇。'},
  };
  const src = id => 'assets/'+id+'_film.jpg';
  for (const [id,s] of Object.entries(setup)) {
    const {title,en} = App.getItem(id), film = films[id], side = id === 'sinus_lateral';
    App.registerExam(id,{
      id,title,en,model:'skull',position:s.position,overview:s.overview,
      modelCaption:side ? '頭骨模型 · 側面' : '頭骨模型 · PA 正面',
      viewLabels:{front:'正面',back:'背面',side:'側面',angle:'斜前方',high:'上方'},
      filmTitle:title+' · 公開原片',filmSrc:src(id),filmWidth:film.width,filmHeight:film.height,
      filmAlt:title+' X 光影像',
      rawNote:'Ptrump16 · Wikimedia Commons · CC BY-SA 4.0 · 公開 JPEG',
      refFilm:'來源日期 '+film.date+'。射束角、中心與體位沒有紀錄。'+s.note,
      refModel:'BodyParts3D 頭骨 15 個網格，沒有鼻竇的氣腔和下排牙齒。與原片未配準，偏差角度只供示意。',
      reviewNote:'標準、修正方向、引線位置、側標讀法與教材內容已由放射師確認。',
      references,sourceLinks:[id,s.pair,...(s.extra ? [s.extra] : []),'license',...(id === 'sinus_waters' ? ['licenseOpen'] : []),'model'],allRefKeys:Object.keys(references),
      comparison:{
        src:src(s.pair),width:films[s.pair].width,height:films[s.pair].height,
        other:films[s.pair].label,current:film.label,order:s.order,
        ...(s.extra && {extra:{src:src(s.extra),width:films[s.extra].width,height:films[s.extra].height,label:films[s.extra].label},partialTitle:'Caldwell 與 Waters'}),
        button:s.button,title:s.title,note:s.note,
      },
      groups,topics:lessons[id].map(row => topic(id,row)),drawProjection:drawLandmark,
    });
  }
})(window.XrayApp);
