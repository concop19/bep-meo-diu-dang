// Each exam row contains prompt, correct answer, distractor and explanation.
const EXTRA_COURSES={
 "gout": {
  "id": "gout",
  "title": "Gút",
  "art": "cert_gout",
  "intro": "“Cùng một món, sao phần lớn lại có nhiều purin hơn? Cháu cùng ông thử chia lại giỏ nguyên liệu nhé!”",
  "refs": [
   [
    "NIAMS về gút và tinh thể urat",
    "https://www.niams.nih.gov/health-topics/gout"
   ],
   [
    "NICE NG219, mục 1.4 về giới hạn bằng chứng dinh dưỡng",
    "https://www.nice.org.uk/guidance/ng219/chapter/Recommendations"
   ]
  ],
  "titles": [
   "Tinh thể trong khớp",
   "Cơn gút và biến chứng",
   "Purin và axit uric",
   "Giỏ hàng theo khẩu phần",
   "Bữa ăn của ông An Khang"
  ],
  "qs": [
   [
    "Tinh thể nào liên quan tới gút?",
    "Urat",
    "Canxi",
    "Urat có thể kết tinh tại khớp."
   ],
   [
    "Urat cao kéo dài có thể dẫn đến đâu?",
    "Tạo tinh thể",
    "Luôn hết đau",
    "Kết tinh có thể diễn ra dần dần."
   ],
   [
    "Một kết quả urat cao có đủ kết luận gút?",
    "Chưa đủ",
    "Đủ trong mọi trường hợp",
    "Có người urat cao nhưng chưa có triệu chứng."
   ],
   [
    "Khi cơ thể phản ứng với tinh thể, điều gì có thể xảy ra?",
    "Viêm khớp",
    "Khớp tự dày xương",
    "Phản ứng viêm gây đau và sưng."
   ],
   [
    "Biểu hiện thường gặp khi lên cơn?",
    "Khớp đau và sưng",
    "Móng tay dài nhanh",
    "Viêm ở khớp có thể gây đau đột ngột."
   ],
   [
    "Giữa hai cơn, khớp có thể thế nào?",
    "Tạm hết đau",
    "Luôn đau như nhau",
    "Triệu chứng có thể lắng xuống."
   ],
   [
    "Hạt tophi chứa gì?",
    "Tinh thể urat tích tụ",
    "Túi mỡ thức ăn",
    "Tinh thể có thể tích tụ thành nốt."
   ],
   [
    "Ông An hết đau. Nên kết luận gì?",
    "Triệu chứng đã dịu",
    "Mọi tinh thể đã tan",
    "Cảm giác đau không đo được lượng tinh thể."
   ],
   [
    "Purin có ở đâu?",
    "Cơ thể và thực phẩm",
    "Chỉ trong thức ăn",
    "Tế bào của chính cơ thể cũng chứa purin."
   ],
   [
    "Phân giải purin tạo ra gì?",
    "Axit uric",
    "Chất xơ",
    "Đây là sản phẩm chuyển hóa purin."
   ],
   [
    "Cơ quan nào giúp thải urat qua nước tiểu?",
    "Thận",
    "Phổi",
    "Thận góp phần đào thải urat."
   ],
   [
    "Cùng mức tạo urat, thải ít hơn thì sao?",
    "Urat có thể tích tụ",
    "Urat luôn giảm",
    "Lượng còn lại phụ thuộc cả tạo và thải."
   ],
   [
    "Bỏ một món có loại hết nguồn purin?",
    "Không",
    "Có",
    "Cơ thể vẫn chuyển hóa purin nội sinh."
   ],
   [
    "Một suất có 80 mg purin. Nửa suất có bao nhiêu?",
    "40 mg",
    "80 mg",
    "Chia đều cả món thì lượng cũng chia đôi."
   ],
   [
    "Hai suất, mỗi suất 45 mg, tổng cộng?",
    "90 mg",
    "45 mg",
    "Tính cả hai phần ăn."
   ],
   [
    "So hai món theo 100 g, cần biết thêm gì?",
    "Khối lượng thực ăn",
    "Giá bán",
    "Khẩu phần quyết định tổng lượng."
   ],
   [
    "A có 60 mg mỗi phần, B có 40 mg. Một phần nào thấp hơn?",
    "B",
    "A",
    "40 nhỏ hơn 60 ở cùng số phần."
   ],
   [
    "Hai phần B mỗi phần 40 mg so với một phần A 60 mg?",
    "B nhiều hơn",
    "A nhiều hơn",
    "Hai phần B có tổng 80 mg."
   ],
   [
    "Purin mỗi phần có phải urat máu?",
    "Không",
    "Có",
    "Một bên là dữ liệu món, một bên là xét nghiệm."
   ],
   [
    "Nhãn thiếu purin. Có thể ghi 0 mg?",
    "Chưa thể",
    "Được",
    "Thiếu dữ liệu khác với giá trị bằng không."
   ],
   [
    "Muốn giảm lượng purin từ cùng món, giữ công thức thì sao?",
    "Giảm phần ăn",
    "Đổi đĩa cùng lượng",
    "Lượng thực ăn mới thay đổi phép tính."
   ],
   [
    "Một phần 120 mg chia đều ba người. Mỗi người nhận?",
    "40 mg",
    "60 mg",
    "120 chia 3 bằng 40."
   ],
   [
    "Ông An xin thực đơn chữa khỏi gút. Chọn lời đáp?",
    "Ăn uống hỗ trợ sức khỏe",
    "Một món có thể chữa khỏi",
    "Không có món nào được chứng minh chữa khỏi gút."
   ],
   [
    "Mục tiêu bữa ăn thường ngày?",
    "Đa dạng và cân đối",
    "Chỉ ăn một món",
    "Cần cân nhắc cả chất dinh dưỡng khác."
   ],
   [
    "Món có điểm gút thấp trong game chứng minh gì?",
    "Chỉ là gợi ý trò chơi",
    "Bảo đảm không lên cơn",
    "Điểm món ăn không dự đoán cơn gút cá nhân."
   ],
   [
    "Thực đơn tốt có thay toa thuốc được không?",
    "Không tự thay toa",
    "Có thể tự bỏ thuốc",
    "Quyết định điều trị cần trao đổi với bác sĩ."
   ],
   [
    "Hai món 35 và 55 mg. Cả bữa có bao nhiêu?",
    "90 mg",
    "55 mg",
    "Cộng lượng từ cả hai món."
   ],
   [
    "Khách muốn giảm rượu bia. Gợi ý nào phù hợp?",
    "Nước lọc",
    "Thêm bia",
    "Uống nhiều rượu bia có thể làm nặng triệu chứng."
   ],
   [
    "Khách hỏi ăn theo một chế độ có chắc ngừa cơn?",
    "Chưa đủ bằng chứng",
    "Chắc chắn ngừa được",
    "Không thể cam kết ngăn cơn bằng thực đơn cụ thể."
   ],
   [
    "Khi đổi món chính, còn cần xem gì?",
    "Món kèm và phần ăn",
    "Chỉ tên món",
    "Cả bữa và khẩu phần đều quan trọng."
   ]
  ]
 },
 "huyet_ap": {
  "id": "huyet_ap",
  "title": "Tăng huyết áp",
  "art": "cert_hypertension",
  "intro": "“Bà muốn ăn nhạt hơn. Ngoài lọ muối, trong căn bếp còn nguồn natri nào nữa nhỉ?”",
  "refs": [
   [
    "WHO về tăng huyết áp",
    "https://www.who.int/news-room/fact-sheets/detail/hypertension"
   ],
   [
    "WHO về giảm natri",
    "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction"
   ]
  ],
  "titles": [
   "Hai con số trên máy đo",
   "Tác động lâu dài",
   "Natri đến từ đâu",
   "Thử thách nêm nếm",
   "Mâm cơm của bà Mai"
  ],
  "qs": [
   [
    "Số trên của huyết áp biểu thị gì?",
    "Tâm thu",
    "Tâm trương",
    "Đó là áp lực khi tim co."
   ],
   [
    "Số dưới ứng với lúc nào?",
    "Tim giãn giữa hai nhịp",
    "Tim co tống máu",
    "Đây là huyết áp tâm trương."
   ],
   [
    "Máy ghi 128/78. Số tâm thu là gì?",
    "128",
    "78",
    "Đọc số đầu tiên."
   ],
   [
    "Máy ghi 125/76. Số tâm trương là gì?",
    "76",
    "125",
    "Đọc số thứ hai."
   ],
   [
    "Cảm thấy khỏe có loại trừ tăng huyết áp?",
    "Không",
    "Có",
    "Bệnh có thể không có triệu chứng."
   ],
   [
    "Muốn biết huyết áp nên làm gì?",
    "Đo đúng cách",
    "Đoán qua vị giác",
    "Cảm giác không thay cho phép đo."
   ],
   [
    "Tăng huyết áp kéo dài có thể ảnh hưởng đâu?",
    "Tim, não và thận",
    "Chỉ ở tim",
    "Nhiều cơ quan có thể bị tổn thương."
   ],
   [
    "Một số đo trong trò chơi có chẩn đoán được bệnh?",
    "Không",
    "Có",
    "Ví dụ trong bài chỉ để học cách đọc."
   ],
   [
    "Muối ăn có chứa gì?",
    "Natri",
    "Chất xơ",
    "Natri là một thành phần của muối."
   ],
   [
    "Ngoài muối hạt, đâu có thể góp natri?",
    "Nước mắm",
    "Đường tinh khiết",
    "Nước chấm cũng có thể chứa nhiều natri."
   ],
   [
    "Mì gói có thể lấy natri từ đâu?",
    "Vắt mì và gói nêm",
    "Chỉ nước đun",
    "Cần xem cả nhãn sản phẩm."
   ],
   [
    "Thực phẩm không thấy hạt muối có natri không?",
    "Vẫn có thể có",
    "Chắc chắn không",
    "Natri có thể đã được thêm khi chế biến."
   ],
   [
    "Khi so sánh hai chai xốt, tìm dòng nào?",
    "Natri",
    "Năng lượng",
    "Hai thông tin này đo những đại lượng khác nhau."
   ],
   [
    "Một gam muối có phải một gam natri?",
    "Không",
    "Có",
    "Muối còn có thành phần khác ngoài natri."
   ],
   [
    "Nhãn 120 mg mỗi phần. Dùng hai phần?",
    "240 mg",
    "120 mg",
    "Nhân lượng mỗi phần với hai."
   ],
   [
    "Nhãn 400 mg mỗi 100 g. Dùng 50 g?",
    "200 mg",
    "400 mg",
    "50 g bằng nửa lượng tham chiếu."
   ],
   [
    "Xốt A 90 mg mỗi thìa, B 140 mg. Dùng một thìa nào ít hơn?",
    "A",
    "B",
    "Cùng một thìa thì 90 nhỏ hơn 140."
   ],
   [
    "Dùng hai thìa A 90 mg hay một thìa B 140 mg để có ít natri hơn?",
    "Một thìa B",
    "Hai thìa A",
    "Hai thìa A có 180 mg."
   ],
   [
    "Một gói 3 phần, 100 mg mỗi phần. Cả gói?",
    "300 mg",
    "100 mg",
    "Tổng cả gói bằng ba lần mỗi phần."
   ],
   [
    "Hai thìa xốt có 260 mg. Một thìa cùng cỡ?",
    "130 mg",
    "520 mg",
    "Chia lượng của hai thìa cho hai."
   ],
   [
    "Giảm 300 mg xuống 180 mg là bớt bao nhiêu?",
    "120 mg",
    "180 mg",
    "Lấy lượng ban đầu trừ lượng mới."
   ],
   [
    "Muốn giảm nước mắm mà giữ mùi thơm?",
    "Thêm rau thơm tươi",
    "Thêm cùng lượng nước mắm",
    "Rau thơm tạo mùi mà không cần nêm thêm xốt."
   ],
   [
    "Nhãn ghi 500 mg mỗi 100 g. Dùng 20 g?",
    "100 mg",
    "250 mg",
    "20 g bằng một phần năm của 100 g."
   ],
   [
    "Canh 250 mg và món xào 300 mg. Tổng?",
    "550 mg",
    "300 mg",
    "Tổng gồm cả hai món."
   ],
   [
    "Nước chấm thêm 80 mg vào bữa 500 mg. Tổng mới?",
    "580 mg",
    "420 mg",
    "Nước chấm dùng thêm cũng cần tính."
   ],
   [
    "Nhãn đã tính gói nêm. Cần cộng lại chính gói đó?",
    "Không",
    "Có",
    "Mỗi thành phần chỉ tính một lần."
   ],
   [
    "Nồi canh 800 mg chia đều bốn phần. Một phần?",
    "200 mg",
    "400 mg",
    "800 chia bốn bằng 200."
   ],
   [
    "Giảm xốt nhưng tăng đồ chế biến sẵn. Tổng chắc chắn giảm?",
    "Cần tính lại",
    "Chắc chắn giảm",
    "Nguồn natri khác có thể tăng."
   ],
   [
    "Hai bữa cho số người khác nhau. So thế nào?",
    "Quy về cùng số suất",
    "Chỉ so cả nồi",
    "Cần cùng cơ sở so sánh."
   ],
   [
    "Bà Mai thấy khỏe sau bữa ăn. Có tự ngưng thuốc?",
    "Không tự ngưng",
    "Ngưng ngay",
    "Thay đổi thuốc cần theo hướng dẫn của bác sĩ."
   ]
  ]
 },
 "tim_mach": {
  "id": "tim_mach",
  "title": "Tim mạch",
  "art": "cert_cardio",
  "intro": "“Bà thích món rau xào bơ. Mình thử đổi cách nấu rồi so sánh hai phần rau nhé!”",
  "refs": [
   [
    "NHLBI về xơ vữa",
    "https://www.nhlbi.nih.gov/health/atherosclerosis"
   ],
   [
    "CDC về LDL và HDL",
    "https://www.cdc.gov/cholesterol/about/ldl-and-hdl-cholesterol-and-triglycerides.html"
   ],
   [
    "AHA về các loại chất béo",
    "https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats/the-facts-on-fats"
   ]
  ],
  "titles": [
   "Đường đi của máu",
   "Mảng xơ vữa",
   "LDL và HDL",
   "Nhận biết chất béo",
   "Đổi cách nấu",
   "Thực đơn của bà Dịu Dàng"
  ],
  "qs": [
   [
    "Tim có vai trò gì trong tuần hoàn?",
    "Bơm máu",
    "Lọc thức ăn",
    "Tim co để đẩy máu đi."
   ],
   [
    "Động mạch dẫn máu theo hướng nào?",
    "Rời tim",
    "Trở về tim",
    "Tên gọi dựa vào hướng dòng máu."
   ],
   [
    "Máu đến mô giúp vận chuyển gì?",
    "Oxy và dưỡng chất",
    "Chỉ chất béo",
    "Mô cần oxy và dinh dưỡng để hoạt động."
   ],
   [
    "Mảng xơ vữa hình thành ở đâu?",
    "Thành động mạch",
    "Trong dạ dày",
    "Mảng tích tụ trong thành động mạch."
   ],
   [
    "Mảng lớn dần có thể làm gì?",
    "Thu hẹp lòng mạch",
    "Luôn mở rộng lòng mạch",
    "Khoảng trống cho máu đi qua có thể giảm."
   ],
   [
    "Xơ vữa thường hình thành thế nào?",
    "Dần theo thời gian",
    "Ngay khi nuốt dầu",
    "Quá trình này diễn ra lâu dài."
   ],
   [
    "Mảng xơ vữa có phải lớp dầu ăn vừa nuốt?",
    "Không",
    "Có",
    "Mảng chứa nhiều thành phần trong đó có cholesterol."
   ],
   [
    "Giảm dòng máu ở động mạch nuôi tim ảnh hưởng gì?",
    "Oxy đến cơ tim",
    "Chỉ vị giác",
    "Cơ tim phụ thuộc nguồn máu nuôi."
   ],
   [
    "LDL và HDL là gì?",
    "Hạt vận chuyển lipid",
    "Hai loại dầu nấu",
    "Chúng mang cholesterol trong máu."
   ],
   [
    "LDL cao liên quan điều gì?",
    "Tăng nguy cơ xơ vữa",
    "Ngăn mọi mảng bám",
    "LDL cao góp phần tích tụ cholesterol ở thành mạch."
   ],
   [
    "HDL đưa một phần cholesterol về đâu?",
    "Gan",
    "Dạ dày",
    "HDL tham gia vận chuyển về gan."
   ],
   [
    "HDL cao có xóa hết nguy cơ từ LDL cao?",
    "Không",
    "Có",
    "Cần đánh giá nhiều yếu tố nguy cơ."
   ],
   [
    "Muốn biết LDL của khách cần gì?",
    "Xét nghiệm phù hợp",
    "Đọc nhãn món",
    "Nhãn thực phẩm không đo mỡ máu."
   ],
   [
    "Dầu ô liu giàu nhóm chất béo nào?",
    "Không bão hòa",
    "Chất béo chuyển hóa",
    "Đây là một nguồn chất béo không bão hòa."
   ],
   [
    "Bơ động vật thường chứa nhiều loại nào?",
    "Bão hòa",
    "Chất xơ",
    "Bơ động vật giàu chất béo bão hòa."
   ],
   [
    "Nhãn 10 g béo, trong đó 3 g bão hòa. Lượng bão hòa?",
    "3 g",
    "10 g",
    "Phần bão hòa nằm trong tổng chất béo."
   ],
   [
    "Mọi dầu thực vật đều ít béo bão hòa?",
    "Không",
    "Có",
    "Dầu dừa là một ngoại lệ."
   ],
   [
    "Đổi một phần bơ sang dầu ô liu nhằm mục tiêu gì?",
    "Thay bớt chất béo bão hòa",
    "Loại toàn bộ chất béo",
    "Dầu vẫn là nguồn chất béo."
   ],
   [
    "So hai cách nấu nên giữ gì giống nhau?",
    "Số suất và lượng nguyên liệu nền",
    "Màu bát",
    "Giữ điều kiện giống nhau giúp so sánh."
   ],
   [
    "Hai phần mỗi phần 2 g bão hòa. Tổng?",
    "4 g",
    "2 g",
    "Nhân lượng mỗi phần với hai."
   ],
   [
    "Giảm từ 6 g xuống 2 g bão hòa. Chênh lệch?",
    "4 g",
    "8 g",
    "Lấy sáu trừ hai."
   ],
   [
    "Xốt có 5 g bão hòa chia đều hai suất. Mỗi suất?",
    "2,5 g",
    "5 g",
    "Chia lượng xốt cho hai."
   ],
   [
    "Chưa biết lượng dầu dùng. Có tính chính xác lượng béo thêm?",
    "Chưa thể",
    "Có",
    "Cần cả loại và lượng dầu."
   ],
   [
    "Muốn giảm bơ trong món rau, chọn cách nào?",
    "Hấp rồi thêm rau thơm",
    "Rưới thêm bơ",
    "Hấp không cần thêm bơ."
   ],
   [
    "Cùng số suất, A 3 g và B 6 g bão hòa. Chọn món ít hơn?",
    "A",
    "B",
    "Ba nhỏ hơn sáu."
   ],
   [
    "Bổ sung chất xơ bằng món nào?",
    "Rau và đậu",
    "Bơ động vật",
    "Rau và đậu cung cấp chất xơ."
   ],
   [
    "Món chính 4 g và món kèm 1 g bão hòa. Cả bữa?",
    "5 g",
    "4 g",
    "Tính cả phần ăn kèm."
   ],
   [
    "Bữa có ít chất béo bão hòa hơn cho biết LDL giảm bao nhiêu?",
    "Không thể suy ra",
    "Giảm đúng số gam đã bớt",
    "Chỉ số máu không quy đổi trực tiếp từ một bữa."
   ],
   [
    "Thay món chính, giữ món kèm. So sánh gì?",
    "Tổng bữa trên mỗi suất",
    "Chỉ giá món",
    "Dùng cùng khẩu phần và xem cả bữa."
   ],
   [
    "Mâm cơm cân đối cần bỏ mọi chất béo?",
    "Không",
    "Có",
    "Có thể ưu tiên nguồn không bão hòa và thêm rau."
   ]
  ]
 }
}

// Cards are revealed individually. Tasks use the displayed quantities, not medical cutoffs.
const studyCards={
 gout:[
 ['Urat|Khi cơ thể phân giải purin, axit uric được tạo thành. Trong máu, chất này chủ yếu ở dạng urat.','Tinh thể|Urat cao kéo dài có thể tạo tinh thể hình kim trong khớp. Có người urat cao mà chưa có triệu chứng.','Viêm|Hệ miễn dịch phản ứng với tinh thể, khiến khớp có thể sưng và đau.'],
 ['Lên cơn|Khớp có thể đột ngột đau, nóng và sưng. Ngón chân cái là vị trí thường gặp.','Giữa hai cơn|Cơn đau có thể dịu dù tinh thể vẫn còn. Không tự ngừng điều trị khi hết đau.','Hạt tophi|Urat tích tụ lâu ngày có thể tạo nốt dưới da và làm tổn thương khớp.'],
 ['Nguồn purin|Cơ thể đổi mới tế bào mỗi ngày. Purin đến từ cả tế bào và thực phẩm.','Tạo urat|Purin được phân giải thành axit uric. Lượng purin trong món không phải kết quả xét nghiệm máu.','Đào thải|Thận giúp thải urat qua nước tiểu. Nếu đào thải giảm, urat có thể tích tụ.'],
 ['Đọc theo suất|80 mg purin mỗi suất nghĩa là ăn nửa suất đồng nhất sẽ nhận khoảng 40 mg.','So hai giỏ|Nhân lượng mỗi phần với số phần thực ăn. Đổi cỡ phần có thể đảo ngược kết quả so sánh.','Kiểm tra dữ liệu|Khi thiếu số liệu, đừng tự điền 0. Điểm món trong game không dự đoán cơn gút.'],
 ['Cân đối|Xem cả món chính, rau, món kèm và đồ uống. Không loại cả nhóm thực phẩm chỉ dựa vào một con số.','Đồ uống|Uống nhiều rượu bia có thể làm nặng triệu chứng. Có thể gợi ý nước lọc thay cho bia.','Giới hạn|Chưa đủ bằng chứng cho thấy một chế độ ăn cụ thể ngăn được cơn gút. Ăn uống không thay thuốc.']
 ],
 huyet_ap:[
 ['Tim co|Máu được đẩy vào động mạch. Áp lực khi tim co gọi là huyết áp tâm thu, ghi ở trên.','Tim giãn|Áp lực giữa hai nhịp là huyết áp tâm trương, ghi ở dưới.','Đọc số|Ví dụ 128/78 mmHg có tâm thu 128 và tâm trương 78. Một ví dụ không dùng để chẩn đoán.'],
 ['Tim|Áp lực cao kéo dài khiến tim phải làm việc nhiều hơn. Không tự ngừng thuốc khi thấy khỏe.','Não|Tổn thương mạch máu não làm tăng nguy cơ đột quỵ.','Thận|Mạch máu nhỏ ở thận cũng có thể bị tổn thương. Tăng huyết áp thường âm thầm nên cần đo đúng cách.'],
 ['Muối hạt|Muối ăn chứa natri và clorua. Một gam muối không tương đương một gam natri.','Nước chấm|Nước mắm và xốt có thể góp natri dù không thấy hạt muối. Tìm dòng natri trên nhãn.','Đồ đóng gói|Kiểm tra vắt mì và gói nêm. Nếu nhãn tính trọn gói thì không cộng bột nêm lần nữa.'],
 ['Theo phần|Hai thìa xốt có 90 mg natri mỗi thìa sẽ góp 180 mg. Đọc cả cỡ thìa.','Theo 100 g|Lấy mg trên 100 g nhân số gam sử dụng rồi chia 100. Ví dụ 400 mg × 50 / 100 = 200 mg.','Nêm thơm|Thử giảm lượng xốt, thêm gừng hoặc rau thơm tươi để giữ hương vị.'],
 ['Cả mâm|Cộng lượng natri từ các món và nước chấm dùng thêm. Chỉ tính một lần cho mỗi thành phần.','Theo người|Nồi canh 800 mg chia đều bốn người là 200 mg mỗi người.','Đổi món|So sánh trên cùng số suất. Thêm đồ chế biến sẵn có thể làm tăng tổng natri dù đã bớt xốt.']
 ],
 tim_mach:[
 ['Tim|Mỗi nhịp co bóp đẩy máu đi. Máu mang oxy và chất dinh dưỡng đến mô.','Động mạch|Đường đi từ tim ra các cơ quan. Động mạch vành cung cấp máu cho chính cơ tim.','Tĩnh mạch|Máu từ các mô trở về tim qua tĩnh mạch.'],
 ['Thành mạch|Cholesterol và nhiều thành phần khác có thể tích tụ trong thành động mạch.','Mảng lớn dần|Lòng mạch có thể hẹp lại theo thời gian. Dầu ăn không bám trực tiếp thành một lớp trong mạch.','Biến chứng|Dòng máu bị cản trở làm giảm oxy đến mô. Tắc mạch nuôi tim có thể gây nhồi máu cơ tim.'],
 ['LDL|Lipoprotein tỷ trọng thấp vận chuyển cholesterol tới mô. LDL cao góp phần hình thành mảng xơ vữa.','HDL|Lipoprotein tỷ trọng cao mang một phần cholesterol về gan. HDL cao không xóa hết nguy cơ từ LDL cao.','Xét nghiệm|Cần xem nhiều yếu tố để đánh giá nguy cơ. Không suy ra LDL máu từ nhãn thực phẩm.'],
 ['Bão hòa|Bơ động vật và dầu dừa giàu chất béo bão hòa. Đây là một phần của tổng chất béo trên nhãn.','Không bão hòa|Dầu ô liu giàu chất béo không bão hòa. Có thể dùng để thay một phần bơ.','Thay thế|Đổi nguồn chất béo thay vì loại bỏ tất cả. So sánh trên cùng lượng dùng.'],
 ['Cùng số suất|Giữ lượng rau và số suất như nhau khi so hai cách nấu.','Lượng thêm|Cần biết loại và lượng dầu. Một phần có 3 g chất béo bão hòa thì hai phần có 6 g.','Cách nấu|Hấp rau với rau thơm là một cách giảm lượng bơ thêm vào. Tính cả phần xốt sau nấu.'],
 ['Món chính|Xem chất béo bão hòa mỗi phần thay vì chỉ nhìn tên món.','Món kèm|Rau và đậu cung cấp chất xơ. Cộng cả chất béo bão hòa của món kèm khi tính tổng bữa.','Thói quen|Một bữa không dự báo được mức thay đổi LDL. Hướng tới những thay đổi có thể duy trì lâu dài.']
 ]
}
// The first screens are exploratory. Only the penultimate stage contains a game.
const academyBoards={
 gout:{
  intro:['Từ urat đến tinh thể','Khi khớp đau rồi dịu lại','Thử chia một bữa ăn'],
  art:[['gout_urate','gout_crystals','gout_inflammation'],['flare','gout_foot','gout_tophi'],['gout_cells','gout_urate','medical_kidney'],['portion_plate','gout_soft_tofu','map_c3'],['gout_veg_stew','water','gout_soft_tofu']],
  topic:['Vì sao khớp có thể sưng đau?','Điều gì thay đổi giữa hai cơn?','Từ purin đến quá trình đào thải','Một món, hai cỡ phần','Cùng ông chọn bữa ăn'],
  tags:[['Urat hòa tan','Tinh thể hình kim','Mô quanh khớp viêm'],['Gốc ngón chân cái','Cơn đau đã dịu','Nốt dưới da'],['Tế bào và thức ăn','Purin → axit uric','Thận giúp đào thải']],
  flow:[true,false,true],
  summary:['Quan sát tinh thể và phản ứng viêm.','Tìm hiểu cách cơ thể tạo và thải urat.','Chia khẩu phần rồi thử so hai giỏ hàng.'],
  demo:{name:'Purin',unit:'mg',step:.5,max:2,per:'suất',values:[80,55],labels:['Giỏ A','Giỏ B'],images:['gout_soft_tofu','gout_veg_stew'],hint:'Kéo về nửa suất để xem 80 mg còn bao nhiêu.',tip:'Khi chia đều cùng một món, nửa suất có một nửa lượng purin.',game:'Đi chợ cùng ông An Khang',ask:'Chọn giỏ có tổng lượng purin thấp hơn.'},
  meal:[['gout_veg_stew','Rau củ hầm','Thêm món rau để bữa ăn đa dạng.'],['gout_soft_tofu','Đậu mềm','Cân nhắc lượng ăn của cả bữa.'],['water','Nước lọc','Ông có thể chọn nước lọc thay bia.']]
 },
 huyet_ap:{
  intro:['Hai số trên máy đo','Natri trong căn bếp','Một thìa hay hai thìa?'],
  art:[['systole','bp_relax','meter'],['bp_contract','medical_brain','medical_kidney'],['salt','fish_sauce','bp_noodle_pack'],['bp_spoon','fish_sauce','map_c3'],['bp_herb_fish','bp_greens_soup','fish_sauce']],
  topic:['Đọc huyết áp theo nhịp tim','Những cơ quan cần được bảo vệ','Không chỉ lọ muối mới chứa natri','Đong nước chấm theo thìa','Bữa cơm của bà Mai'],
  tags:[['Tâm thu · số trên','Tâm trương · số dưới','Đơn vị mmHg'],['Tim','Não','Thận'],['Muối ăn','Nước chấm','Thực phẩm đóng gói']],
  flow:[false,false,false],
  summary:['Phân biệt số trên và số dưới của máy đo.','Tìm dòng natri và cỡ phần trên nhãn.','Thử nêm xốt cho bữa cơm của bà Mai.'],
  demo:{name:'Natri',unit:'mg',step:1,max:3,per:'thìa',values:[90,140],labels:['Xốt A','Xốt B'],images:['fish_sauce','fish_sauce'],hint:'Tăng xốt A từ một lên hai thìa. So với một thìa xốt B nhé!',tip:'Hai thìa A có 180 mg, nhiều hơn một thìa B có 140 mg.',game:'Bếp nêm của bà Mai',ask:'Nêm thử rồi chọn bên có tổng lượng natri thấp hơn.'},
  meal:[['bp_herb_fish','Cá thảo mộc','Món chính cũng góp natri.'],['bp_greens_soup','Canh cải','Tính phần canh của một người.'],['fish_sauce','Nước chấm','Chỉ cộng phần nước chấm dùng thêm.']]
 },
 tim_mach:{
  intro:['Dòng máu đi nuôi cơ thể','Bên trong thành động mạch','Thay đổi cách nấu'],
  art:[['cardio_loop','cardio_loop','cardio_loop'],['artery_clear','artery_plaque','artery_narrow'],['lipid_ldl','lipid_hdl','medical_liver'],['cardio_butter','cardio_olive','swap'],['veg_steamed','veg_butter','cardio_butter'],['cardio_fish','cardio_tofu','veg_steamed']],
  topic:['Theo dấu một vòng tuần hoàn','Từ thành mạch đến lòng mạch','Cholesterol đi đâu?','Đọc thành phần chất béo','Cùng rau củ, khác cách nấu','Bữa ăn của bà Dịu Dàng'],
  tags:[['Tim bơm máu','Đi tới mô','Trở về tim'],['Lòng mạch rộng','Mảng trong thành mạch','Khoảng cho máu đi qua hẹp hơn'],['Hạt LDL','Hạt HDL','Gan'],['Bơ động vật','Dầu ô liu','Thay một phần bơ']],
  flow:[true,true,false,false],
  summary:['Theo dòng máu từ tim đến mô và trở về.','So sánh ba lát cắt động mạch, tìm hiểu LDL và HDL.','Đổi cách chế biến món rau rồi so sánh hai phần ăn.'],
  demo:{name:'Chất béo bão hòa',unit:'g',step:1,max:4,per:'suất',values:[2,5],labels:['A · Hấp kèm xốt','B · Xào bơ'],images:['veg_steamed','veg_butter'],hint:'Giữ cùng số suất và so sánh hai cách chế biến.',tip:'Số liệu tính cả phần xốt hoặc bơ. Khi đổi số suất, hãy so lại tổng lượng.',game:'Bếp thử của bà Dịu Dàng',ask:'Chọn phần có tổng chất béo bão hòa thấp hơn.'},
  meal:[['cardio_fish','Cá hấp','Xem cả chất béo bão hòa trong phần ăn.'],['cardio_tofu','Đậu om cà','Đậu góp thêm chất xơ.'],['veg_steamed','Rau hấp','Thêm rau để bữa ăn đa dạng.']]
 }
}
