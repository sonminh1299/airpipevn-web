# Bản vẽ mẫu: ống ở tọa độ lớn (VN2000), block lồng, lật gương, block động, bo góc, chữ xoay, khe ở van, nét trùng
import ezdxf, math, sys
from ezdxf.math import Vec2
out=sys.argv[1]
def ve(ver, ten, ox=0, oy=0, enc=None):
    d=ezdxf.new(ver, setup=True); d.header['$INSUNITS']=4
    if enc: d.encoding=enc; d.header['$DWGCODEPAGE']='ANSI_1258'
    for l,c in (('M-KHI NEN-CHINH',5),('M-KHI NEN-NHANH',3),('M-VAN',1),('KIEN TRUC',8),('M-CHU',2),('TAT',6)): d.layers.add(l,color=c)
    d.layers.get('TAT').off()
    m=d.modelspace(); P=lambda x,y:(x+ox,y+oy)
    m.add_lwpolyline([P(0,0),P(60000,0),P(60000,30000),P(0,30000)],close=True,dxfattribs={'layer':'KIEN TRUC'})
    # ống chính DN50: vòng 58x28 bo góc R300, vẽ polyline có bulge
    r=300; b=math.tan(math.radians(90)/4); x0,y0,x1,y1=1000,1000,59000,29000
    pts=[(x0+r,y0,0),(x1-r,y0,b),(x1,y0+r,0),(x1,y1-r,b),(x1-r,y1,0),(x0+r,y1,b),(x0,y1-r,0),(x0,y0+r,b)]
    m.add_lwpolyline([(p[0]+ox,p[1]+oy,p[2]) for p in pts],format='xyb',close=True,dxfattribs={'layer':'M-KHI NEN-CHINH'})
    m.add_line(P(20000,1000),P(35000,1000),dxfattribs={'layer':'M-KHI NEN-CHINH'}) # nét trùng
    # tuyến ngang DN40 giữa vòng, hở 400 tại ký hiệu van
    m.add_line(P(1000,15000),P(29800,15000),dxfattribs={'layer':'M-KHI NEN-CHINH'})
    m.add_line(P(30200,15000),P(59000,15000),dxfattribs={'layer':'M-KHI NEN-CHINH'})
    v=d.blocks.new('VAN BI'); v.add_line((-200,-100),(200,100)); v.add_line((-200,100),(200,-100)); v.add_line((-200,-100),(-200,100)); v.add_line((200,-100),(200,100))
    m.add_blockref('VAN BI',P(30000,15000),dxfattribs={'layer':'M-VAN'})
    # điểm lấy khí: block, một số lật gương, một số nằm trong block cụm lồng nhau
    q=d.blocks.new('DIEM KHI'); q.add_circle((0,0),150); q.add_line((-150,0),(150,0))
    c=d.blocks.new('CUM 2 DIEM'); c.add_blockref('DIEM KHI',(0,0)); c.add_blockref('DIEM KHI',(5000,0))
    for x in (5000,15000,25000): m.add_blockref('DIEM KHI',P(x,1000),dxfattribs={'layer':'M-VAN'})
    m.add_blockref('CUM 2 DIEM',P(40000,1000),dxfattribs={'layer':'M-VAN'})
    m.add_blockref('CUM 2 DIEM',P(50000,29000),dxfattribs={'layer':'M-VAN','xscale':-1})       # 50000, 45000
    m.add_blockref('DIEM KHI',Vec2(-20000-ox,29000+oy),dxfattribs={'layer':'M-VAN','extrusion':(0,0,-1)}) # OCS lật: x=20000
    m.add_blockref('DIEM KHI',P(10000,29000),dxfattribs={'layer':'M-VAN','column_count':2,'column_spacing':3000}) # mảng: 10000,13000
    # nhánh DN25: layer riêng, ARC bo góc
    m.add_line(P(30000,29000),P(30000,24000),dxfattribs={'layer':'M-KHI NEN-NHANH'})
    m.add_arc(Vec2(30500+ox,24000+oy),500,180,270,dxfattribs={'layer':'M-KHI NEN-NHANH'})
    m.add_line(P(30500,23500),P(36000,23500),dxfattribs={'layer':'M-KHI NEN-NHANH'})
    T=lambda s,x,y,rot=0,**k: m.add_text(s,height=250,rotation=rot,dxfattribs={'layer':'M-CHU',**k}).set_placement(P(x,y))
    T('%%c50',28000,1300); T('DN50',58700,10000,90); T('DN50',28000,29300); T('DN50',700,8000,90)
    m.add_mtext('{\\fArial|b0;\\C1;DN40}\\PCao độ +5.0',dxfattribs={'layer':'M-CHU','char_height':250,'insert':P(12000,15700)})
    T('D40',45000,15300); T('Tổng số nhánh: 12',2000,33000)
    m.add_text('DN25',height=250,dxfattribs={'layer':'M-CHU','halign':1,'valign':0,'insert':P(33000,23700),'align_point':P(33000,23700)})
    m.add_line(P(0,20000),P(60000,20000),dxfattribs={'layer':'TAT'})
    psp=d.layout('Layout1'); psp.add_line((0,0),(500,0),dxfattribs={'layer':'M-KHI NEN-CHINH'})
    d.saveas(f'{out}/{ten}.dxf')
ve('R2018','khi-nen-2018'); ve('R2000','khi-nen-2000-vn2000',1201234567,587654321)
# PDF: cùng tuyến, tỷ lệ 1:200 khổ A3, ống xanh nét 1.0, tường xám nét 0.3
from reportlab.pdfgen import canvas
k=72/25.4/200
def pdf(name,rot):
    c=canvas.Canvas(f'{out}/{name}.pdf',pagesize=(420*72/25.4,297*72/25.4))
    if rot: c.setPageRotation(rot)
    c.translate(60,60); c.saveState(); c.scale(k,k)
    c.setLineWidth(.3/k); c.setStrokeColorRGB(.5,.5,.5); c.rect(0,0,60000,30000)
    c.setLineWidth(1/k); c.setStrokeColorRGB(0,0,1); p=c.beginPath(); p.moveTo(1000,1000); p.lineTo(59000,1000); p.lineTo(59000,29000); p.lineTo(1000,29000); p.close(); c.drawPath(p)
    c.line(1000,15000,29800,15000); c.line(30200,15000,59000,15000)
    c.setStrokeColorRGB(0,.6,0); c.line(30000,29000,30000,23500); c.line(30000,23500,36000,23500); c.restoreState()
    c.setFont('Helvetica',6); c.drawString(28000*k,1300*k,'DN50'); c.drawString(28000*k,29300*k,'DN50'); c.drawString(12000*k,15300*k,'DN40'); c.drawString(45000*k,15300*k,'DN40'); c.drawString(32000*k,23800*k,'DN25')
    c.saveState(); c.translate(58700*k,10000*k); c.rotate(90); c.drawString(0,0,'DN50'); c.restoreState()
    c.showPage(); c.setFont('Helvetica',20); c.drawString(100,100,'Trang 2'); c.save()
pdf('khi-nen-A3-1-200',0); pdf('khi-nen-xoay90',90)
