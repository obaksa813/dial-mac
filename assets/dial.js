const wheel = document.querySelector('.dial');
const ticks = document.querySelector('.ticks');
const needle = document.querySelector('.needle');
const names = ['Mail','Photos','Music','Notes','Maps','Messages','Preview','Weather'];
for(let i=0;i<80;i++){
    const tick=document.createElementNS(ticks.namespaceURI,'path');
    tick.setAttribute('d',i%10 ? 'M230 3v6' : 'M230 2v14');
    tick.setAttribute('transform','rotate('+i*4.5+' 230 230)');
    ticks.append(tick);
}
let current=0;
function select(n){
    const i=(n+8)%8;
    if(i===current)return;
    current=i;
    wheel.style.backgroundPosition=(i%4)*100/3+'% '+Math.floor(i/4)*100+'%';
    needle.style.transform='rotate('+i*45+'deg)';
    wheel.setAttribute('aria-valuenow',i+1);
    wheel.setAttribute('aria-valuetext',names[i]);
}
function aim(e){
    const rect=wheel.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2;
    const y=e.clientY-rect.top-rect.height/2;
    if(Math.hypot(x,y)>rect.width*.12)select(Math.round(Math.atan2(x,-y)*4/Math.PI));
}
wheel.addEventListener('pointerdown',aim);
wheel.addEventListener('pointermove',aim);
wheel.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    switch(e.key){
        case 'ArrowRight':case 'ArrowUp':select(current+1);break;
        case 'ArrowLeft':case 'ArrowDown':select(current-1);break;
        case 'Home':select(0);break;
        case 'End':select(7);break;
        default:return;
    }
    e.preventDefault();
});

const menu=document.querySelector('.menu');
const navigation=document.querySelector('#navigation');
function menuState(open){
    navigation.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',open);
}
menu.addEventListener('click',()=>menuState(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) menuState(false)});
document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && navigation.classList.contains('open')){menuState(false);menu.focus()}
});

const options=[...document.querySelectorAll('.switches > button')];
const settings=document.querySelector('.settings');
function activate(option){
    for(const item of options){
        const chosen=item===option;
        item.setAttribute('aria-expanded',chosen);
        const description=document.getElementById(item.getAttribute('aria-controls'));
        description.hidden=!chosen;
        if(description.nextElementSibling?.classList.contains('adjust'))description.nextElementSibling.hidden=!chosen;
    }
    const file='assets/'+option.dataset.src;
    const img=settings.querySelector('img');
    settings.href=file;
    img.src=file;
    img.alt='Dial Settings — '+option.textContent;
}
for(const option of options){
    option.addEventListener('click',()=>activate(option));
    option.addEventListener('keydown',e=>{
        if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
        e.preventDefault();
        const index=options.indexOf(option);
        const next=e.key==='Home'?0:e.key==='End'?options.length-1:(index+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;
        activate(options[next]);
        options[next].focus();
    });
}

const lightbox=document.querySelector('dialog');
for(const link of document.querySelectorAll('a.zoom')){
    link.addEventListener('click',e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!lightbox.showModal)return;
        e.preventDefault();
        const img=lightbox.querySelector('img');
        img.src=link.href;
        img.alt=link.querySelector('img').alt;
        lightbox.showModal();
    });
}
lightbox.addEventListener('click',e=>{if(e.target.tagName!=='IMG') lightbox.close()});
function openNote(){
    const note=document.getElementById(location.hash.slice(1));
    if(note && note.tagName==='DETAILS')note.open=true;
}
window.addEventListener('hashchange',openNote);
document.querySelector('a[href="#previews"]').addEventListener('click',()=>{document.getElementById('previews').open=true});
openNote();
