window.MathJax={tex:{inlineMath:[['$','$'],['\\(','\\)']]},svg:{fontCache:'local'}};
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const toan=el=>window.MathJax&&MathJax.typesetPromise&&MathJax.typesetPromise([el]);
// Máy chủ bận thì tự thử lại, giãn ngẫu nhiên để cả lớp không gửi lại cùng lúc
async function goi(data){
  let r;
  for(let lan=0;lan<4;lan++){
    try{r=await(await fetch(API_URL,{method:'POST',body:JSON.stringify(data)})).json()}
    catch(e){r={loi:'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',ban:lan<2}}
    if(!r.ban)break;
    await new Promise(x=>setTimeout(x,1500+Math.random()*3000*(lan+1)));
  }
  return r;
}
// Nút cài ứng dụng: chỉ hiện khi trình duyệt cho phép cài
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  if($('cai'))return;
  const b=document.createElement('button');b.id='cai';b.textContent='📲 Cài đặt ứng dụng TYTest';
  b.onclick=()=>{e.prompt();b.remove()};
  document.querySelector('h1').after(b);
});
// Hình vẽ: trong đề ghi [hinh:mã], dữ liệu ảnh nằm trong HINH
let HINH={};
const hien=t=>esc(t).replace(/\[hinh:(\w+)\]/g,(m,id)=>HINH[id]?'<img alt="Hình vẽ" style="display:block;max-width:100%" src="'+esc(HINH[id])+'">':'<b class="warn">[thiếu hình]</b>');
// Lớp che "Đang xử lý" để học sinh, giáo viên không bấm nhiều lần
let soViec=0;
function ban(bat){
  soViec=Math.max(0,soViec+(bat?1:-1));
  let e=$('ban');
  if(!e){e=document.createElement('div');e.id='ban';e.setAttribute('role','status');
    e.style.cssText='position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.45);align-items:center;justify-content:center;padding:1rem';
    e.innerHTML='<div style="background:#fff;color:#12302a;padding:1.2rem;border-radius:.8rem;text-align:center"><b>⏳ Đang xử lý...</b><br>Vui lòng đợi, đừng bấm nhiều lần.</div>';
    document.body.appendChild(e)}
  e.style.display=soViec?'flex':'none';
}
const goiMang=goi;
goi=async d=>{if(d.a==='nop')return goiMang(d);ban(true);try{return await goiMang(d)}finally{ban(false)}};
document.body.insertAdjacentHTML('beforeend','<footer style="text-align:center;font-size:.85rem;margin:2rem 0 1rem;opacity:.8">Bản quyền phần mềm thuộc về cô Nguyễn Thị Hoàng Yến<br>Mọi chi tiết xin liên hệ qua Zalo 0374614099</footer>');
// Đánh thức máy chủ sớm để lúc đăng nhập đỡ chờ
if(API_URL)fetch(API_URL,{mode:'no-cors'}).catch(()=>{});
