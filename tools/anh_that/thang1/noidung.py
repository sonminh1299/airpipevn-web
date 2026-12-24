Z="không ba chín chín, chín hai sáu, sáu chín năm"
# moi cau: (loi doc, [anh(cue,ten,fx,fy,zoom)], [chu(cue,dong1,dong2,co)])   cue None = dau cau; dong2 mau nhan; co: 0 thuong, 1 so lon
R={
'xuongmay':dict(ac='#5cc8ff',tr=['WhipPan','CrossZoom','LightWipe'],bpm=(110,0,1),end='sơ đồ chuyền may',L=[
("Xưởng may đi ống khí nén kiểu gì, để vải không dính vết dầu, vết nước?",[(None,'may1',.35,.5,1.05),("để vải",'may1',.75,.75,1.5)],[(None,'Xưởng may','đi ống khí nén?',0),("để vải",'Vải không dính','dầu và nước',0)]),
("Máy may tự động dùng khí để cắt chỉ, hút chỉ, làm mát kim. Điểm dùng nhỏ, nhưng rải khắp chuyền.",[(None,'may2',.5,.5,1.05)],[(None,'Khí để cắt chỉ','hút chỉ, mát kim',0),("Điểm dùng",'Điểm dùng nhỏ','rải khắp chuyền',0)]),
("Ống chính đi mạch vòng trên trần. Mỗi chuyền một nhánh, có van riêng.",[(None,'may4',.5,.12,1.4),("Mỗi chuyền",'may2',.3,.4,1.35)],[(None,'Ống chính trên trần','đi mạch vòng',0),("Mỗi chuyền",'Mỗi chuyền','một nhánh, một van',0)]),
("Lấy khí từ đỉnh ống chính, để nước đọng không chảy xuống máy.",[(None,'may4',.3,.2,1.6)],[(None,'Lấy khí từ','đỉnh ống chính',0),("để nước",'Nước đọng','không xuống máy',0)]),
("Cuối nhánh đặt bộ lọc và van điều áp, rồi mới nối ống mềm vào máy.",[(None,'may3',.5,.5,1.05),("rồi mới",'may3',.2,.6,1.5)],[(None,'Cuối nhánh:','lọc và điều áp',0),("rồi mới",'Rồi mới tới','ống mềm vào máy',0)]),
("Đổi chuyền theo mã hàng, thì khoan thêm điểm lấy khí trên ống nhôm, không phải cắt ống.",[(None,'may1',.5,.2,1.35),("thì khoan",'may3',.7,.35,1.35)],[(None,'Đổi chuyền','theo mã hàng?',0),("thì khoan",'Khoan thêm điểm','không phải cắt ống',0)])]),
'machvong':dict(ac='#ffd24a',tr=['LensPush','DirectionalWarp','CrossZoom'],bpm=(100,3,2),end='mặt bằng xưởng',L=[
("Cuối xưởng thì yếu khí, đầu xưởng thì thừa? Có thể do ống chính đang là mạch cụt.",[(None,'vong1',.5,.5,1.04),("Có thể",'vong1',.8,.6,1.45)],[(None,'Cuối xưởng','yếu khí?',0),("Có thể",'Có thể do','mạch cụt',0)]),
("Mạch cụt là khí chạy một chiều, máy ở cuối nhận sau cùng.",[(None,'vong4',.4,.5,1.05)],[(None,'Mạch cụt','khí đi một chiều',0),("máy ở cuối",'Máy cuối tuyến','nhận sau cùng',0)]),
("Mạch vòng thì ống chính khép kín quanh xưởng. Khí tới mỗi máy từ hai phía, nên áp ổn định hơn.",[(None,'vong2',.78,.5,1.0),("Khí tới",'vong2',.62,.6,1.3)],[(None,'Mạch vòng','ống khép kín',0),("Khí tới",'Khí tới máy','từ hai phía',0)]),
("Hỏng một đoạn, thì đóng van hai đầu. Các máy khác vẫn có khí.",[(None,'vong5',.6,.5,1.05)],[(None,'Hỏng một đoạn','đóng van hai đầu',0),("Các máy",'Các máy khác','vẫn có khí',0)]),
("Đổi lại, mạch vòng tốn thêm ống và van. Khu nhỏ, ít máy, thì đi mạch nhánh là đủ.",[(None,'vong3',.5,.4,1.05)],[(None,'Mạch vòng tốn','thêm ống và van',0),("Khu nhỏ",'Khu nhỏ, ít máy','mạch nhánh là đủ',0)]),
("Ví dụ mạch vòng dài một trăm năm mươi mét, năm trăm mét khối giờ, bảng của hãng cho ống đi en năm mươi.",[(None,'vong2',.3,.4,1.15),("bảng của",'vong4',.7,.7,1.5)],[(None,'Vòng dài 150 m','500 Nm³/h, 8 bar',0),("bảng của",'DN50','',1)])]),
'doibar':dict(ac='#ff9b52',tr=['CrossZoom','WhipPan','DirectionalWarp'],bpm=(106,-2,0),end='áp suất và lưu lượng máy',L=[
("Đồng hồ máy nén ghi bar, máy trong xưởng lại ghi ki lô, pê ét i, mê ga pát can. Đổi sao cho nhanh?",[(None,'bar2',.5,.35,1.1),("máy trong",'bar1',.5,.5,1.05)],[(None,'Bar, kg/cm²','psi, MPa',0),("Đổi sao",'Đổi sao','cho nhanh?',0)]),
("Một bar bằng khoảng một phẩy không hai ki lô trên xăng ti mét vuông. Tính nhanh, coi như bằng nhau.",[(None,'bar4',.4,.4,1.1)],[(None,'1 bar','≈ 1,02 kg/cm²',2),("Tính nhanh",'Tính nhanh:','coi như bằng nhau',0)]),
("Một mê ga pát can bằng đúng mười bar. Máy ghi không phẩy bảy mê ga, tức là bảy bar.",[(None,'bar3',.6,.5,1.05)],[(None,'1 MPa','= 10 bar',2),("Máy ghi",'0,7 MPa','= 7 bar',2)]),
("Một bar bằng mười bốn phẩy năm pê ét i. Tám bar là một trăm mười sáu pê ét i.",[(None,'bar1',.3,.6,1.5)],[(None,'1 bar','≈ 14,5 psi',2),("Tám bar",'8 bar','≈ 116 psi',2)]),
("Nhà xưởng thường dùng sáu đến tám bar tại điểm lấy khí.",[(None,'bar4',.75,.35,1.35)],[(None,'6–8 bar','tại điểm lấy khí',2)]),
("Ống nhôm e pai chịu áp làm việc mười sáu bar, tức một phẩy sáu mê ga, ở nhiệt độ đến bốn mươi lăm độ.",[(None,'bar4',.35,.65,1.55)],[(None,'16 bar','= 1,6 MPa',2),("ở nhiệt độ",'Đến +45 °C','DN200: 13 bar',0)])]),
'laprap':dict(ac='#5cc8ff',tr=['DirectionalWarp','LightWipe','LensPush'],bpm=(114,2,3),end='bản vẽ tuyến ống',L=[
("Lắp ống nhôm khí nén không cần máy hàn, không cần tiện ren. Mời các bác xem các bước.",[(None,'lap5',.5,.4,1.05)],[(None,'Không máy hàn','không tiện ren',0),("Mời các bác",'5 bước lắp','ống nhôm khí nén',0)]),
("Bước một, cắt ống cho vuông, rồi gọt sạch ba via trong và ngoài.",[(None,'lap1',.6,.5,1.05)],[(None,'1. Cắt vuông','gọt sạch ba via',0)]),
("Bước hai, đánh dấu chiều sâu cắm, để biết ống đã vào hết khớp.",[(None,'lap1',.25,.6,1.5)],[(None,'2. Đánh dấu','chiều sâu cắm',0)]),
("Bước ba, cắm ống vào khớp đến đúng vạch, rồi siết chặt.",[(None,'lap4',.55,.45,1.05)],[(None,'3. Cắm đến vạch','rồi siết chặt',0)]),
("Bước bốn, ống từ đi en sáu mươi ba trở lên thì tạo vấu trên ống, rồi lắp cúp linh.",[(None,'lap3',.5,.6,1.05),("rồi lắp",'lap2',.5,.55,1.05)],[(None,'4. Từ DN63:','tạo vấu trên ống',0),("rồi lắp",'Lắp coupling','siết bu lông',0)]),
("Bước năm, thử kín từng đoạn, rồi mới cấp khí cho cả xưởng.",[(None,'lap2',.35,.75,1.4)],[(None,'5. Thử kín','từng đoạn',0),("rồi mới",'Rồi mới cấp khí','cho cả xưởng',0)])]),
'binhchua':dict(ac='#8be36b',tr=['LightWipe','CrossZoom','WhipPan'],bpm=(96,-3,1),end='lưu lượng và áp máy cần',L=[
("Máy đóng gói chạy theo nhịp, cứ mỗi nhịp là áp tụt? Có thể thiếu bình chứa khí.",[(None,'binh4',.55,.4,1.1),("Có thể",'binh1',.85,.5,1.1)],[(None,'Cứ mỗi nhịp','là áp tụt?',0),("Có thể",'Có thể thiếu','bình chứa khí',0)]),
("Bình tích khí để bù lúc nhu cầu tăng đột ngột, và giúp máy nén bớt đóng ngắt.",[(None,'binh1',.4,.5,1.05)],[(None,'Bù khí khi','nhu cầu tăng vọt',0),("và giúp",'Máy nén','bớt đóng ngắt',0)]),
("Cách tính: lấy lưu lượng cần bù, nhân thời gian bù, rồi chia cho mức áp được phép tụt.",[(None,'binh1',.3,.3,1.4)],[(None,'Lưu lượng bù','× thời gian bù',0),("rồi chia",'Chia cho mức','áp được phép tụt',0)]),
("Ví dụ cần bù hai mét khối một phút, trong nửa phút, áp từ tám xuống bảy bar. Bình khoảng một nghìn lít.",[(None,'binh3',.4,.4,1.08),("Bình khoảng",'binh1',.9,.6,1.4)],[(None,'Bù 2 m³/phút','trong nửa phút',0),("áp từ",'Áp từ 8','xuống 7 bar',0),("Bình khoảng",'Bình khoảng','1.000 lít',2)]),
("Máy dùng khí mạnh ở cuối xưởng, thì đặt thêm bình phụ ngay gần máy.",[(None,'binh4',.25,.5,1.4)],[(None,'Máy ở cuối xưởng','dùng khí mạnh?',0),("thì đặt",'Đặt bình phụ','ngay gần máy',0)]),
("Nhớ là bình chứa phải có van an toàn, van xả đáy, và phải kiểm định theo quy định.",[(None,'binh1',.65,.7,1.5)],[(None,'Van an toàn','và van xả đáy',0),("và phải",'Phải kiểm định','theo quy định',0)])]),
'lannuoc':dict(ac='#5cc8ff',tr=['WhipPan','LensPush','LightWipe'],bpm=(104,1,2),end='ảnh phòng máy và tuyến ống',L=[
("Có máy sấy rồi, sao khí ra vẫn lẫn nước?",[(None,'nuoc1',.4,.5,1.05)],[(None,'Có máy sấy rồi','vẫn lẫn nước?',0)]),
("Nguyên nhân hay gặp: phòng máy quá nóng làm máy sấy quá tải, hoặc van xả nước bị kẹt.",[(None,'nuoc1',.85,.8,1.3),("hoặc van",'nuoc1',.2,.75,1.5)],[(None,'Phòng máy nóng','máy sấy quá tải',0),("hoặc van",'Van xả nước','bị kẹt',0)]),
("Một lỗi nữa là nhánh lấy khí từ đáy ống. Nước đọng cứ thế chảy xuống máy.",[(None,'nuoc4',.55,.5,1.05)],[(None,'Lấy khí từ','đáy ống',0),("Nước đọng",'Nước đọng','chảy xuống máy',0)]),
("Nên lấy khí từ phía trên ống chính, và cho ống dốc nhẹ về điểm xả nước.",[(None,'nuoc1',.6,.25,1.45)],[(None,'Lấy khí từ','phía trên ống',0),("và cho",'Ống dốc nhẹ','về điểm xả nước',0)]),
("Máy sấy lạnh cho điểm sương khoảng ba độ xê. Ống qua kho lạnh, hoặc ngoài trời rét, thì cần máy sấy hấp thụ.",[(None,'nuoc1',.05,.7,1.25),("Ống qua",'nuoc3',.7,.4,1.05)],[(None,'Máy sấy lạnh','điểm sương +3 °C',0),("Ống qua",'Ống qua kho lạnh','hoặc trời rét',0),("thì cần",'Cần máy sấy','hấp thụ',0)]),
("Ống thép cũ gặp nước thì gỉ, cặn gỉ theo khí vào máy. Ống nhôm thì không gỉ.",[(None,'nuoc1',.97,.75,1.6),("Ống nhôm",'nuoc4',.4,.35,1.4)],[(None,'Ống thép cũ','gỉ, cặn vào máy',0),("Ống nhôm",'Ống nhôm','không gỉ',0)])]),
'caitao':dict(ac='#ff9b52',tr=['CrossZoom','DirectionalWarp','LensPush'],bpm=(108,-1,3),end='sơ đồ ống đang dùng',L=[
("Ống khí nén cũ gỉ, rò khắp nơi, mà nhà máy không thể dừng sản xuất. Thay thế nào?",[(None,'cu1',.6,.6,1.08),("mà nhà máy",'cu3',.5,.5,1.05)],[(None,'Ống cũ gỉ','rò khắp nơi?',0),("mà nhà máy",'Nhà máy không','thể dừng?',0)]),
("Đầu tiên, vẽ lại sơ đồ ống đang có, đo áp ở phòng máy và cuối xưởng vào giờ cao điểm.",[(None,'cu3',.75,.4,1.4)],[(None,'Vẽ lại sơ đồ','ống đang có',0),("đo áp",'Đo áp đầu, cuối','giờ cao điểm',0)]),
("Lắp ống nhôm mới song song với ống cũ, ngay trong giờ làm, vì không phải hàn.",[(None,'cu1',.35,.5,1.3),("vì không",'cu2',.6,.6,1.05)],[(None,'Ống mới','song song ống cũ',0),("vì không",'Không phải hàn','trong xưởng',0)]),
("Thử kín đoạn ống mới, trước khi nối vào nguồn.",[(None,'cu4',.5,.4,1.05)],[(None,'Thử kín','trước khi nối nguồn',0)]),
("Giờ nghỉ hoặc cuối tuần, chuyển từng khu sang ống mới, rồi mới tháo ống cũ.",[(None,'cu5',.5,.4,1.1)],[(None,'Chuyển từng khu','vào giờ nghỉ',0),("rồi mới",'Rồi mới','tháo ống cũ',0)]),
("Chỗ nối với ống thép cũ, dùng phụ kiện chuyển ren, và đặt một van chặn.",[(None,'cu4',.7,.65,1.5)],[(None,'Nối ống thép cũ:','phụ kiện chuyển ren',0),("và đặt",'Đặt thêm','một van chặn',0)])]),
'baotri':dict(ac='#8be36b',tr=['LensPush','WhipPan','CrossZoom'],bpm=(102,4,0),end='ảnh tuyến ống đang dùng',L=[
("Máy nén thì bảo dưỡng đều, còn đường ống khí nén, đã bao lâu chưa ai kiểm tra?",[(None,'bt2',.5,.5,1.05),("đã bao lâu",'bt3',.5,.4,1.1)],[(None,'Bảo dưỡng','máy nén rồi',0),("đã bao lâu",'Còn đường ống','khí nén?',0)]),
("Hằng ngày, ghi áp ở phòng máy và cuối xưởng, và nghe van xả nước có chạy không.",[(None,'bt2',.75,.4,1.4)],[(None,'Hằng ngày','ghi áp hai đầu',0),("và nghe",'Hằng ngày','nghe van xả nước',0)]),
("Hằng tuần, lúc xưởng yên, đi một vòng nghe tiếng xì ở ống mềm và đầu nối.",[(None,'bt1',.8,.6,1.25)],[(None,'Hằng tuần','nghe tiếng xì',0),("ở ống mềm",'Ống mềm','và đầu nối',0)]),
("Hằng tháng, dò rò rỉ bằng nước xà phòng hoặc máy siêu âm, và xem chênh áp qua bộ lọc.",[(None,'bt1',.4,.45,1.05)],[(None,'Hằng tháng','dò rò rỉ',0),("và xem",'Hằng tháng','chênh áp bộ lọc',0)]),
("Hằng quý, đóng mở thử các van, và kiểm tra kẹp treo ống.",[(None,'bt3',.55,.35,1.4)],[(None,'Hằng quý','đóng mở thử van',0),("và kiểm",'Hằng quý','xem kẹp treo ống',0)]),
("Mỗi năm một lần, đo tổng lượng rò khi xưởng nghỉ, rồi so với năm trước.",[(None,'bt4',.4,.5,1.05)],[(None,'Mỗi năm','đo tổng lượng rò',0),("rồi so",'So với','năm trước',0)])]),
'garaoto':dict(ac='#ff6f61',tr=['DirectionalWarp','CrossZoom','LightWipe'],bpm=(116,-2,2),end='mặt bằng xưởng, số khoang',L=[
("Súng vặn ốc yếu, đừng vội tăng áp máy nén.",[(None,'ga1',.5,.5,1.05)],[(None,'Súng vặn ốc yếu?','Đừng vội tăng áp',0)]),
("Dây hơi càng dài, càng nhỏ, càng nhiều đầu nối, thì áp tụt càng nhiều.",[(None,'ga2',.6,.5,1.05)],[(None,'Dây dài, dây nhỏ','nhiều đầu nối',0),("thì áp tụt",'Áp tụt','càng nhiều',0)]),
("Nên đi ống cố định quanh tường xưởng, mỗi khoang một nhánh thả xuống, có van riêng.",[(None,'ga3',.5,.35,1.05),("mỗi khoang",'ga5',.5,.4,1.05)],[(None,'Ống cố định','quanh tường xưởng',0),("mỗi khoang",'Mỗi khoang','một nhánh, một van',0)]),
("Cuối nhánh đặt bộ lọc, van điều áp, rồi chỉ nối dây ngắn vào súng.",[(None,'ga5',.75,.6,1.4)],[(None,'Cuối nhánh:','lọc và điều áp',0),("rồi chỉ",'Chỉ nối dây ngắn','vào súng',0)]),
("Phòng sơn đi nhánh riêng, khí phải khô và sạch dầu, không lắp bộ tra dầu.",[(None,'ga4',.45,.5,1.05)],[(None,'Phòng sơn','đi nhánh riêng',0),("không lắp",'Không lắp','bộ tra dầu',0)]),
("Nhiều dụng cụ ghi áp khoảng sáu phẩy hai bar ngay tại súng. Hãy đo ở đó, chứ đừng chỉ đo ở máy nén.",[(None,'ga1',.3,.6,1.45)],[(None,'≈ 6,2 bar','ngay tại súng',2),("Hãy đo",'Đo tại súng','không chỉ ở máy nén',0)])]),
}
KET={'xuongmay':"Bên em bóc tách ống và phụ kiện ạ.",'machvong':"Bên em đề xuất tuyến ống và cỡ ống ạ.",'doibar':"Bên em chọn cỡ ống phù hợp ạ.",'laprap':"Bên em bóc tách vật tư và chỉ cách lắp ạ.",'binhchua':"Bên em tính giúp cỡ bình và cỡ ống ạ.",'lannuoc':"Bên em chỉ chỗ cần sửa ạ.",'caitao':"Bên em lên phương án thay từng khu ạ.",'baotri':"Bên em góp ý chỗ nên sửa trước ạ.",'garaoto':"Bên em bóc tách ống và phụ kiện ạ."}
for k in R: R[k]['L'].append((f"Các bác gửi {R[k]['end']} qua Gia lô, {Z}. {KET[k]}",[(None,R[k]['L'][0][1][0][1],.5,.5,1.2)],None))
L={k:[x[0] for x in R[k]['L']] for k in R}
