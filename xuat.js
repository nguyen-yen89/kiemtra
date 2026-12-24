const vien={style:'thin'},KHUNG={top:vien,left:vien,bottom:vien,right:vien};
const toMau=m=>({type:'pattern',pattern:'solid',fgColor:{argb:m}});
function bang(ws,dau,dong){
  [dau,...dong].forEach((d,i)=>{const r=ws.addRow(d);r.eachCell({includeEmpty:true},c=>{c.border=KHUNG;c.alignment={vertical:'middle',wrapText:true};if(!i){c.font={bold:true};c.fill=toMau('FFD4F0E4')}})});
}
function tieuDe(ws,chu,cot){const r=ws.addRow([chu]);ws.mergeCells(r.number,1,r.number,cot);r.getCell(1).font={bold:true,size:16};r.getCell(1).alignment={horizontal:'center'};r.height=26}
async function luuFile(wb,ten){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()]));a.download=ten;a.click();
}
function taiMau(){
  const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('DanhSach');
  ws.addRow(['Lớp','']).getCell(1).font={bold:true};
  bang(ws,['STT','Họ và tên'],Array.from({length:50},(x,i)=>[i+1,'']));
  ws.getColumn(1).width=8;ws.getColumn(2).width=36;
  luuFile(wb,'mau_danh_sach_lop.xlsx');
}
async function docDanhSach(file){
  const wb=new ExcelJS.Workbook();await wb.xlsx.load(await file.arrayBuffer());
  const ws=wb.worksheets[0],hs=[];let lop='',cot=0;
  ws.eachRow(r=>{
    if(cot){const t=r.getCell(cot).text.trim();if(t)hs.push(t);return}
    if(r.getCell(1).text.trim().toLowerCase()==='lớp')lop=r.getCell(2).text.trim();
    r.eachCell((c,i)=>{if(/^họ.*tên/i.test(c.text.trim()))cot=i});
  });
  return {lop,hs};
}
const gon=s=>String(s===undefined?'':s).replace(/[$\s]/g,'').replace(',','.').toLowerCase();
function thongKe(cau,bais){
  const dong=[];
  cau.forEach((c,i)=>{
    const dem=(nhan,dapAn,lay,dung)=>{
      let d=0,s=0,b=0;
      bais.forEach(x=>{const v=lay(x.chon[i]);if(v===undefined||v==='')b++;else if(dung(v))d++;else s++});
      dong.push([nhan,dapAn,d,s,b,bais.length?(s+b)/bais.length:0]);
    };
    const ten='Câu '+(i+1);
    if(c.t==='ds')c.k.forEach((k,j)=>dem(ten+' '+'abcd'[j]+')',k?'Đúng':'Sai',v=>v&&v[j],v=>v===(k?1:0)));
    else if(c.t==='tl')dem(ten,c.k,v=>v,v=>gon(v)===gon(c.k)||Number(gon(v))===Number(gon(c.k)));
    else dem(ten,'ABCD'[c.k],v=>v,v=>v===c.k);
  });
  return dong;
}
function veBieuDo(diem,tong){
  const buoc=tong/10,so=v=>String(Math.round(v*100)/100);
  const nhom=Array(10).fill(0);diem.forEach(d=>nhom[Math.max(0,Math.min(9,Math.floor(d/buoc+1e-9)))]++);
  const cv=document.createElement('canvas');cv.width=800;cv.height=400;
  const g=cv.getContext('2d'),max=Math.max(1,...nhom);
  g.fillStyle='#fff';g.fillRect(0,0,800,400);g.fillStyle='#12302a';g.textAlign='center';g.font='20px sans-serif';
  g.fillText('Phổ điểm (số học sinh theo khoảng điểm)',400,28);g.font='15px sans-serif';
  nhom.forEach((n,i)=>{const x=30+i*75,h=n/max*290;g.fillStyle='#0b6b57';g.fillRect(x+8,350-h,59,h);g.fillStyle='#12302a';g.fillText(n,x+37,342-h);g.fillText(so(i*buoc)+'–'+so((i+1)*buoc),x+37,375)});
  return cv.toDataURL('image/png');
}
async function taiBangDiem(k,r){
  const d=k.diem||{mc:0.25,ds:1,tl:0.5},tong=Math.round(r.cau.reduce((s,c)=>s+d[c.t||'mc'],0)*100)/100;
  const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('BangDiem',{pageSetup:{paperSize:9,fitToPage:true,fitToHeight:0}});
  tieuDe(ws,'BẢNG ĐIỂM KÌ KIỂM TRA '+k.ten.toUpperCase(),6);tieuDe(ws,'Lớp '+k.lop,6);
  bang(ws,['STT','Họ và tên','Trạng thái','Điểm / '+tong,'Rời màn hình','Mở lại trang'],r.ds.map((x,i)=>[i+1,x.ten,x.tt,x.diem,x.roi,x.moLai]));
  [7,32,24,9,15,15].forEach((w,i)=>ws.getColumn(i+1).width=w);
  const nop=r.ds.filter(x=>x.chon),t=wb.addWorksheet('ThongKeCau');
  tieuDe(t,'THỐNG KÊ CÂU HỎI ('+nop.length+' bài đã nộp)',6);
  bang(t,['Câu','Đáp án','Số đúng','Số sai','Bỏ trống','Tỉ lệ chưa đúng'],thongKe(r.cau,nop));
  [14,14,11,11,11,18].forEach((w,i)=>t.getColumn(i+1).width=w);
  t.getColumn(6).numFmt='0%';
  t.eachRow((row,n)=>{if(n>2&&row.getCell(6).value>=0.5)row.eachCell(c=>{c.fill=toMau('FFFFB3AD');c.font={bold:true,color:{argb:'FF9C0006'}}})});
  t.addRow(['Tô đỏ: từ 50% số bài nộp trở lên làm sai hoặc bỏ trống.']);
  const b=wb.addWorksheet('BieuDo');
  b.addImage(wb.addImage({base64:veBieuDo(nop.map(x=>x.diem),tong),extension:'png'}),{tl:{col:0,row:0},ext:{width:800,height:400}});
  await luuFile(wb,'bang_diem_'+k.ma+'.xlsx');
}
