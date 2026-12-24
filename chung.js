window.MathJax={tex:{inlineMath:[['$','$'],['\\(','\\)']]},svg:{fontCache:'local'}};
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const toan=el=>window.MathJax&&MathJax.typesetPromise&&MathJax.typesetPromise([el]);
async function goi(data){
  try{const r=await fetch(API_URL,{method:'POST',body:JSON.stringify(data)});return await r.json()}
  catch(e){return {loi:'Không kết nối được máy chủ. Kiểm tra mạng và API_URL.'}}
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
