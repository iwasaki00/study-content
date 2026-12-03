window.LabShapes = (() => {
  const arrowNames = { 0: '上', 90: '右', 180: '下', 270: '左' };
  const ringNames = { 0: '右', '-90': '上', '-180': '左' };
  const paintNames = { outline: '白', striped: 'しま模様', solid: '全面の塗り' };
  let serial = 0;
  function label(s) {
    if (!s) return '未確定の図形';
    if(s.kind==='gen-rotation')return `${s.figure==='triangle'?'非対称三角形':s.figure==='notched-ring'?'切り欠きのある円':'目印付き多角形'}、基準から時計回り${s.direction}度`;
    if(s.kind==='gen-position')return `${s.size}×${s.size}の枠、左上から${s.position+1}番目に${s.marker==='square'?'四角':s.marker==='triangle'?'三角':'丸'}の印`;
    if(s.kind==='gen-reflection')return `${s.figure==='crooked-polygon'?'非対称多角形':s.figure==='notched-shape'?'切り欠き図形':'目印付きひし形'}、${s.state==='original'?'元の向き':s.state==='mirror-x'?'左右反転':s.state==='mirror-y'?'上下反転':'180度回転'}`;
    if(s.kind==='gen-overlay')return `${s.mark==='square'?'四角':s.mark==='triangle'?'三角':'丸'}の印、位置${s.cells.map(i=>i+1).join('・')||'なし'}（左上から行の順）`;
    if(s.kind==='gen-compound-a')return `${s.figure==='triangle'?'非対称三角形':s.figure==='notched-ring'?'切り欠き円':'目印付き多角形'}が${s.angle}度、独立した点${s.count}個`;
    if(s.kind==='gen-compound-b')return `${s.size}×${s.size}の左上から${s.position+1}番目、${s.mirror==='x'?'左右反転':s.mirror==='y'?'上下反転':'元の向き'}の非対称図形`;
    if(s.kind==='dual')return `Ａの旗は${s.direction}度、Ｂの旗は${s.secondDirection}度`;
    if(s.kind==='agents')return `丸は左から${s.position+1}番目、四角は左から${s.secondPosition+1}番目`;
    if (s.kind === 'arrow') return `${arrowNames[s.direction]}向きの矢印${s.count ? `、点${s.count}つ` : ''}`;
    if (s.kind === 'ring') return `${ringNames[s.direction]}に切り欠き、穴${s.count}つ`;
    if (s.kind === 'flag') return `基準から時計回り${s.direction}度${s.mirror ? '、鏡の形' : ''}の旗${s.landmark?'、角に目印':''}、${paintNames[s.paint]}${s.count ? `、小さな四角${s.count}つ` : ''}`;
    if (s.kind === 'moving-flag') return `${s.slots}つの枠の左から${s.position+1}番目、${s.mirror?'鏡の向き':'元の向き'}の小さな形、${s.direction}度、${paintNames[s.paint]}`;
    if (s.kind === 'track') return `${s.slots}マスの左から${s.position + 1}番目に印${s.count ? `、下の点${s.count}つ` : ''}`;
    if (s.kind === 'beads') return `${s.mark==='square'?'四角':s.mark==='triangle'?'三角':'丸'}の印${s.count}個`;
    return `${s.mark === 'square' ? '四角' : '丸'}の印、位置${s.cells.map(i => i + 1).join('・') || 'なし'}（左上から行の順）`;
  }
  function setResult(a, b, operation) {
    const all = [...new Set([...a.cells, ...b.cells])];
    return { ...a, cells: all.filter(i => operation === 'union' || (operation === 'intersection' ? a.cells.includes(i) && b.cells.includes(i) : a.cells.includes(i) !== b.cells.includes(i))).sort((x,y) => x-y) };
  }
  function rotateMarks(s,degrees=90) {
    let cells=[...s.cells];
    for(let turns=0;turns<((degrees/90)%4+4)%4;turns++)cells=cells.map(i=>(i%3)*3+2-Math.floor(i/3));
    return {...s,cells:cells.sort((a,b)=>a-b)};
  }
  function svg(s, extra = '', common = []) {
    if (!s) return '<span class="unknown" aria-label="ここに入る図形">?</span>';
    let content = '';
    if(s.kind==='gen-rotation'){
      const landmark=s.landmark==='bar'?'<path d="M48 14h18" stroke="#fffef9" stroke-width="5" stroke-linecap="round"/>':s.landmark==='corner'?'<path d="M24 24h13v13" fill="none" stroke="#fffef9" stroke-width="4"/>':'<circle cx="31" cy="28" r="5" fill="#fffef9"/>';
      const body=s.figure==='triangle'?'<path d="M18 76L31 18L84 69L55 63Z" fill="currentColor" stroke="currentColor" stroke-width="3"/>':s.figure==='notched-ring'?'<circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="15" stroke-dasharray="158 31" stroke-linecap="butt"/>':'<path d="M20 25L64 14L84 45L66 82L27 74L38 51Z" fill="currentColor"/>';
      content=`<g class="outer" transform="rotate(${s.direction} 50 50)">${body}${landmark}</g>`;
    }else if(s.kind==='gen-position'){
      const gap=76/s.size,center=i=>12+gap/2+i*gap,x=center(s.position%s.size),y=center(Math.floor(s.position/s.size));
      const grid=Array.from({length:s.size+1},(_,i)=>`<path d="M${12+i*gap} 12V88M12 ${12+i*gap}H88"/>`).join('');
      const marker=s.marker==='square'?`<rect x="${x-7}" y="${y-7}" width="14" height="14" rx="2"/>`:s.marker==='triangle'?`<path d="M${x} ${y-8}l8 15h-16Z"/>`:`<circle cx="${x}" cy="${y}" r="7"/>`;
      content=`<g class="grid" stroke="#8d9f91" stroke-width="1.4" fill="none">${grid}</g><g class="outer" fill="currentColor">${marker}</g>`;
    }else if(s.kind==='gen-reflection'){
      const body=s.figure==='crooked-polygon'?'<path d="M20 24L70 16L84 47L61 82L26 68L39 48Z"/>':s.figure==='notched-shape'?'<path d="M18 22H79V42H62V80H25V60H39V42H18Z"/>':'<path d="M50 13L83 48L57 84L20 62L31 28Z"/>';
      const landmark=s.landmark==='bar'?'<path d="M29 31h18" stroke="#fffef9" stroke-width="5" stroke-linecap="round"/>':s.landmark==='corner'?'<path d="M28 27h13v13" fill="none" stroke="#fffef9" stroke-width="4"/>':'<circle cx="31" cy="29" r="5" fill="#fffef9"/>';
      const transform=s.state==='mirror-x'?'translate(100 0) scale(-1 1)':s.state==='mirror-y'?'translate(0 100) scale(1 -1)':s.state==='rotate-180'?'rotate(180 50 50)':'';
      content=`<g class="outer" transform="${transform}" fill="currentColor">${body}${landmark}</g>`;
    }else if(s.kind==='gen-overlay'){
      const grid='<rect x="9" y="9" width="82" height="82" rx="3"/><path d="M36.3 9V91M63.7 9V91M9 36.3H91M9 63.7H91"/>';
      const marks=s.cells.map(i=>{const x=22.5+(i%3)*27.5,y=22.5+Math.floor(i/3)*27.5;return s.mark==='square'?`<rect x="${x-7}" y="${y-7}" width="14" height="14" rx="1"/>`:s.mark==='triangle'?`<path d="M${x} ${y-8}l8 15h-16Z"/>`:`<circle cx="${x}" cy="${y}" r="7"/>`;}).join('');
      content=`<g class="grid" stroke="#b2bfb1" stroke-width="1" fill="none">${grid}</g><g class="inner marks" fill="currentColor">${marks}</g>`;
    }else if(s.kind==='gen-compound-a'){
      const body=s.figure==='triangle'?'<path d="M22 67L34 18L82 62L56 58Z"/>':s.figure==='notched-ring'?'<circle cx="50" cy="43" r="24" fill="none" stroke="currentColor" stroke-width="12" stroke-dasharray="126 25"/>':'<path d="M23 22L67 16L80 43L64 70L29 64L39 45Z"/>';
      const landmark=s.landmark==='bar'?'<path d="M42 19h15" stroke="#fffef9" stroke-width="4"/>':s.landmark==='corner'?'<path d="M29 25h10v10" fill="none" stroke="#fffef9" stroke-width="3"/>':'<circle cx="32" cy="28" r="4" fill="#fffef9"/>';
      const dots=Array.from({length:s.count},(_,i)=>{const x=25+(i%4)*17,y=79+Math.floor(i/4)*11;return `<circle cx="${x}" cy="${y}" r="3.5"/>`;}).join('');
      content=`<g class="outer" transform="rotate(${s.angle} 50 43)" fill="currentColor">${body}${landmark}</g><g class="inner" fill="currentColor">${dots}</g>`;
    }else if(s.kind==='gen-compound-b'){
      const gap=76/s.size,center=i=>12+gap/2+i*gap,x=center(s.position%s.size),y=center(Math.floor(s.position/s.size)),grid=Array.from({length:s.size+1},(_,i)=>`<path d="M${12+i*gap} 12V88M12 ${12+i*gap}H88"/>`).join('');
      const transform=`translate(${x} ${y}) scale(${gap/52}) ${s.mirror==='x'?'scale(-1 1)':s.mirror==='y'?'scale(1 -1)':''} translate(-50 -50)`;
      const body=s.figure==='crooked-polygon'?'<path d="M25 25L68 18L79 48L59 77L29 66L40 48Z"/>':s.figure==='notched-shape'?'<path d="M22 22H77V40H61V78H28V60H40V40H22Z"/>':'<path d="M50 17L79 47L57 79L23 61L32 29Z"/>';
      content=`<g class="grid" stroke="#9aab9c" stroke-width="1.3" fill="none">${grid}</g><g class="outer" transform="${transform}" fill="currentColor">${body}<circle cx="32" cy="29" r="5" fill="#fffef9"/></g>`;
    }else if(s.kind==='dual'){
      content=[s.direction,s.secondDirection].map((direction,i)=>`<g class="part-${i?'b':'a'}"><svg x="${i*50}" y="20" width="50" height="65" viewBox="0 0 100 100">${svg({kind:'flag',direction,mirror:false,paint:'outline',count:0})}</svg><text x="${25+i*50}" y="17" text-anchor="middle" font-size="12">${i?'B':'A'}</text></g>`).join('');
    }else if(s.kind==='agents'){
      const x=i=>12+i*19;
      content=`<path d="M12 50H88" stroke="#a6b5a3"/><g class="part-a"><circle cx="${x(s.position)}" cy="38" r="7" fill="currentColor"/></g><g class="part-b"><rect x="${x(s.secondPosition)-6}" y="58" width="12" height="12" fill="currentColor"/></g>${Array.from({length:5},(_,i)=>`<path d="M${x(i)} 46v8" stroke="#a6b5a3"/>`).join('')}`;
    }else if (s.kind === 'arrow' || s.kind === 'ring') {
      const dots = Array.from({ length: s.count }, (_, i) => `<circle cx="${50 + (i - (s.count - 1) / 2) * 13}" cy="${s.kind === 'arrow' ? 82 : 50}" r="${s.kind === 'arrow' ? 4 : 3.7}"/>`).join('');
      const outer = s.kind === 'arrow'
        ? '<path d="M50 66V20M32 38L50 20L68 38" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
        : '<path d="M76 35 A30 30 0 1 0 76 65" fill="none" stroke="currentColor" stroke-width="13"/>';
      content = `<g class="outer"><g transform="rotate(${s.direction} 50 ${s.kind === 'arrow' ? 43 : 50})">${outer}</g></g><g class="inner" fill="currentColor">${dots}</g>`;
    } else if (s.kind === 'flag' || s.kind === 'moving-flag') {
      const glyph = 'M25 20H78L60 42H43V63H57V80H25Z';
      const paintId = `paint-${++serial}`;
      const paint = s.paint === 'solid' ? `<path d="${glyph}" fill="currentColor"/>` : s.paint === 'striped' ? `<defs><clipPath id="${paintId}"><path d="${glyph}"/></clipPath></defs><g clip-path="url(#${paintId})" stroke="currentColor" stroke-width="4">${Array.from({length:12},(_,i) => `<path d="M${i*10-70} 85L${i*10+15} 0"/>`).join('')}</g>` : '';
      content = `<g class="outer"><g transform="rotate(${s.direction} 50 50) translate(50 50) scale(${s.mirror ? -1 : 1} 1) translate(-50 -50)"><g class="paint">${paint}</g>${s.landmark?'<circle class="landmark" cx="25" cy="20" r="6" fill="#fffef9" stroke="currentColor" stroke-width="3"/>':''}<path class="outline" d="${glyph}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/></g></g><g class="inner" fill="currentColor">${Array.from({length:s.count},(_,i) => `<rect x="${47+(i-(s.count-1)/2)*13}" y="87" width="6" height="6"/>`).join('')}</g>`;
      if(s.kind==='moving-flag'){
        const frames=Array.from({length:3},(_,i)=>`<rect class="${i===s.position?'active-slot':''}" x="${3+i*32}" y="23" width="30" height="54" rx="2"/>`).join('');
        content=`<g class="grid" fill="none" stroke="#a6b5a3" stroke-width="1.4">${frames}</g><g transform="translate(${18+s.position*32} 50) scale(.48) translate(-50 -50)">${content}</g>`;
      }
    } else if (s.kind === 'track') {
      const x = i => 12 + i * 76 / (s.slots - 1);
      content = `<g class="grid"><path d="M12 45H88" stroke="#8d9f91" stroke-width="1.5"/>${Array.from({length:s.slots},(_,i) => `<circle cx="${x(i)}" cy="45" r="4" fill="#fffef9" stroke="#526e63" stroke-width="2"/>`).join('')}</g><g class="outer"><path d="M${x(s.position)} 33l9 12-9 12-9-12z" fill="currentColor"/></g><g class="inner" fill="currentColor">${Array.from({length:s.count},(_,i) => `<circle cx="${50+(i-(s.count-1)/2)*13}" cy="82" r="4"/>`).join('')}</g>`;
    } else if (s.kind === 'beads') {
      const point=i=>s.layout==='line'?{x:14+i*72/Math.max(1,s.count-1),y:50}:s.layout==='arc'?{x:50+30*Math.cos(Math.PI+(i+1)*Math.PI/(s.count+1)),y:58+25*Math.sin(Math.PI+(i+1)*Math.PI/(s.count+1))}:{x:23+i%4*18,y:32+Math.floor(i/4)*25};
      content = `<g class="inner" fill="currentColor">${Array.from({length:s.count},(_,i) => {const {x,y}=point(i);return s.mark==='square'?`<rect x="${x-5.3}" y="${y-5.3}" width="10.6" height="10.6" rx="1"/>`:s.mark==='triangle'?`<path d="M${x} ${y-6}l6 11h-12Z"/>`:`<circle cx="${x}" cy="${y}" r="5.2"/>`;}).join('')}</g>`;
    } else if (s.kind === 'marks') {
      content = `<g class="grid" stroke="#b2bfb1" stroke-width="1" fill="none"><rect x="9" y="9" width="82" height="82" rx="3"/><path d="M36.3 9V91M63.7 9V91M9 36.3H91M9 63.7H91"/></g><g class="inner marks" fill="currentColor">${s.cells.map(i => {
        const x = 22.5 + (i%3)*27.5, y = 22.5 + Math.floor(i/3)*27.5;
        const attr = `class="${common.includes(i) ? 'common-mark' : 'single-mark'}" data-cell="${i}"`;
        return s.mark === 'square' ? `<rect ${attr} x="${x-7}" y="${y-7}" width="14" height="14" rx="1"/>` : `<circle ${attr} cx="${x}" cy="${y}" r="7"/>`;
      }).join('')}</g>`;
    }
    if (s.kind === 'beads' && s.frame) {
      content = '<rect class="bead-frame" x="10" y="16" width="80" height="68" rx="5" fill="none" stroke="currentColor" stroke-width="2"/>' + content;
    }
    // Four rows of beads extend below y=100. Reserve their real bounds so captions never cover them.
    const viewHeight=s.kind==='beads'&&!['line','arc'].includes(s.layout)?Math.max(100,Math.ceil((32+Math.floor((s.count-1)/4)*25+12)/10)*10):100;
    return `<svg class="shape kind-${s.kind} ${extra}" viewBox="0 0 100 ${viewHeight}" role="img" aria-label="${label(s)}">${content}</svg>`;
  }
  function operationLabel(operation){
    const labels={union:{symbol:'∪',code:'OR',name:'和集合'},or:{symbol:'∪',code:'OR',name:'和集合'},intersection:{symbol:'∩',code:'AND',name:'共通部分'},and:{symbol:'∩',code:'AND',name:'共通部分'},xor:{symbol:'⊕',code:'XOR',name:'片方だけ'}};
    return labels[operation]||{symbol:'?',code:'未設定',name:'演算を確認'};
  }
  return { svg, label, setResult, rotateMarks, operationLabel };
})();
