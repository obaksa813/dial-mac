// Interactive fixtures only. No system shortcuts, real windows or persistent data.
(() => {
'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const apps = ['Mail','Photos','Music','Notes','Maps','Messages','Preview','Weather','Books',
    'Calculator','Reminders','Clock','Freeform','Contacts','Podcasts','TV','Stocks','FaceTime',
    'Home','Calendar','Chess','Dictionary','News','Shortcuts'];
const name = id => apps[id===24 ? 6 : id];
function icon(id) {
    if(id===24)id=6;
    return `<i aria-hidden="true" class="app-icon" style="background-position:${id%6*20}% ${Math.floor(id/6)*100/3}%"></i>`;
}
const title = id => ['Inbox','Mountain dusk','Now playing','Weekend trip','Sydney','Alex','Mountain dusk.jpg',
    'Sydney','Reading now','Standard','Today','World clock'][id] || (id===24?'Dial Settings.png':name(id));
const sample = id => {
    const bodies = {
        0:'<b>Inbox</b><hr>Alex Morgan<br><strong>Trip itinerary</strong><hr>Harper Lee<br><strong>New photographs</strong>',
        1:'<div class="photo-grid"><i></i><i></i><i></i><i></i></div>',
        2:'<div class="album"></div><b>Golden hour</b><div>‹　 Ⅱ　 ›</div>',
        3:'<b>Weekend trip</b><hr>✓　Pack the camera<br>✓　Book a cabin<br>○　Download maps',
        5:'<span>Ready for Saturday?</span><span>See you at six!</span>',
        6:'',7:'Sydney<b>23°</b>Mostly sunny',9:'<b>144</b><div>7　8　9　÷<br>4　5　6　×<br>1　2　3　−<br>0　.　=　+</div>',
        24:''
    };
    return `<div class="sample s${id}">${bodies[id]??icon(id)+'<b>'+name(id)+'</b>'}</div>`;
};
const frame = id => `<div class="window"><div class="w-title">${icon(id)}<div>${name(id)}<small>${title(id)}</small></div></div>${sample(id)}</div>`;
function mount(selector, type, html) {
    const link=$(selector);
    const area=document.createElement('div');
    area.className='play '+type;
    link.replaceWith(area);
    link.className='zoom original';
    link.querySelector('span').prepend('View screenshot ');
    area.innerHTML=html;
    area.append(link);
    return area;
}
const preview=mount('.wide .zoom','preview-demo',`<div class="scene"><div class="rotor"></div><div class="peek"></div></div>
    <div class="tools"><button class="prev" aria-label="Previous window">←</button><button class="commands">Actions ⋯</button>
    <button class="next" aria-label="Next window">→</button></div><output></output>`);
const pinArea=mount('.pinned','pins-demo',`<div class="rotor"></div><label><input type="checkbox"> Fill empty slots with running apps</label><output></output>`);
const finder=mount('.finder','search-demo',`<div class="mac-bar"><svg><use href="#mark"/></svg>Dial <span>9:41</span></div>
    <div class="popover">
    <div class="search-row"><svg class="i"><use href="#search"/></svg><input type="search" autocomplete="off" aria-label="Search sample apps" placeholder="Search apps"></div>
    <div class="modes"><button>Recent</button><button>Running</button><button>Pinned</button></div>
    <div class="results"></div>
    <div class="launch" hidden></div>
    <output></output></div>`);
const [actions,displays,restore]=$$('.extra article');
actions.insertAdjacentHTML('afterbegin','<div class="toy action-toy"><button class="target"></button><button class="options" aria-label="Open sample app actions">•••</button><output></output></div>');
displays.insertAdjacentHTML('afterbegin',`<div class="toy displays"><button aria-label="Left display"></button><button aria-label="Right display"></button></div>`);
restore.insertAdjacentHTML('afterbegin',`<div class="toy restore"><button class="photo" aria-label="Minimise photo"></button><button class="dock">${icon(6)}<span>Minimise</span></button></div>`);
const studio=mount('.settings','studio-demo',`<div class="turntable"><div class="rotor"></div></div>
    <div class="tools"><button class="back" aria-label="Previous layout page">←</button><output></output><button class="forward" aria-label="Next layout page">→</button>
    <button class="reset">Reset</button></div>`);
$('.original',studio).classList.add('settings');
const defaults={inner:6,outer:true,count:8,origin:0,reverse:false,threshold:18,arrows:true,numbers:false,
    scale:94,brightness:94,colour:'#8cceff',dots:true,group:false,previews:true,delay:100,confirm:true};
const prefs={...defaults};
const status=(area,message)=>$('output',area).textContent=message;
$('.peek',preview).setAttribute('aria-live','polite');

// Keep the centre and both radii proportional as each demo changes size.
function ring(root,inner,outer=[],config={}) {
    const position=([items,radius,size],layer)=>items.map((id,index)=>{
        const theta=(config.origin||0)*Math.PI/2+(config.reverse?-1:1)*index*2*Math.PI/items.length;
        const x=50+radius*Math.sin(theta), y=50-radius*Math.cos(theta);
        const key=layer?inner.length+index:index;
        const label=id==null?'Pin to slot '+(index+1):name(id)+(id===6||id===24?' — '+title(id):'');
        return `<button data-id="${id??''}" data-key="${key}" ${layer?'data-slot="'+index+'"':''} aria-label="${label}"
            style="left:${x}%;top:${y}%;width:${Math.min(size,2*radius*Math.sin(Math.PI/Math.max(2,items.length))*.96)}%">
            ${id==null?'+':icon(id)}${config.numbers&&key<10?'<sup>'+((key+1)%10)+'</sup>':''}</button>`;
    }).join('');
    root.classList.toggle('double',!!outer.length);
    root.classList.toggle('dots',!!config.dots);
    const rings=outer.length?[[inner,25,12],[outer,42,12]]:[[inner,36,18]];
    root.innerHTML='<div class="core"></div>'+rings.map(position).join('');
}
function mark(root,btn,hint='Recent'){
    if(!btn)return;
    const id=+btn.dataset.id;
    const prev=$('[aria-pressed=true]',root);
    if(prev)prev.setAttribute('aria-pressed','false');
    btn.setAttribute('aria-pressed','true');
    $('.core',root).innerHTML=icon(id)+'<strong>'+name(id)+'</strong><span>'+hint+'</span>';
}
function step(root,key,delta,focus=false){
    const buttons=$$('button',root);
    const btn=buttons[(key+delta+buttons.length)%buttons.length];
    btn.click();
    if(focus)btn.focus({preventScroll:true});
}
function wireWheel(root,fn,config={}){
    root.addEventListener('click',e=>{
        const btn=e.target.closest('button');
        if(btn)fn(btn);
    });
    root.addEventListener('pointermove',e=>{
        if(e.pointerType==='touch'||(config.iconsOnly&&!e.target.closest('button[data-key]')))return;
        const rect=root.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
        if(Math.hypot(x-rect.width/2,y-rect.height/2)<rect.width*(config.threshold??18)/100)return;
        const closest=$$('button',root).reduce((best,btn)=>{
            const d=Math.hypot(btn.offsetLeft-x,btn.offsetTop-y);
            return d<best.d?{d,btn}:best;
        },{d:Infinity}).btn;
        if(closest?.getAttribute('aria-pressed')==='true'||!closest)return;
        fn(closest);
    });
    root.addEventListener('keydown',e=>{
        if(e.metaKey||e.ctrlKey||e.altKey)return;
        if(!e.target.hasAttribute('data-key'))return;
        if(config.arrows!==false && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
            e.preventDefault();
            step(root,+e.target.dataset.key,['ArrowDown','ArrowRight'].includes(e.key)?1:-1,true);
        }
        if(config.numbers&&/^[0-9]$/.test(e.key))$$('button',root)[(+e.key||10)-1]?.click();
    });
}

const previewRing=$('.rotor',preview);
let selected=6,timer;
const closed=new Set(),hidden=new Set(),minimised=new Set();
const active=new Set([6,0,1,2,3,5,7,8,10,11]);
const recents=[6,0,1,2,3,5,7,8,10,11];

function showWindow(btn,immediate=false){
    clearTimeout(timer);
    selected=+btn.dataset.id;
    mark(previewRing,btn,minimised.has(selected)?'Minimised':hidden.has(selected)?'Hidden':'Recent');
    const panel=$('.peek',preview);
    const paint=()=>{
        panel.innerHTML=prefs.previews?frame(selected):`<strong>${name(selected)}</strong><br>${title(selected)}`;
        panel.classList.toggle('dimmed',minimised.has(selected)||hidden.has(selected));
    };
    if(immediate || !prefs.delay)paint();
    else timer=setTimeout(paint,prefs.delay);
}
function rebuildPreview(){
    const ids=[0,1,2,3,24,5,6,7].filter(id=>!closed.has(id)&&(!prefs.group||id!==24));
    if(!ids.length){
        clearTimeout(timer);
        previewRing.innerHTML='<button class="reopen">Reopen windows</button>';
        $('.peek',preview).textContent='All windows closed';
        $('.tools',preview).hidden=true;
        return;
    }
    $('.tools',preview).hidden=false;
    ring(previewRing,ids,[],{dots:true});
    showWindow($('[data-id="'+selected+'"]',previewRing)||$('button',previewRing),true);
}
wireWheel(previewRing,btn=>{
    if(btn.classList.contains('reopen')){closed.clear();rebuildPreview();return}
    showWindow(btn);
},{iconsOnly:true});
for(const [key,delta] of [['prev',-1],['next',1]]){
    $('.'+key,preview).onclick=()=>step(previewRing,+$('[aria-pressed=true]',previewRing).dataset.key,delta);
}
rebuildPreview();


// Pins are shared with the menu-bar search and context menu.
const pinRing=$('.rotor',pinArea);
const pins=[0,null,7,null,null,null,1,null];
const inner=[3,2,4,5,8,9];
let mode=0,highlight=0,results=[];
function drawPins(){
    const fill=$('input',pinArea).checked;
    const rest=[...active].filter(id=>!pins.includes(id)&&!inner.includes(id));
    ring(pinRing,inner,pins.map(id=>id??(fill?rest.shift():null)),{dots:true});
    for(const btn of $$('button',pinRing)){
        const slot=btn.dataset.slot;
        const id=+btn.dataset.id;
        const pinned=slot!=null&&pins[slot]!=null;
        btn.classList.toggle('fixed',pinned);
        btn.setAttribute('aria-label',pinned?'Unpin '+name(id):btn.dataset.id===''?'Add next app to slot '+(+slot+1):'Pin '+name(id));
    }
    for(const button of $$('button',pinRing))button.classList.toggle('inactive',!active.has(+button.dataset.id));
    $('.core',pinRing).innerHTML=`<svg class="i"><use href="#pin"/></svg><strong>${pins.filter(id=>id!=null).length} of 8</strong><span>Pinned</span>`;
}
function pin(id,slot=null){
    if(id===24)id=6;
    const from=pins.indexOf(id);
    let msg;
    if(slot==null&&from!==-1){pins[from]=null;msg='Unpinned '+name(id)}
    else {
        const index=slot??pins.indexOf(null);
        if(index===-1)return 'All slots full. Unpin an app first.';
        if(from!==-1)pins[from]=pins[index];
        else if(pins[index]!=null)return 'That slot is taken. Try an empty one.';
        pins[index]=id;
        msg=name(id)+' pinned in slot '+(index+1);
    }
    drawPins();
    renderList();
    status(pinArea,msg);
    return msg;
}
$('input',pinArea).onchange=drawPins;
let drag, ignoreClick=false;
pinRing.onpointerdown=e=>{
    ignoreClick=false;
    const btn=e.target.closest('button');
    if(!btn||btn.dataset.id===''||e.button!==0)return;
    drag={id:+btn.dataset.id,x:e.clientX,y:e.clientY};
    btn.setPointerCapture(e.pointerId);
};
pinRing.onpointermove=e=>{
    if(!drag)return;
    const {id,x,y}=drag;
    if(!drag.ghost&&Math.hypot(e.clientX-x,e.clientY-y)<5)return;
    if(!drag.ghost){
        drag.ghost=document.createElement('div');
        drag.ghost.className='ghost';
        drag.ghost.innerHTML=icon(id);
        document.body.append(drag.ghost);
    }
    drag.ghost.style.left=e.clientX+'px';
    drag.ghost.style.top=e.clientY+'px';
    const rect=pinRing.getBoundingClientRect();
    const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
    const r=Math.hypot(dx,dy)/rect.width;
    drag.slot=r>.33&&r<.58?(Math.round(Math.atan2(dx,-dy)*4/Math.PI)+8)%8:null;
    for(const b of $$('[data-slot]',pinRing))b.classList.toggle('destination',+b.dataset.slot===drag.slot);
};
function endDrag(){
    drag?.ghost?.remove();
    $('.destination',pinRing)?.classList.remove('destination');
    drag=null;
}
pinRing.onpointercancel=endDrag;
pinRing.onlostpointercapture=endDrag;
pinRing.onpointerup=e=>{
    if(!drag?.ghost){endDrag();return}
    const {id,slot}=drag;
    endDrag();
    if(slot!=null)status(pinArea,pin(id,slot));
    else status(pinArea,'Drop on the outer ring to pin.');
    ignoreClick=true;
};
pinRing.onclick=e=>{
    if(ignoreClick&&e.detail){ignoreClick=false;return}
    const btn=e.target.closest('button');
    if(!btn)return;
    const key=btn.dataset.key;
    if(btn.dataset.id===''){
        const next=inner.find(id=>!pins.includes(id))??apps.findIndex((_,i)=>!pins.includes(i));
        status(pinArea,pin(next,+btn.dataset.slot));
    }else status(pinArea,pin(+btn.dataset.id));
    if(!e.detail)$('[data-key="'+key+'"]',pinRing)?.focus({preventScroll:true});
};
drawPins();
const search=$('input',finder), list=$('.results',finder), launch=$('.launch',finder);
const modes=$$('.modes button',finder);
function renderList(){
    const query=search.value.trim().toLowerCase();
    results=(query?apps.map((_,id)=>id):[recents,[...active],pins.filter(i=>i!=null)][mode])
        .filter(id=>name(id).toLowerCase().includes(query));
    highlight=Math.max(0,Math.min(highlight,results.length-1));
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode&&!query));
    list.innerHTML=results.map((id,i)=>`<div class="result" id="app-${id}" data-id="${id}" data-current="${i===highlight}">
        <button class="launch-app">${icon(id)}${name(id)}${active.has(id)?'<i aria-label="Running"></i>':''}</button>
        <button class="star" aria-label="${pins.includes(id)?'Unpin':'Pin'} ${name(id)}" aria-pressed="${pins.includes(id)}"><svg class="i"><use href="#pin"/></svg></button>
        </div>`).join('')||`<p>${query?'No matching apps':'Pin an app to see it here.'}</p>`;
    if(!launch.hidden)launch.hidden=true;
    list.hidden=false;
    status(finder,query?results.length+' results':mode===2?'Select a pin to remove it':'Select an app to open it');
}
function openApp(id){
    if(id===24)id=6;
    active.add(id);
    if(recents.includes(id))recents.splice(recents.indexOf(id),1);
    recents.unshift(id);
    closed.delete(id);hidden.delete(id);minimised.delete(id);
    if(id===6){closed.delete(24);hidden.delete(24);minimised.delete(24)}
    rebuildPreview();drawPins();renderList();updateNotes();
}
function launchApp(id){
    if(id==null)return;
    openApp(id);
    list.hidden=true;
    launch.hidden=false;
    launch.innerHTML=frame(id)+'<button>Back to apps</button>';
    $('button',launch).onclick=()=>{renderList();search.focus({preventScroll:true})};
    status(finder,name(id)+' opened in the demo');
    $('button',launch).focus({preventScroll:true});
}
modes.forEach((button,i)=>button.onclick=()=>{
    mode=i;highlight=0;search.value='';renderList();list.scrollTop=0;
});
search.oninput=()=>{highlight=0;renderList();list.scrollTop=0};
finder.onkeydown=e=>{
    if(e.key==='Escape'){search.value='';highlight=0;renderList();search.focus({preventScroll:true});return}
    if(e.target!==search||!results.length)return;
    if(e.key==='Enter'){e.preventDefault();launchApp(results[highlight]);return}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
        e.preventDefault();
        highlight=(highlight+(e.key==='ArrowUp'?-1:1)+results.length)%results.length;
        $$('.result',list).forEach((row,i)=>row.dataset.current=i===highlight);
        const row=list.children[highlight];
        if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;
        else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight;
        status(finder,name(results[highlight])+' · Return to open');
    }
};
list.onclick=e=>{
    const row=e.target.closest('.result');
    if(!row)return;
    const id=+row.dataset.id;
    if(e.target.closest('.star')){
        status(finder,pin(id));
        if(!e.detail)($('#app-'+id+' .star',list)||search).focus({preventScroll:true});
    }else launchApp(id);
};
renderList();

// All commands below act only on this in-memory example.
const menuBox=document.createElement('dialog');
menuBox.className='command-menu';
document.body.append(menuBox);
function updateNotes(){
    const label=closed.has(3)?'Reopen Notes':hidden.has(3)?'Show Notes':minimised.has(3)?'Restore Notes':'Notes';
    $('.target',actions).innerHTML=icon(3)+label;
    $('.target',actions).classList.toggle('faded',label!=='Notes');
}
function commands(id,area,trigger){
    const app=id===24?6:id;
    const appIDs=app===6?[6,24]:[app];
    const choices=['Open',pins.includes(app)?'Unpin':'Pin to Outer Ring'];
    if(active.has(app)){
        choices.push(hidden.has(id)?'Show App':'Hide App');
        if(!closed.has(id))choices.push(minimised.has(id)?'Restore Window':'Minimise Window','Zoom Window','Toggle Full Screen');
    }
    choices.push('Show in Finder','Show App Path','Dial Settings…');
    if(!closed.has(id)&&active.has(app))choices.push('Close Window');
    if(active.has(app))choices.push('Quit App','Force Quit');
    menuBox.innerHTML=`<div>${icon(id)}${name(id)} · Demo<button aria-label="Dismiss">×</button></div>`+
        choices.map(c=>`<button>${c}</button>`).join('');
    menuBox.setAttribute('aria-label',name(id)+' actions');
    menuBox.showModal();
    const b=trigger.getBoundingClientRect();
    menuBox.style.left=Math.max(10,Math.min(innerWidth-menuBox.offsetWidth-10,b.right+6))+'px';
    menuBox.style.top=Math.max(10,Math.min(innerHeight-menuBox.offsetHeight-10,b.top-24))+'px';
    menuBox.onclick=e=>{
        if(e.target===menuBox){menuBox.close();return}
        if(!e.target.matches('button'))return;
        const command=e.target.textContent;
        if(command==='Force Quit'&&prefs.confirm){
            e.target.textContent='Confirm Force Quit';
            return;
        }
        menuBox.close();
        if(command==='×')return;
        let message=name(id)+' · '+command;
        selected=id;
        switch(command){
            case 'Open':openApp(id);showLarge(id);break;
            case 'Pin to Outer Ring':case 'Unpin':message=pin(app);break;
            case 'Hide App':appIDs.forEach(i=>hidden.add(i));break;
            case 'Show App':appIDs.forEach(i=>hidden.delete(i));break;
            case 'Minimise Window':minimised.add(id);break;
            case 'Restore Window':minimised.delete(id);break;
            case 'Close Window':closed.add(id);break;
            case 'Force Quit':case 'Confirm Force Quit':case 'Quit App':
                appIDs.forEach(i=>closed.add(i));active.delete(app);
                message=name(id)+' quit in the demo';break;
            case 'Zoom Window':case 'Toggle Full Screen':
                showLarge(id);
                break;
            case 'Show in Finder':message='Applications  ›  '+name(app)+'.app';break;
            case 'Show App Path':message='/System/Applications/'+name(app)+'.app';break;
            case 'Dial Settings…':location.hash='customise';break;
        }
        rebuildPreview();renderList();drawPins();updateNotes();

        status(area,message);
        if(area===preview){
            const undo=document.createElement('button');
            undo.textContent='Reset';
            undo.onclick=resetPreview;
            $('output',area).append(' ',undo);
        }
    };
}
function resetPreview(){
    closed.clear();minimised.clear();hidden.clear();
    recents.forEach(id=>active.add(id));
    selected=6;status(preview,'');status(actions,'');
    rebuildPreview();renderList();drawPins();updateNotes();
}
function showLarge(id){
    const full=document.createElement('dialog');
    full.className='large-window';
    full.innerHTML=frame(id)+'<button>Done</button>';
    document.body.append(full);
    full.onclose=()=>full.remove();
    full.onclick=()=>full.close();
    full.showModal();
}
$('.commands',preview).onclick=e=>commands(selected,preview,e.currentTarget);
$('.options',actions).onclick=e=>commands(3,actions,e.currentTarget);
$('.target',actions).onclick=e=>{
    if(hidden.has(3)||minimised.has(3)||closed.has(3)){
        openApp(3);status(actions,'Notes restored');
    }else commands(3,actions,e.currentTarget);
};
for(const [root,area] of [[previewRing,preview],[pinRing,pinArea],[list,finder],[actions,actions]]){
    root.oncontextmenu=e=>{
        const node=e.target.closest('[data-id],.target');
        if(!node||node.dataset.id==='')return;
        e.preventDefault();
        commands(+(node.dataset.id??3),area,node);
    };
}
updateNotes();
const screens=$$('button',displays);
screens.forEach(btn=>btn.onclick=e=>{
    screens.forEach(screen=>screen.replaceChildren());
    const r=btn.getBoundingClientRect();
    const limit=(v,dim)=>Math.min(dim-33,Math.max(33,v));
    btn.innerHTML='<span></span>';
    const wheel=$('span',btn);
    wheel.style.left=limit(e.detail?e.clientX-r.left:r.width/2,r.width)+'px';
    wheel.style.top=limit(e.detail?e.clientY-r.top:r.height/2,r.height)+'px';
});
screens[0].click();
const togglePhoto=()=>{
    const down=$('.restore',restore).classList.toggle('down');
    $('.dock span',restore).textContent=down?'Restore':'Minimise';
    $('.photo',restore).disabled=down;
};
$('.photo',restore).onclick=$('.dock',restore).onclick=togglePhoto;


// Give each settings pane live controls alongside the original Mac screenshot.
const optionsByGroup={
    rings:[['inner','Inner ring',1,12],['outer','Show outer ring'],['count','Outer ring',1,12],
        ['origin','First app',['Top','Right','Bottom','Left']],['reverse','Anticlockwise']],
    controls:[['threshold','Pointer threshold',5,36,'%'],['arrows','Arrow keys'],['numbers','Number shortcuts']],
    style:[['scale','Diameter',65,100,'%'],['brightness','Icon brightness',30,100,'%'],['colour','Selection accent','color'],['dots','Running indicators']],
    windows:[['group','Group windows by app'],['previews','Show window previews'],['delay','Preview delay',0,600,' ms'],['confirm','Confirm Force Quit']]
};
const turn=$('.rotor',studio);
let page=0;
function drawSettings(){
    const total=prefs.inner+(prefs.outer?prefs.count:0);
    const ids=apps.map((_,id)=>id);
    if(!prefs.group)ids.splice(4,0,24);
    const pages=Math.ceil(ids.length/total);
    page%=pages;
    const visible=ids.slice(page*total,(page+1)*total);
    ring(turn,visible.slice(0,prefs.inner),visible.slice(prefs.inner),prefs);
    mark(turn,$('button',turn));
    turn.style.setProperty('--accent',prefs.colour);
    turn.style.setProperty('--light',prefs.brightness/100);
    turn.style.width=prefs.scale+'%';
    status(studio,'Page '+(page+1)+' of '+pages);
    $('.back',studio).disabled=$('.forward',studio).disabled=pages===1;
    $('[name=count]').disabled=!prefs.outer;
    $('[name=delay]').disabled=!prefs.previews;
}
for(const [id,fields] of Object.entries(optionsByGroup)){
    const desc=document.getElementById(id);
    const controls=document.createElement('div');
    controls.className='adjust';
    controls.hidden=desc.hidden;
    controls.innerHTML=fields.map(([key,label,type,max,unit])=>{
        let input='<input type="checkbox" name="'+key+'">';
        if(Array.isArray(type))input=`<select name="${key}">${type.map((value,i)=>'<option value="'+i+'">'+value+'</option>').join('')}</select>`;
        else if(type==='color')input='<input type="color" name="'+key+'">';
        else if(max)input=`<input type="range" name="${key}" min="${type}" max="${max}" step="${key==='delay'?50:1}"><output data-unit="${unit||''}"></output>`;
        return '<label>'+label+input+'</label>';
    }).join('');
    desc.after(controls);
    controls.oninput=e=>{
        const input=e.target;
        prefs[input.name]=input.type==='checkbox'?input.checked:input.type==='color'?input.value:+input.value;
        if(input.type==='range')input.nextElementSibling.value=input.value+input.nextElementSibling.dataset.unit;
        page=0;drawSettings();
        if(id==='windows')rebuildPreview();
    };
}
function resetSettings(){
    Object.assign(prefs,defaults);
    for(const input of $$('.adjust [name]')){
        if(input.type==='checkbox')input.checked=prefs[input.name];
        else input.value=prefs[input.name];
        if(input.type==='range')input.nextElementSibling.value=input.value+input.nextElementSibling.dataset.unit;
    }
    page=0;drawSettings();rebuildPreview();
}
$('.reset',studio).onclick=resetSettings;
$('.forward',studio).onclick=()=>{page++;drawSettings()};
$('.back',studio).onclick=()=>{
    page+=Math.ceil((apps.length+(prefs.group?0:1))/(prefs.inner+(prefs.outer?prefs.count:0)))-1;
    drawSettings();
};
wireWheel(turn,btn=>mark(turn,btn),prefs);
resetSettings();

// Let visitors trigger the Mac key combinations without capturing browser or OS shortcuts.
const shortcuts=$('#shortcuts');
$('.sub',shortcuts).insertAdjacentHTML('afterend',`<div class="practice"><div class="rotor"></div>
    <div><output></output><button class="release">Release ⌘</button></div></div>`);
const practice=$('.practice',shortcuts),trainer=$('.rotor',practice);
ring(trainer,[0,1,2,3,4,5,6,7,8,9],[],{numbers:true});
let chosen=0,last=0;
function pick(index,msg){
    chosen=(index+10)%10;
    mark(trainer,$$('button',trainer)[chosen]);
    status(practice,msg||name(chosen)+' selected');
}
wireWheel(trainer,btn=>pick(+btn.dataset.key),{numbers:true});
pick(0,'Try a shortcut');
$('.release',practice).onclick=()=>{last=chosen;pick(chosen,'Switched to '+name(chosen))};
function shortcut(i,key){
    switch(i){
        case 0:pick(chosen+1);break;
        case 1:pick(chosen-1);break;
        case 2:pick(key==null?(chosen+1)%10:(+key||10)-1);break;
        case 3:pick(chosen+(key==='←'?-1:1));break;
        case 4:location.hash='customise';$('.switches>button').focus({preventScroll:true});break;
        case 5:pick(last,'Cancelled · '+name(last));break;
    }
}
$$('.keys div',shortcuts).forEach((row,i)=>{
    const label=$('dt',row).textContent;
    const button=document.createElement('button');
    button.className='try-key';
    button.setAttribute('aria-label','Try '+label);
    $('dt',row).append(button);
    row.onclick=e=>shortcut(i,e.target.closest('kbd')?.textContent);
});
practice.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape')shortcut(5);
    if(e.key===',')shortcut(4);
});
})();
