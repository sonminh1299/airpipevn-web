// Chay trong YouTube Studio (hop tai len). A(n): tai + dien; B(): sang buoc cuoi, chon ngay; sau do go 18:30 bang ban phim; C(): kiem tra roi Len lich
window.WT=ms=>new Promise(r=>setTimeout(r,ms));
window.DL=()=>document.querySelector('ytcp-uploads-dialog');
window.A=async(n,f='thang1.json')=>{ if(window.__up)return 'da chay '+window.__up; window.__up='fetching';
 const B='https://raw.githubusercontent.com/sonminh1299/airpipevn-web/video-queue/';
 const o=window.__o=(await (await fetch(B+f)).json())[n]; const r=await fetch(B+o.file); if(!r.ok)return window.__up='err '+r.status; const b=await r.blob();
 const i=DL()?.querySelector('input[type=file]'); if(!i)return window.__up='no input';
 const dt=new DataTransfer(); dt.items.add(new File([b],o.file,{type:'video/mp4'})); i.files=dt.files; i.dispatchEvent(new Event('change',{bubbles:true})); window.__up='sent '+o.file;
 let tb=[]; for(let k=0;k<30&&tb.length<2;k++){await WT(1000);tb=[...DL().querySelectorAll('#textbox')]} if(tb.length<2)return 'khong thay o tieu de'; await WT(4000);
 const set=(e,t)=>{e.focus();e.textContent=t;e.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.blur()};
 set(tb[0],o.title);set(tb[1],o.desc);await WT(1200); const D=DL();
 D.querySelector('[name="VIDEO_MADE_FOR_KIDS_NOT_MFK"]').click();await WT(400);
 [...D.querySelectorAll('ytcp-button,button')].find(b=>b.textContent.trim()==='Hiện thêm')?.click();await WT(1500);
 D.querySelector('[name="VIDEO_PAID_PRODUCT_PLACEMENT_NO"]')?.click();D.querySelector(`[name="VIDEO_HAS_ALTERED_CONTENT_${o.giong_ai?'YES':'NO'}"]`)?.click();
 const t=[...D.querySelectorAll('input')].find(i=>/Thêm thẻ/.test(i.placeholder||'')); t.focus();t.value=o.tags+',';t.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true}));t.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',keyCode:13,bubbles:true,composed:true}));t.blur();await WT(2500);
 return [window.__up,tb[0].innerText,tb[1].innerText.length,D.querySelectorAll('ytcp-chip').length,D.querySelector('[name="VIDEO_HAS_ALTERED_CONTENT_YES"]').getAttribute('aria-checked')]};
window.B=async()=>{const D=DL(),p=__o.ngay.split('-').map(Number);for(let i=0;i<3;i++){D.querySelector('#next-button')?.click();await WT(2500)}
 D.querySelector('#second-container-expand-button')?.click();await WT(1500);D.querySelector('#datepicker-trigger').click();await WT(1500);
 const M=[...document.querySelectorAll('.calendar-month')].find(e=>e.innerText.trim().toLowerCase().startsWith(`thg ${p[1]} ${p[0]}`));if(!M)return 'khong thay thang';
 [...M.querySelectorAll('.calendar-day')].find(e=>e.textContent.trim()==String(p[2])).click();await WT(1500);return D.querySelector('#datepicker-trigger').innerText.trim()};
window.C=async()=>{await WT(1000);const D=DL(),p=__o.ngay.split('-').map(Number),dd=D.querySelector('#datepicker-trigger').innerText.trim(),tt=[...D.querySelectorAll('input')].filter(i=>i.offsetParent).map(i=>i.value);
 const ok=dd===`${p[2]} thg ${p[1]}, ${p[0]}`&&tt.includes('18:30'),u=[...D.querySelectorAll('a')].map(a=>a.href).find(h=>/shorts\/|youtu\.be/.test(h));
 const kt=(D.innerText.match(/Đã kiểm tra xong[^\n]*|Đang kiểm tra[^\n]*|bản quyền[^\n]*/)||[])[0];
 if(ok){D.querySelector('#done-button').click();await WT(7000)} return [ok,dd,tt,u,kt,document.querySelector('ytcp-video-share-dialog')?.textContent.replace(/\s+/g,' ').trim().slice(0,150)]};

// Ghi chu 24/12: trang Studio chan eval nen dan thang noi dung vao javascript_tool. MSG/CLOSE/NX: nhan ca hop "Da len lich" lan "Xu ly video", roi mo hop tai moi ma khong tai lai trang.
window.MSG=()=>{const e=[...document.querySelectorAll('ytcp-video-share-dialog,tp-yt-paper-dialog,ytcp-dialog')].filter(e=>e.getClientRects().length).map(e=>e.innerText.replace(/\s+/g,' ').trim()).find(t=>/công khai vào lúc|Đã đăng video/.test(t));return e?e.slice(0,190):null};
window.OPEN=async()=>{document.querySelector('ytcp-video-share-dialog')?.querySelector('#close-button,#close-icon-button')?.click();for(const b of [...document.querySelectorAll('ytcp-button,button')].filter(b=>b.getClientRects().length&&b.innerText.trim()==='Đóng'))b.click();await WT(2000);document.querySelector('#create-icon,[aria-label="Tạo"]')?.click();await WT(1200);[...document.querySelectorAll('tp-yt-paper-item')].filter(e=>e.offsetParent).find(e=>/Tải video lên/.test(e.innerText))?.click();await WT(3000);window.__up=null;window.__r=null};
