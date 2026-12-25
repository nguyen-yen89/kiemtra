// Đọc công thức MathType (MTEF 5) trong file Word và đổi sang LaTeX
function docOle(u8){
  const v=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),u32=o=>v.getUint32(o,true);
  const ss=1<<v.getUint16(30,true),sec=n=>u8.subarray((n+1)*ss,(n+2)*ss);
  const fat=[];for(let i=0;i<Math.min(109,u32(44));i++){const s=u32(76+i*4);for(let j=0;j<ss;j+=4)fat.push(u32((s+1)*ss+j))}
  const chuoi=(n,f,lay)=>{const p=[];for(let c=0;n<0xFFFFFFF0&&c<1e5;n=f[n],c++)p.push(lay(n));const r=new Uint8Array(p.reduce((s,x)=>s+x.length,0));let o=0;p.forEach(x=>{r.set(x,o);o+=x.length});return r};
  const dir=chuoi(u32(48),fat,sec),d=new DataView(dir.buffer),muc=[];
  for(let o=0;o+128<=dir.length;o+=128){let t='';for(let i=0;i<d.getUint16(o+64,true)/2-1;i++)t+=String.fromCharCode(d.getUint16(o+i*2,true));muc.push({t,s:d.getUint32(o+116,true),n:d.getUint32(o+120,true)})}
  const e=muc.find(m=>m.t==='Equation Native');if(!e)return null;
  if(e.n>=u32(56))return chuoi(e.s,fat,sec).subarray(0,e.n);
  const mf=chuoi(u32(60),fat,sec),mv=new DataView(mf.buffer),mini=[];for(let i=0;i<mf.length;i+=4)mini.push(mv.getUint32(i,true));
  const goc=chuoi(muc[0].s,fat,sec);
  return chuoi(e.s,mini,n=>goc.subarray(n*64,n*64+64)).subarray(0,e.n);
}
const KH={'−':'-','×':'\\times ','⋅':'\\cdot ','·':'\\cdot ','÷':'\\div ','±':'\\pm ','∓':'\\mp ','≤':'\\le ','≥':'\\ge ','≠':'\\ne ','≈':'\\approx ','≡':'\\equiv ','∞':'\\infty ','∈':'\\in ','∉':'\\notin ','∪':'\\cup ','∩':'\\cap ','⊂':'\\subset ','⊃':'\\supset ','⊄':'\\not\\subset ','∅':'\\emptyset ','⊥':'\\perp ','∥':'\\parallel ','∠':'\\angle ','°':'^\\circ ','∘':'\\circ ','→':'\\to ','←':'\\leftarrow ','⇒':'\\Rightarrow ','⇔':'\\Leftrightarrow ','↔':'\\leftrightarrow ','∀':'\\forall ','∃':'\\exists ','∖':'\\setminus ','∫':'\\int ','∑':'\\sum ','∏':'\\prod ','∂':'\\partial ','∇':'\\nabla ','√':'\\surd ','…':'\\ldots ','⋯':'\\cdots ','′':"'",'ℝ':'\\mathbb{R}','ℕ':'\\mathbb{N}','ℤ':'\\mathbb{Z}','ℚ':'\\mathbb{Q}','ℂ':'\\mathbb{C}','△':'\\triangle ','Δ':'\\Delta ','∼':'\\sim ','≅':'\\cong ','{':'\\{','}':'\\}','%':'\\%','#':'\\#','&':'\\&','$':'\\$','⟨':'\\langle ','⟩':'\\rangle ','〈':'\\langle ','〉':'\\rangle ','‖':'\\|','⌊':'\\lfloor ','⌋':'\\rfloor ','⌈':'\\lceil ','⌉':'\\rceil '};
'α alpha,β beta,γ gamma,δ delta,ε varepsilon,ϵ epsilon,ζ zeta,η eta,θ theta,ι iota,κ kappa,λ lambda,μ mu,ν nu,ξ xi,π pi,ρ rho,σ sigma,τ tau,υ upsilon,φ varphi,ϕ phi,χ chi,ψ psi,ω omega,Γ Gamma,Θ Theta,Λ Lambda,Ξ Xi,Π Pi,Σ Sigma,Φ Phi,Ψ Psi,Ω Omega'.split(',').forEach(x=>{const [c,n]=x.split(' ');KH[c]='\\'+n+' '});
function mtef(b){
  let p=b[0]|b[1]<<8; // bỏ phần đầu OLE (28 byte)
  if(b[p]!==5)throw Error('MathType bản cũ');
  p+=5;while(b[p++]);p++;
  const u=()=>b[p++],bo=n=>{p+=n},ten=()=>{while(b[p++]);};
  const day=o=>{if(o&8){const x=u(),y=u();if(x===128&&y===128)bo(4)}};
  const thuoc=()=>{const n=u();let dem=0,moi=true;while(dem<n){const c=u();for(const h of [c>>4,c&15]){if(dem>=n)break;if(moi)moi=false;else if(h===15){dem++;moi=true}}}};
  const ds=()=>{const r=[];for(;p<b.length;){const x=rec();if(x===null)break;if(x!==undefined)r.push(x)}return r};
  const noi=a=>{let s='',ham='',chu='';
    const xa=()=>{if(ham){s+=/^(sin|cos|tan|cot|log|ln|lim|max|min|exp)$/.test(ham)?'\\'+ham+' ':'\\operatorname{'+ham+'}';ham=''}if(chu){s+='\\text{'+chu+'}';chu=''}};
    a.forEach(x=>{if(x.ham){if(chu)xa();ham+=x.ham}else if(x.chu){if(ham)xa();chu+=x.chu}else{xa();s+=x.s||''}});xa();return s};
  function rec(){
    const t=u();
    if(t===0)return null;
    if(t===1){const o=u();day(o);if(o&4)bo(2);if(o&2)rec();return {s:o&1?'':noi(ds()),dong:1}}
    if(t===2){const o=u();day(o);const f=u()-128;let c=0;if(!(o&32)){c=u();c|=u()<<8}if(o&4)bo(1);if(o&16)bo(2);
      const nhan=o&1?ds():[];const k=String.fromCharCode(c);
      if(c>=0xE000&&c<0xF900)return {s:c>=0xEB01&&c<=0xEB08?'\\,':''};
      if(f===2&&/[a-z]/i.test(k)&&!nhan.length)return {ham:k};
      if(f===1&&!KH[k]&&!nhan.length)return {chu:k};
      let s=KH[k]||k;
      nhan.forEach(n=>{const m=n.nhan;s=m===5?s+"'":m===6?s+"''":m===18?s+"'''":m===10?'\\not '+s:({2:'\\dot',3:'\\ddot',8:'\\tilde',9:'\\hat',11:'\\overrightarrow',17:'\\overline'}[m]||'')+'{'+s+'}'});
      return {s,ky:s}}
    if(t===3){const o=u();day(o);const sel=u();let va=u();if(va&128)va=(va&127)|u()<<8;u();
      const con=ds(),o_=con.filter(x=>x.dong).map(x=>x.s),ky=con.filter(x=>x.ky!==undefined).map(x=>x.ky),A=o_[0]||'',B=o_[1]||'',C=o_[2]||'';
      if(sel<=9){const trai=sel===9||va&1,phai=sel===9||va&2;const md=['\\langle ','(','\\{','[','|','\\|','\\lfloor ','\\lceil ','[','('][sel];
        const t_=trai?(ky[0]||md):'.',p_=phai?(ky[trai?1:0]||'.'):'.';return {s:'\\left'+t_+' '+A+' \\right'+p_}}
      if(sel===10)return {s:B?'\\sqrt['+B+']{'+A+'}':'\\sqrt{'+A+'}'};
      if(sel===11)return {s:'\\dfrac{'+A+'}{'+B+'}'};
      if(sel===12)return {s:'\\underline{'+A+'}'};
      if(sel===13)return {s:'\\overline{'+A+'}'};
      if(sel===14)return {s:'\\xrightarrow['+B+']{'+A+'}'};
      if(sel>=15&&sel<=22){const op={15:'\\int',16:'\\sum',17:'\\prod',18:'\\coprod',19:'\\bigcup',20:'\\bigcap'}[sel]||(ky[0]||'');return {s:op+(B?'_{'+B+'}':'')+(C?'^{'+C+'}':'')+' '+A}}
      if(sel===23)return {s:'\\mathop{'+A+'}\\limits'+(B?'_{'+B+'}':'')+(C?'^{'+C+'}':'')};
      if(sel>=27&&sel<=29)return {s:(A?'_{'+A+'}':'')+(B?'^{'+B+'}':'')};
      if(sel===31)return {s:'\\overrightarrow{'+A+'}'};
      if(sel===32)return {s:'\\widetilde{'+A+'}'};
      if(sel===33)return {s:'\\widehat{'+A+'}'};
      if(sel===34)return {s:'\\overset{\\frown}{'+A+'}'};
      throw Error('mẫu công thức '+sel)}
    if(t===4){const o=u();day(o);bo(2);if(o&2)rec();return {s:'\\begin{array}{l}'+ds().map(x=>x.s).join(' \\\\ ')+'\\end{array}'}}
    if(t===5){const o=u();day(o);bo(3);const h=u(),c=u();bo(((h+4)>>2)+((c+4)>>2));const o_=ds().filter(x=>x.dong).map(x=>x.s),dong=[];for(let i=0;i<h;i++)dong.push(o_.slice(i*c,(i+1)*c).join(' & '));return {s:'\\begin{matrix}'+dong.join(' \\\\ ')+'\\end{matrix}'}}
    if(t===6){const o=u();day(o);return {nhan:u()}}
    if(t===7){bo(3*u());return}
    if(t===8){bo(2);return}
    if(t===9){const x=u();bo(x===101?2:x===100?3:1);return}
    if(t>=10&&t<=14)return;
    if(t===15){bo(1);return}
    if(t===16){const o=u();bo(o&1?8:6);if(o&4)ten();return}
    if(t===17){bo(1);ten();return}
    if(t===18){u();thuoc();thuoc();let n=u();while(n--)if(u())u();return}
    if(t===19){ten();return}
    if(t>=100){const n=u();bo(n);return}
    throw Error('bản ghi '+t);
  }
  return noi(ds()).replace(/\^\{('+)\}/g,'$1').trim();
}
// Đổi công thức MathType thành chữ $...$ và đánh dấu chỗ gạch chân, rồi trả lại file Word mới
async function chuanBiWord(buf){
  const zip=await JSZip.loadAsync(buf);
  let x=await zip.file('word/document.xml').async('string');
  const rel=await zip.file('word/_rels/document.xml.rels').async('string'),duong={};
  (rel.match(/<Relationship [^>]*>/g)||[]).forEach(r=>{duong[(r.match(/Id="([^"]+)"/)||[])[1]]=(r.match(/Target="([^"]+)"/)||[])[1]});
  const tex={};let loi=0;
  for(const o of x.match(/<w:object[\s>][\s\S]*?<\/w:object>/g)||[]){
    const id=(o.match(/<o:OLEObject [^>]*r:id="([^"]+)"/)||[])[1];
    if(!/ProgID="Equation\./.test(o)||!duong[id])continue;
    try{const s=mtef(docOle(await zip.file('word/'+duong[id]).async('uint8array')));tex[o]='$'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'$'}
    catch(e){loi++;tex[o]='[công thức chưa đọc được]'}
  }
  x=x.replace(/<w:object[\s>][\s\S]*?<\/w:object>/g,o=>tex[o]?'<w:t xml:space="preserve">'+tex[o]+'</w:t>':o);
  x=x.replace(/<w:r[ >][\s\S]*?<\/w:r>/g,r=>/<w:u (?![^>]*w:val="none")/.test(r)?r.replace(/<w:t[ >]/,'<w:t>⟦u⟧</w:t>$&'):r);
  zip.file('word/document.xml',x);
  return {buf:await zip.generateAsync({type:'arraybuffer'}),loi};
}
