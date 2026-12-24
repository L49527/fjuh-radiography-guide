// Ian Bickle, Radiopaedia rID 56489. The film itself reads AP ERECT, L.
(function () {
  const topics = [
    {
      id:'lord_ap', group:'position', view:'frontOblique', demo:'beam',
      name:'AP 前凸位與肺尖', en:'AP lordotic view', keywords:['肺尖位','前弓位','AP axial','AP ERECT','apical'],
      question:'這張 AP ERECT 胸片要特別看哪裡？',
      check:'核對投照紀錄、AP ERECT 及 L。前凸位的重點是把鎖骨投影移到肺尖上方，減少骨性重疊。',
      action:'確認檢查目的為觀察肺尖，並評估病人是否能站立和安全後仰。後背朝向接收器，射束從前方入射。',
      note:'AP ERECT 只表示直立前後位。這張片的前凸位名稱來自病例紀錄，還要核對鎖骨與肺尖的相對位置。',
      from:'看投照', to:'找側標', label:'核對順序', key:'原片左上為 AP ERECT，右上為 L', left:'橘箭頭由胸前往背後的接收器',
      refs:['rp','side','film'],
    },
    {
      id:'lord_lean', group:'position', view:'side', demo:'lean', name:'站立後仰與支撐', en:'Standing lordotic position',
      keywords:['腳跟','30 cm','後靠','後仰法','前凸姿勢'],
      question:'水平射束下，身體後仰會怎樣改變投影？',
      check: '鎖骨要投影在肺尖上方。鎖骨仍蓋住肺尖，表示後仰不足。身體後仰可使鎖骨投影往頭側移動，減少與上肺野重疊。',
      action:'文章以雙足在板前約 30 cm、上背與肩頭靠板為例。先確認站穩及可耐受程度，避免強迫後仰。',
      note:'示意只呈現相對方向。後仰程度依活動度和科內規範決定，畫面沒有示範放射師扶持或量測角度。',
      from:'直立', to:'上身後仰', label:'後仰程度',
      key:'虛線示範鎖骨投影往頭側移動', left:'從側面看後仰與水平射束的相對方向',
    },
    {
      id:'lord_angle', group:'position', view:'side', demo:'cephalad', name:'替代法與頭側角', en:'Cephalad beam alternative',
      keywords:['45°','45 度','角度','頭傾','向頭側','AP 軸位','管球角度'],
      question:'如果無法後仰，還有哪個方向可以調整？',
      check: '靠板直立、射束水平時，鎖骨會蓋住肺尖。射束往頭側傾斜 15–20°，可把鎖骨投影移到肺尖上方。鎖骨仍蓋住肺尖，表示頭側角不足。',
      action: '無法後仰時靠板直立，改用頭側角 15–20°。若身體也有部分後仰，要一併考慮兩者的相對角度。',
      note: 'Radiopaedia 文章以身體與射束合計約 45° 為例，和教科書的 15–20° 是不同做法。不要將兩者相加。實作依醫囑、病況與科內規範。',
      from:'水平射束', to:'朝向頭側', label:'射束角度', key:'橘線提示投影變化，青線為肺尖區', left:'身體維持直立，只改變射束朝向',
      refs:['lordAngle','rp','film'],
    },
    {
      id:'lord_rotation', group:'position', view:'front', layer:100, demo:'rotation', name:'鎖骨對稱與旋轉', en:'Clavicular symmetry',
      keywords:['胸鎖關節','棘突','脊柱','肩膀'],
      question:'鎖骨內端相對胸椎中線是否對稱？',
      check: '兩側鎖骨內端到棘突要等距。右鎖骨離得較遠，表示身體轉向右。左鎖骨離得較遠，表示身體轉向左。鎖骨位置偏高本身是前凸位的預期表現。',
      action: '轉向右就往左轉回，轉向左就往右轉回，讓兩側肩膀離板一樣遠。避免後仰時身體只靠一側。',
      note:'先看左右對稱，再看鎖骨高度。兩者要分開評估，不能只因鎖骨升高就判為旋轉。',
      from: '右鎖骨較遠：轉向右', to: '左鎖骨較遠：轉向左', label:'身體旋轉',
      key:'對照兩側鎖骨內端與中線', left:'從正面比較金色鎖骨和胸椎的位置',
      motionSec: 1.6, corrections: ['兩側等距', '右鎖骨較遠：轉向右 → 往左轉回', '左鎖骨較遠：轉向左 → 往右轉回'],
      refs:['camosun','rp','film'],
    },
    {
      id:'lord_center', group:'coverage', view:'frontOblique', layer:100, demo:'center', name:'胸骨中段與中心線', en:'Midsternal centring',
      keywords:['胸骨角','劍突','柄體關節','CR','中心點','胸骨柄體交界'],
      question:'前凸位從前胸怎麼找中心？',
      check:'在胸骨柄體交界與劍突之間取中點，配合正中矢狀面。回到片上確認雙肺尖及上肺野都在主要觀察範圍。',
      action:'從體表核對胸骨中段及中心線。採後仰法或射束角度法時，都要重新確認接收器及照野。',
      note:'胸前地標與底片上重疊的結構未必能直接對應。十字為方向示意，無法由此片反推實際入射點。',
      from:'中心偏低', to:'胸骨中段', label:'中心高度', badLabel:'中心偏低示意', passLabel:'中段定位示意',
      key:'十字指向胸骨中段的示意位置', left:'從斜前方看胸前中線與射束方向',
    },
    {
      id:'lord_field', group:'coverage', view:'front', layer:100, demo:'upper', name:'上肺野與照野', en:'Apical coverage',
      keywords:['氣道','上界','肩鎖關節','雙側肺尖','鎖骨上方'],
      question:'肺尖與鎖骨都包含在照野裡嗎？',
      check:'先確認左右肺尖、鎖骨與上段氣道均完整，再看上肺野是否落在主要照野。至少要能評估上方約三分之二肺野。',
      action:'文章的定位參考為肩關節上約 5 cm 至第 12 肋下方，兩側到肩鎖關節。取景時優先確認肺尖。',
      note:'前凸位的目的在於評估肺尖，與一般胸部 PA 的整體評估重點不同。投照範圍依科內規範。',
      from:'上緣截切', to:'查看肺尖', label:'上方照野', badLabel:'肺尖截切示意', passLabel:'恢復肺尖範圍',
      key:'打開上緣，檢查鎖骨與雙肺尖', left:'從正面看綠框上緣與肺尖的關係',
    },
    {
      id:'lord_shoulder', group:'coverage', view:'frontOblique', layer:100, demo:'shoulders', name:'肩胛骨與上肺野', en:'Scapular clearance',
      keywords:['肩向前','手肘','肩帶','肩胛內緣'],
      question:'肩胛骨內緣有沒有疊在上肺野？',
      check:'從兩側肩帶向內追，查看肩胛骨內緣和上肺野的相對位置。再確認肩膀前移後未造成軀幹旋轉。',
      action:'病人能耐受時讓雙肘和雙肩向前帶，減少肩胛骨重疊。同時維持穩定支撐，不強推肩關節。',
      note:'虛線代表重疊可能發生的區域。前凸位沒有套用 PA 教材的輪廓交集判斷。',
      from:'肩帶靠後', to:'雙肩前移', label:'肩帶位置', badLabel:'重疊示意', passLabel:'肩帶前移示意',
      key:'上肺野外側虛線示範肩胛骨移動', left:'可轉向背後，查看橘色肩胛骨的位置',
    },
    {
      id:'lord_breath', group:'coverage', view:'front', layer:100, demo:'respiration', name:'吸氣與上胸穩定', en:'Inspiration and stability',
      keywords:['深吸氣','屏息','呼吸','肺展開'],
      question:'如何同時維持上胸位置與吸氣？',
      check:'觀察上肺野的展開及骨緣是否清楚。投影角度會改變肋骨外觀，不以一般 PA 的後肋數判定。',
      action:'先確認病人站穩，練習吸氣後屏息。攝影完成後提醒恢復呼吸，協助安全回到直立姿勢。',
      note:'虛線只示意呼吸時膈面的相對位移。後仰會影響胸廓投影，不以此圖估算肺容積。',
      from:'吸氣較淺', to:'吸氣展開', label:'吸氣幅度', badLabel:'吸氣較淺示意', passLabel:'吸氣展開示意',
      key:'比較膈面位置，同時核對肺尖', left:'青綠色肺部隨呼吸示意展開',
    },
    {
      id:'lord_apices', group:'review', name:'鎖骨與雙側肺尖', en:'Clavicles above the apices',
      roi:[[286,130,170,'右側鎖骨與肺尖'],[499,130,170,'左側鎖骨與肺尖'],[395,110,189,'兩側鎖骨內端']],
      question:'鎖骨內端是否投影在肺尖上方？',
      check:'左右分開確認肺尖能否看清，再看鎖骨內端是否位於肺尖上方且大致同高。不要只檢查其中一側。',
      action:'若關鍵區域仍被骨骼遮住，回查後仰程度、射束方向、病人旋轉和影像涵蓋。',
      note:'此處用原片局部觀察實際骨緣。影像本身沒有角度刻度，無法從鎖骨位置直接換算管球角度。',
      from:'右肺尖', to:'鎖骨內端', label:'左右比較', key:'依序查看雙側肺尖與鎖骨內端', left:'沿鎖骨下緣往肺尖追查重疊',
    },
    {
      id:'lord_ribs', group:'review', name:'第 1 至 4 肋', en:'Upper rib alignment', keywords:['第一肋','前後肋','水平肋骨','重疊'],
      roi:[[217,215,172,'右上位肋骨'],[583,217,173,'左上位肋骨'],[395,179,180,'上胸中線']],
      question:'上位肋骨的走向和一般正面片有何差異？',
      check:'比較第 1 至 4 肋在兩側的走向。前凸投影下，上位肋骨較近水平，前後段投影趨於重疊。',
      action:'配合鎖骨高度和肩部對稱性，回看後仰和射束方向。先確認肺尖可評估，再判斷是否符合檢查目的。',
      note:'這裡提供觀察區域，沒有自動辨識第幾肋。不要為了追求完全重疊而反覆調整病人。',
      from:'右上肋骨', to:'上胸中線', label:'觀察順序', key:'比較兩側上位肋骨和脊柱中線', left:'追蹤上位肋骨，觀察接近水平的投影',
    },
    {
      id:'lord_motion', group:'review', filter:'motion', name:'移動與鎖骨銳利度', en:'Motion at the clavicles',
      roi:[[231,112,153,'右鎖骨下緣'],[559,168,158,'左側肺尖']],
      question:'鎖骨骨緣清楚嗎？肺尖細節有沒有拖影？',
      check:'查看鎖骨下緣及肺尖附近的細線。多處有一致方向的模糊時，回查後仰期間是否有晃動。',
      action:'確認病人能夠穩定支撐並配合屏息。若無法維持後仰，與團隊討論合適的替代方式。',
      note:'模擬效果不代表此病例有移動。可用「對照原片」暫時移除局部模糊。',
      from:'移動模糊', to:'回到原片', label:'模擬穩定度', badLabel:'模擬移動拖影', passLabel:'已移除模擬拖影',
      key:'在鎖骨和肺尖比較邊緣銳利度', left:'比較加入模糊前後的骨緣和肺尖',
    },
    {
      id:'lord_detail', group:'review', name:'肺尖細節與重疊', en:'Apical lung detail',
      roi:[[273,213,160,'右上肺野'],[528,220,158,'左上肺野'],[633,265,163,'左側肩胛內緣區']],
      question:'肺尖細線與肩帶重疊的邊界能否分開？',
      check:'從兩側上肺野向外追蹤肺紋理，再看肩胛骨附近。指出哪一段仍有重疊、能否評估原本關注的位置。',
      action:'搭配原始影像、其他胸片與檢查目的判斷。回查顯示條件和曝光指標，不憑縮圖深淺調整曝光。',
      note:'前凸位提供額外的肺尖觀察角度，不能由單張教學片推論病灶存在與否。',
      from:'右上肺', to:'左肩帶', label:'查看細節', key:'比較雙側上肺野與外側肩帶區', left:'切換區域尋找肺紋理與骨緣',
    },
  ];
  const apices='M169 215 Q264 118 352 138 M450 139 Q523 92 645 202';
  function draw({t,u,f,h,marker,stroke,line,label,rotated,verdict,target,frame,excursion,ink,mint,amber,white,color}) {
    switch(t.id) {
      case 'lord_ap':
        marker(77,38,129,28);
        marker(667,19,31,37);
        break;
      case 'lord_lean':
      case 'lord_angle':
        stroke(apices,mint,3,[9,5]);
        ink.save();
        ink.translate(0,104*f);
        stroke('M102 102 Q223 111 335 99 M464 94 Q563 111 697 100',color,5,[13,7]);
        ink.restore();
        label(400,330,'鎖骨投影示意',color);
        break;
      case 'lord_rotation':
        rotated(395,23,435,333,456,101,34);
        return verdict(400,455,['兩側近似等距','右側較遠','左側較遠']);
      case 'lord_center':
        line(394,94,394,487,white);
        target(394,236,0,116);
        label(535,291,'胸骨中段示意');
        break;
      case 'lord_field': {
        const y=10+188*f;
        frame(14,y,786,h-9);
        if(y<108) stroke(apices,mint,3,[9,5]);
        label(403,350,y<108?'比較兩側肺尖':'注意上緣截切',y<108?mint:amber);
        break;
      }
      case 'lord_shoulder':
        for(const side of [-1,1]) {
          ink.save();
          ink.translate(400+side*87*u,0);
          ink.scale(side,1);
          stroke('M157 164 Q163 263 202 345 L295 200 Z',amber,3,[11,8],'#ffbe593d');
          ink.restore();
        }
        stroke(apices,mint,3);
        break;
      case 'lord_breath':
        stroke(apices,mint,2.5,[8,6]);
        excursion('M101 522 Q161 423 305 443 M552 450 Q677 420 713 504',58);
        break;
    }
  }
  window.XrayApp.registerProjection({
    id:'chest_ap_lordotic', reviewed:'第 02–04 章', model:'chest-lordotic', position:'成人站立', filmTitle:'胸片對照 · AP 前凸位',
    article:['Radiopaedia · Chest (AP lordotic view) · Mohd Ashyiraff Ilani Bin Ismail','https://radiopaedia.org/articles/chest-ap-lordotic-view-1?lang=us'],
    film:{key:'chestApLordoticFilmDataUrl', width:1200,height:926, author:'Ian Bickle',rid:56489,
      alt:'成人 AP 前凸位胸片，左上 AP ERECT、右上 L，雙側鎖骨位於上肺野上方',
      note:'Normal lordotic chest radiograph，影像 33606371。片上保留 AP ERECT 與 L。未由案例影像推估實際後仰角度。'},
    references:{lordAngle:['RadTechOnDuty · AP lordotic（教科書轉載）','http://www.radtechonduty.com/2011/12/ap-lordotic-projection-chest.html'], camosun:['Camosun College · 影像分析','https://camosunmrad.opened.ca/wp-content/uploads/sites/2414/2026/01/Camosun-Image-Analysis-Guide-v5-January-2025.pdf#page=58']},
    refModel:'後仰與朝頭側入射分開示範。模型只說明方向，沒有校正角度或模擬放射師扶持。文章以 SID 180 cm、35 × 43 cm 接收器為例，方向、濾線柵與曝光條件依體型及科內規範。',
    groups:['投照方法與肩部對稱','中心、照野與呼吸','肺尖與上胸局部觀察'], topics, draw,
  });
})();
