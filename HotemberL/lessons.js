// Each exam row contains prompt, correct answer, distractor and explanation.
const EXTRA_COURSES={
 "gout": {
  "id": "gout",
  "title": "Gút",
  "art": "cert_gout",
  "intro": "“Ông thích bò xào rau lắm. Bị gút rồi, ông có phải bỏ cả món này không cháu?”",
  "refs": [
   [
    "Mayo Clinic · Thịt đỏ, rau và bia",
    "https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/gout-diet/art-20048524"
   ],
   [
    "West Suffolk NHS · Chọn nguồn đạm",
    "https://www.wsh.nhs.uk/CMS-Documents/Patient-leaflets/NutritionandDieteticService/6753-1-Gout-and-diet.pdf"
   ],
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
   "Bò xào rau",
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
    "Băm nhỏ thịt bò rồi ăn hết, lượng purin có giảm?",
    "Không",
    "Giảm một nửa",
    "Băm nhỏ không làm giảm lượng thịt thực ăn."
   ],
   [
    "Muốn bớt thịt đỏ trong món bò xào rau?",
    "Bớt bò, giữ rau",
    "Bớt rau, giữ bò",
    "Thịt bò là phần thịt đỏ trong món này."
   ],
   [
    "So hai món theo 100 g, cần biết thêm gì?",
    "Khối lượng thực ăn",
    "Giá bán",
    "Khẩu phần quyết định tổng lượng."
   ],
   [
    "Nguồn đạm nào ít purin để thay bò?",
    "Trứng gà",
    "Bò băm",
    "Trứng cung cấp đạm nhưng ít purin."
   ],
   [
    "Có cần bỏ rau chỉ vì rau có purin?",
    "Không",
    "Bỏ hết rau",
    "Có thể giữ rau trong bữa ăn cân đối."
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
    "Món nào bổ sung đạm thực vật cho bữa rau hầm?",
    "Đậu phụ",
    "Trứng gà",
    "Đậu phụ làm từ đậu nành. Trứng là đạm động vật."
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
    "AHA về cách đọc huyết áp",
    "https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings"
   ],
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
   "Nêm nhạt vẫn ngon",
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
    "Muốn biết nước mắm chứa bao nhiêu natri, xem dòng nào trên nhãn?",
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
    "Bà Mai đã ướp cá với nước mắm. Trước khi thêm muối, nên làm gì?",
    "Nếm cá sau khi nấu chín",
    "Nêm thêm ngay",
    "Nước mắm đã góp natri vào món cá."
   ],
   [
    "Nêm cả muối, hạt nêm và nước mắm. Natri đến từ đâu?",
    "Cả ba gia vị",
    "Chỉ từ muối",
    "Nhiều gia vị cùng chứa natri dù hình dạng khác nhau."
   ],
   [
    "Một gói 3 phần, 100 mg mỗi phần. Cả gói?",
    "300 mg",
    "100 mg",
    "Tổng cả gói bằng ba lần mỗi phần."
   ],
   [
    "Canh đã vừa miệng. Làm sao tránh thêm natri khi ăn?",
    "Nếm trước khi chấm",
    "Chấm mọi miếng rau",
    "Nước chấm dùng thêm cũng góp natri."
   ],
   [
    "Vì sao nên giảm ăn mặn khi bị tăng huyết áp?",
    "Ăn nhiều natri có thể làm tăng huyết áp",
    "Vì muối làm mất chất xơ",
    "Giảm natri có thể giúp kiểm soát huyết áp."
   ],
   [
    "Muốn giảm nước mắm mà giữ mùi thơm?",
    "Thêm rau thơm tươi",
    "Thêm cùng lượng nước mắm",
    "Rau thơm tạo mùi mà không cần nêm thêm xốt."
   ],
   [
    "Khi muốn nêm nhạt dần, dùng thìa để làm gì?",
    "Theo dõi lượng nước mắm",
    "Đo huyết áp",
    "Đong gia vị giúp biết mình đã dùng bao nhiêu."
   ],
   [
    "Muốn canh thơm hơn mà ít thêm natri, nên dùng gì?",
    "Gừng tươi",
    "Hạt nêm",
    "Gừng tạo hương thơm mà không cần nêm thêm muối."
   ],
   [
    "Pha loãng nước mắm rồi dùng hết, natri có giảm?",
    "Không",
    "Có",
    "Thêm nước làm nhạt vị nhưng vẫn giữ tổng lượng natri ban đầu."
   ],
   [
    "Nhãn đã tính gói nêm. Cần cộng lại chính gói đó?",
    "Không",
    "Có",
    "Mỗi thành phần chỉ tính một lần."
   ],
   [
    "Khi ăn mì gói, có thể giảm natri bằng cách nào?",
    "Dùng bớt gói nêm",
    "Thêm nước rồi uống hết",
    "Bớt gói nêm giúp giảm phần natri từ gia vị."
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
  "intro": "“Bà thích món rau xào bơ. Bà có thể nấu thế nào để bớt chất béo bão hòa mà rau vẫn ngon?”",
  "refs": [
   [
    "NHLBI về đường đi của máu",
    "https://www.nhlbi.nih.gov/health/heart/blood-flow"
   ],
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
    "Rau hấp rưới bơ có chất béo bão hòa từ đâu?",
    "Bơ rưới sau khi hấp",
    "Hơi nước",
    "Cần nhìn cả phần gia vị thêm sau khi nấu."
   ],
   [
    "Ăn nhiều chất béo bão hòa thường xuyên có thể ảnh hưởng gì?",
    "Làm tăng LDL",
    "Làm tan mảng xơ vữa",
    "LDL cao góp phần hình thành mảng xơ vữa."
   ],
   [
    "Đã xào rau với bơ, thêm dầu ô liu có làm mất phần bơ?",
    "Không",
    "Có",
    "Muốn giảm bơ, hãy thay bớt bơ ngay khi nấu."
   ],
   [
    "Rau hấp và rau xào đều có thể cung cấp gì?",
    "Chất xơ",
    "Chỉ chất béo",
    "Rau là nguồn chất xơ trong cả hai cách nấu."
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
    "Thói quen nào giúp giảm chất béo bão hòa trong món rau?",
    "Dùng dầu ô liu thay bớt bơ",
    "Thêm bơ sau khi xào",
    "Dầu ô liu giàu chất béo không bão hòa."
   ],
   [
    "Bổ sung chất xơ bằng món nào?",
    "Rau và đậu",
    "Bơ động vật",
    "Rau và đậu cung cấp chất xơ."
   ],
   [
    "Muốn biết LDL có thay đổi sau một thời gian ăn uống, cần gì?",
    "Xét nghiệm máu",
    "Đếm số món hấp",
    "Nhãn món ăn không cho biết LDL trong máu."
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

// Each illustration has a short tab label, a question and two reading paragraphs.
const studyCards={
 gout:[
  [
   ["Urat","Urat trong máu từ đâu mà có?","Mỗi ngày, cơ thể phân giải purin có trong tế bào và thức ăn. Quá trình này tạo ra axit uric. Trong máu, chất này chủ yếu tồn tại dưới dạng gọi là urat.","Bình thường, urat hòa tan trong máu. Vậy điều gì xảy ra khi lượng urat tích lại quá nhiều?"],
   ["Tinh thể","Vì sao trong khớp lại có tinh thể hình kim?","Khi urat trong máu cao kéo dài, một phần urat có thể kết thành những tinh thể nhỏ hình kim ở khớp. Bạn thử nhìn những vệt xanh trong vòng tròn trên hình nhé. Đó là nơi các tinh thể tích lại.","Quá trình này có thể diễn ra âm thầm. Vì vậy, có người có urat cao mà chưa từng thấy đau khớp."],
   ["Viêm","Vì sao khớp có thể đau dữ dội chỉ sau một đêm?","Khi hệ miễn dịch phản ứng với các tinh thể urat, tế bào bảo vệ cơ thể tập trung tới khớp và gây ra phản ứng viêm. Bạn hãy nhìn vùng sưng đỏ quanh khớp trong hình.","Chính phản ứng viêm này khiến khớp nóng, sưng và rất nhạy cảm. Đôi khi chỉ cần chăn chạm nhẹ vào ngón chân cũng thấy đau."]
  ],
  [
   ["Lên cơn","Một cơn gút thường bắt đầu thế nào?","Hãy nhìn chỗ nối giữa ngón chân cái và bàn chân. Đây là vị trí cơn gút thường xuất hiện. Khớp có thể đau đột ngột, nóng và sưng lên trong vài giờ.","Gút cũng có thể xảy ra ở cổ chân hoặc đầu gối. Chỉ nhìn vị trí đau thì chưa thể biết chắc nguyên nhân."],
   ["Giữa hai cơn","Hết đau rồi, tinh thể có còn trong khớp không?","Có thể vẫn còn. Khi phản ứng viêm lắng xuống, ông An Khang lại đi đứng dễ chịu dù tinh thể urat có thể vẫn nằm trong khớp.","Đó là lý do cơn đau có thể quay lại. Nếu đang dùng thuốc theo đơn, ông nên trao đổi với bác sĩ trước khi thay đổi cách dùng."],
   ["Hạt tophi","Cục nổi dưới da trong hình là gì?","Khi nhiều tinh thể urat tích tụ lâu ngày, chúng có thể tạo thành một cục chắc dưới da, gọi là hạt tophi. Bạn có thể gặp hạt này quanh ngón tay, ngón chân hoặc khuỷu tay.","Hạt có thể ít đau nhưng vẫn cản trở vận động và làm tổn thương khớp. Bác sĩ có thể khám để xác định đó có phải hạt tophi hay không."]
  ],
  [
   ["Nguồn purin","Vì sao ăn ít thịt mà cơ thể vẫn có purin?","Purin là thành phần tự nhiên của tế bào. Khi cơ thể thay thế tế bào cũ, purin được giải phóng và phân giải. Thức ăn như thịt, cá cũng cung cấp thêm purin.","Vì vậy, thay đổi bữa ăn chỉ tác động được một phần lượng purin mà cơ thể xử lý mỗi ngày."],
   ["Tạo urat","Nhìn món ăn có đoán được chỉ số axit uric không?","Khi phân giải purin, cơ thể tạo ra axit uric. Lượng còn lại trong máu tùy vào cả lượng cơ thể tạo ra lẫn lượng thải đi.","Hai người ăn cùng một món vẫn có thể có kết quả khác nhau. Muốn biết chỉ số của mình, cần xét nghiệm máu."],
   ["Đào thải","Thận giúp đưa urat ra ngoài như thế nào?","Máu đi qua những bộ lọc nhỏ trong thận. Thận đưa một phần urat trở lại máu và thải một phần theo nước tiểu.","Nếu lượng thải ra ít hơn lượng cơ thể tạo ra trong thời gian dài, urat sẽ tích lại. Điều đó giúp giải thích vì sao người ăn ít thịt vẫn có thể bị gút."]
  ],
  [
   ["Thịt bò","Ông An Khang còn ăn bò xào được không?","Ông có thể bắt đầu bằng việc giảm phần thịt đỏ. Chẳng hạn, chia phần bò thường dùng làm đôi và để dành một nửa cho bữa khác.","Như vậy, lượng purin từ thịt bò trong bữa này giảm một nửa. Chỉ thái thịt nhỏ hơn rồi ăn hết thì lượng thịt vẫn như cũ."],
   ["Rau cải","Rau cũng có purin, sao mình vẫn giữ rau?","Một số loại rau có chứa purin. Tuy vậy, các nghiên cứu chưa cho thấy ăn rau giàu purin làm tăng nguy cơ mắc gút.","Với món bò xào, ông có thể giữ phần rau cải khi bớt thịt. Rau giúp món ăn có thêm chất xơ và vẫn đầy đặn."],
   ["Trứng","Bớt thịt rồi, mình lấy đạm từ đâu?","Trứng là một ví dụ dễ nhớ. Trứng cung cấp chất đạm nhưng chứa ít purin. Vì vậy, một món giàu đạm chưa chắc đã có nhiều purin.","Hôm muốn đổi vị, ông có thể xào rau với trứng. Nếu thích đạm thực vật, ông có thể dùng đậu phụ."]
  ],
  [
   ["Rau củ hầm","Chỉ ăn rau để tránh cơn gút có được không?","Rau củ giúp bữa ăn có thêm chất xơ và nhiều hương vị. Nếu chỉ ăn rau vì sợ purin, ông có thể bỏ lỡ những nguồn đạm phù hợp.","Mình thử ghép bát rau hầm với đậu phụ hoặc trứng nhé. Như vậy ông vẫn có món đạm mà không cần thêm thịt đỏ."],
   ["Đậu phụ","Vì sao lại chọn đậu phụ cho bữa này?","Đậu phụ làm từ đậu nành, cung cấp đạm thực vật. Dùng đậu phụ thay một phần thịt giúp ông có thêm lựa chọn khi muốn ăn ít thịt đỏ.","Ông có thể cho đậu vào nồi rau củ gần cuối để đậu nóng đều mà vẫn mềm. Chạm nút bên dưới để xem cách đổi món với trứng."],
   ["Nước lọc","Vì sao ông nên cân nhắc đổi bia lấy nước lọc?","Uống bia có thể làm tăng nguy cơ xuất hiện cơn gút. Nếu ông thường uống bia trong bữa tối, thay bằng nước lọc là một thay đổi dễ bắt đầu.","Nước lọc giúp ông giải khát mà không uống thêm cồn. Riêng việc đổi đồ uống chưa thể bảo đảm cơn gút sẽ không quay lại."]
  ]
 ],
 huyet_ap:[
  [
   ["Tim co","Số trên của máy đo cho mình biết điều gì?","Hãy nhìn mũi tên đi ra khỏi tim. Khi tim co, máu được đẩy vào động mạch và tạo áp lực lên thành mạch. Áp lực cao nhất trong nhịp này gọi là huyết áp tâm thu.","Trên máy đo trong hình, số 128 ở trên là huyết áp tâm thu. Bạn có thể nhớ đơn giản là “tim co, nhìn số trên”."],
   ["Tim giãn","Khi tim giãn, vì sao máu vẫn chảy?","Khi tim giãn để nhận thêm máu, thành động mạch đã căng ra ở nhịp trước sẽ đàn hồi trở lại. Nhờ vậy máu vẫn tiếp tục chảy khi tim đang nghỉ giữa hai lần co.","Áp lực thấp nhất lúc này gọi là huyết áp tâm trương. Trong hình, đó là số 78 ở dưới."],
   ["Đọc số","Đọc kết quả 128/78 thế nào cho đúng?","Mình đọc là “128 trên 78”. Số đầu là áp lực lúc tim co, số sau là áp lực khi tim giãn. Ký hiệu mmHg là đơn vị đo áp lực, đọc là milimét thủy ngân.","Huyết áp có thể thay đổi khi vừa vận động hoặc đang căng thẳng. Một lần đo trong ví dụ này chưa đủ để kết luận ai đó bị tăng huyết áp."]
  ],
  [
   ["Tim","Vì sao huyết áp cao khiến tim dễ quá sức?","Để đưa máu vào động mạch, tim phải tạo đủ lực thắng áp lực đang có trong mạch. Khi áp lực này thường xuyên cao, tim phải gắng sức hơn trong từng nhịp.","Lâu ngày, cơ tim có thể dày lên và bơm máu kém hiệu quả. Bà Mai vẫn cần theo dõi huyết áp ngay cả những hôm thấy khỏe."],
   ["Não","Huyết áp liên quan gì đến đột quỵ?","Não cần máu mang oxy đến liên tục. Áp lực cao kéo dài có thể làm tổn thương các mạch máu nuôi não, khiến chúng dễ bị hẹp, tắc hoặc vỡ.","Khi dòng máu bị gián đoạn hay máu chảy vào mô não, đột quỵ có thể xảy ra. Kiểm soát huyết áp giúp giảm nguy cơ này."],
   ["Thận","Vì sao thận cũng chịu ảnh hưởng?","Bên trong thận có rất nhiều cụm mạch máu nhỏ giúp lọc chất thải và nước dư khỏi máu. Huyết áp cao kéo dài có thể làm hỏng các mạch nhỏ ấy.","Khi thận lọc kém, cơ thể có thể giữ lại thêm muối và nước. Điều này lại khiến huyết áp khó kiểm soát hơn."]
  ],
  [
   ["Muối hạt","Muối và natri khác nhau ở điểm nào?","Hạt muối ăn gồm natri và clorua. Trong 1 gam muối có khoảng 400 miligam natri. Vì vậy, con số ghi cho natri trên nhãn chỉ nói đến một phần của muối.","Ăn nhiều natri có thể làm tăng huyết áp. Khi mua thực phẩm, bạn hãy tìm dòng “Natri” hoặc “Sodium” trên nhãn."],
   ["Nước chấm","Không rắc muối thì món ăn đã ít natri chưa?","Muối đã hòa tan trong nước mắm nên mình không nhìn thấy hạt muối. Khi ướp cá rồi lại chấm thêm lúc ăn, cả hai lần đều đưa natri vào bữa cơm.","Khi đọc nhãn chai, hãy xem lượng natri đó tính cho một thìa hay cho 100 ml. Mỗi loại nước chấm có thể ghi theo một lượng khác nhau."],
   ["Mì gói","Bỏ gói nêm có loại hết natri trong mì không?","Ngay trong vắt mì đã có thể có natri. Dùng bớt gói nêm giúp giảm phần natri từ gia vị, nhưng vẫn còn phần có sẵn trong mì.","Hãy xem nhãn tính cho một phần hay cả gói, và có tính kèm gia vị chưa. Nếu đã tính cả gói nêm thì mình không cộng thêm lần nữa."]
  ],
  [
   ["Đong gia vị","Vì sao bà Mai nên rót nước mắm ra thìa?","Khi rót thẳng từ chai vào nồi, bà khó biết mình vừa dùng bao nhiêu. Nếu sau đó còn thêm muối và hạt nêm, natri từ các gia vị này sẽ cộng lại.","Bà có thể đong ra thìa, cho vào từng ít một rồi nếm khi món đã chín. Lần sau, bà sẽ dễ giảm dần lượng nước mắm hơn."],
   ["Ướp cá","Bớt nước mắm thì làm sao để cá vẫn thơm?","Nước mắm dùng lúc ướp đã tạo vị mặn cho cá. Gừng thái sợi và hành lá đặt lên cá khi hấp sẽ giúp món ăn thơm hơn mà không cần thêm muối.","Khi cá chín, thử một miếng cùng gừng và hành. Nếu thấy vừa miệng, bà có thể dọn món ngay mà không cần rưới thêm nước mắm."],
   ["Nếm canh","Pha loãng nước chấm có giúp ăn bớt mặn không?","Thêm nước làm mỗi thìa nước chấm nhạt đi. Nhưng nếu dùng hết cả bát, bà vẫn ăn hết lượng natri có trong phần nước mắm ban đầu.","Với rau đã nấu trong canh, hãy nếm một miếng trước. Nếu rau đã vừa vị, bà có thể ăn ngay hoặc chỉ chấm nhẹ."]
  ],
  [
   ["Cá hấp","Cá đã ướp rồi, có cần thêm nước chấm?","Bà Mai đã dùng nước mắm lúc ướp cá. Khi hấp, gừng và hành giúp cá thơm hơn. Mình thử phần thịt cá cùng một chút gừng trước nhé.","Nếu cá đã vừa miệng, có thể để riêng bát nước chấm. Cách này giúp bà tránh thêm một lượt gia vị mặn vào món đã nêm."],
   ["Canh cải","Canh có vị thanh thì chắc là ít natri nhỉ?","Vị ngọt của rau có thể làm bát canh dễ ăn, nhưng muối, nước mắm và hạt nêm đã cho vào nồi vẫn còn trong nước canh.","Khi nấu, bà có thể dùng một loại gia vị mặn làm chính và nếm lại trước khi thêm loại khác. Khi ăn, nhớ tính cả phần nước canh mình uống."],
   ["Nước chấm","Làm sao để cả nhà cùng ăn mà bà vẫn ăn nhạt?","Nếu rưới nước mắm lên cả đĩa cá, ai ăn cũng nhận thêm phần gia vị đó. Để bát chấm riêng giúp mỗi người tự điều chỉnh theo món.","Bà có thể lấy một ít ra chén nhỏ, nếm cá và rau trước rồi mới quyết định có cần chấm thêm hay không."]
  ]
 ],
 tim_mach:[
  [
   ["Tim","Máu đi đâu sau mỗi lần tim co?","Bạn thử đặt tay lên ngực và cảm nhận một nhịp tim. Nửa phải của tim bơm máu lên phổi để nhận oxy. Máu giàu oxy trở về nửa trái rồi được bơm đi khắp cơ thể.","Nhờ vòng tuần hoàn này, các cơ quan liên tục nhận được oxy để hoạt động."],
   ["Động mạch","Chính trái tim nhận oxy từ đâu?","Động mạch là những mạch đưa máu rời tim. Từ động mạch chủ, máu đi theo nhiều nhánh đến các cơ quan. Có những nhánh nhỏ vòng quanh chính trái tim, gọi là động mạch vành.","Cơ tim cần oxy từ các nhánh này để co bóp. Nếu một nhánh bị tắc, vùng cơ tim mà nó nuôi sẽ thiếu oxy."],
   ["Tĩnh mạch","Sau khi giao oxy cho các cơ quan, máu đi đâu?","Máu đi qua những mạch rất nhỏ gọi là mao mạch, nơi oxy được chuyển cho các mô. Sau đó máu theo tĩnh mạch trở về tim.","Từ tim, máu lại được đưa lên phổi để nhận oxy. Bạn thử lần theo đường đi trên hình để thấy một vòng tuần hoàn khép kín nhé."]
  ],
  [
   ["Thành mạch","Khoảng trống ở giữa hình là gì?","Bạn đang nhìn mặt cắt ngang của một động mạch. Vòng ngoài là thành mạch, còn khoảng ở giữa gọi là lòng mạch. Máu chảy qua khoảng này.","Ở hình đầu, lòng mạch còn rộng. Khi chuyển sang hình tiếp theo, bạn hãy để ý vùng màu vàng xuất hiện ở đâu."],
   ["Mảng xơ vữa","Vùng màu vàng trong thành mạch hình thành thế nào?","Theo thời gian, cholesterol, tế bào viêm và nhiều chất khác có thể tích tụ trong thành động mạch, tạo thành mảng xơ vữa. Khi mảng lớn dần, khoảng trống cho máu đi qua có thể hẹp lại.","Quá trình này diễn ra dần trong thành mạch. Dầu trong một bữa ăn không chảy thẳng vào mạch rồi bám lên thành."],
   ["Hẹp mạch","Vì sao mạch hẹp lại có thể gây nguy hiểm?","Khi lòng mạch hẹp, máu có thể không mang đủ oxy đến cơ quan, nhất là khi cơ quan ấy cần làm việc nhiều hơn. Ví dụ, tim cần thêm oxy lúc bạn leo cầu thang.","Nếu bề mặt mảng xơ vữa nứt vỡ, cục máu đông có thể hình thành và chặn dòng máu. Tắc động mạch nuôi tim có thể gây nhồi máu cơ tim."]
  ],
  [
   ["LDL","Vì sao bác sĩ thường để ý chỉ số LDL?","Cholesterol giúp cơ thể tạo màng tế bào. Để đi trong máu, cholesterol được vận chuyển trong những hạt nhỏ, trong đó có LDL. Các hạt LDL đưa cholesterol tới các mô.","Khi lượng LDL cao, nhiều hạt có thể bị giữ lại trong thành động mạch. Cholesterol tích tụ ở đó góp phần hình thành mảng xơ vữa."],
   ["HDL","HDL cao có bù được LDL cao không?","HDL giúp đưa một phần cholesterol dư từ các mô trở về gan để xử lý. Vì có vai trò này, HDL thường được gọi là cholesterol “tốt”.","HDL chỉ vận chuyển được một phần cholesterol. Vì thế, dù HDL cao, mình vẫn cần quan tâm đến LDL và các yếu tố khác như huyết áp."],
   ["Xét nghiệm","Gan trong hình liên quan gì đến kết quả mỡ máu?","Gan vừa tạo cholesterol vừa giúp loại bớt cholesterol khỏi máu. Vì vậy, chỉ nhìn lượng chất béo trên nhãn món ăn thì chưa thể biết LDL của người ăn.","Xét nghiệm mỡ máu cho biết nhiều chỉ số, gồm LDL, HDL và triglycerid, một loại chất béo khác trong máu. Bác sĩ sẽ xem chúng cùng các yếu tố nguy cơ của từng người."]
  ],
  [
   ["Bão hòa","Vì sao cần nhìn kỹ dòng chất béo bão hòa?","Trong miếng bơ có nhiều loại chất béo. Một phần là chất béo bão hòa. Ăn nhiều loại này thường xuyên có thể làm tăng LDL trong máu.","Trên nhãn, lượng chất béo bão hòa đã nằm trong tổng chất béo. Mình chỉ cần đọc riêng dòng đó, không cộng nó vào tổng lần nữa."],
   ["Không bão hòa","Dầu ô liu khác bơ ở điểm nào?","Cả hai đều cung cấp chất béo, nhưng dầu ô liu có nhiều chất béo không bão hòa. Dùng loại chất béo này thay bớt chất béo bão hòa có thể giúp giảm LDL.","Nguồn gốc thực vật chưa nói hết thành phần của dầu. Chẳng hạn, dầu dừa vẫn chứa nhiều chất béo bão hòa."],
   ["Thay thế","Thêm dầu ô liu vào món có bơ đã đủ chưa?","Giả sử bà Dịu Dàng vẫn dùng nguyên miếng bơ như mọi lần rồi rót thêm dầu ô liu. Phần chất béo bão hòa từ bơ vẫn còn nguyên trong chảo.","Để thay đổi món ăn, bà có thể bớt một phần bơ trước, rồi dùng một ít dầu ô liu thay cho phần vừa bớt."]
  ],
  [
   ["Xào bơ","Chất béo bão hòa trong đĩa rau đến từ đâu?","Bạn thấy miếng bơ nhỏ đang tan trên bông cải không? Bơ phủ lên rau, làm món ăn thơm hơn và cũng đưa thêm chất béo bão hòa vào đĩa.","Nếu món này xuất hiện thường xuyên trong bữa cơm, bà có thể bắt đầu bằng việc dùng ít bơ hơn mà vẫn giữ món rau mình thích."],
   ["Hấp rau","Hấp rau rồi rưới bơ có gì khác?","Khi hấp, hơi nước làm rau chín mà không cần cho bơ vào nồi. Nhưng nếu rưới bơ lên rau lúc dọn món, phần bơ đó vẫn được ăn cùng rau.","Thử hấp rau vừa chín rồi thêm rau thơm hoặc vài giọt chanh. Món rau có thêm hương vị mà vẫn giữ được vị ngọt tự nhiên."],
   ["Đổi dầu","Nếu cả nhà vẫn thích ăn rau xào thì sao?","Bà có thể làm nóng chảo với một ít dầu ô liu rồi cho rau vào xào. Nếu vẫn thích mùi bơ, bà có thể giữ một lượng nhỏ bơ để tạo hương.","Điều quan trọng là lượng bơ thực sự dùng ít đi. Đây là cách đổi nguồn chất béo mà cả nhà vẫn được ăn món xào quen thuộc."]
  ],
  [
   ["Cá hấp","Vì sao bà chọn cá hấp làm món chính?","Cá cung cấp chất đạm. Hấp cá với gừng và rau thơm giúp cá chín mà không cần thêm bơ vào chảo.","Khi dọn món, bà có thể dùng chanh và rau thơm để tạo vị. Nếu thêm xốt kem bơ thì phần xốt cũng góp chất béo bão hòa vào bữa ăn."],
   ["Đậu om cà","Đậu phụ giúp mình đổi món ra sao?","Đậu phụ là nguồn đạm thực vật. Một hôm muốn đổi vị, bà có thể dùng đậu om cà thay cho một món thịt nhiều mỡ.","Đậu đã chiên hay đậu om trực tiếp sẽ có lượng dầu khác nhau. Hãy nhìn cả cách chế biến khi chọn món cho gia đình."],
   ["Rau hấp","Mâm cơm đã có cá và đậu, vì sao cần thêm rau?","Cá và đậu giúp bữa ăn có đạm. Đĩa rau bổ sung chất xơ, đồng thời đem lại màu sắc và độ giòn cho bữa cơm.","Bà có thể đổi các loại rau theo mùa để dễ duy trì thói quen này. Muốn biết LDL thay đổi ra sao theo thời gian, cần dựa vào xét nghiệm máu."]
  ]
 ]
}
// Only courses with rounds include a separate game.
const academyBoards={
 gout:{
  intro:['Từ urat đến tinh thể','Khi khớp đau rồi dịu lại','Đi chợ cùng ông'],
  art:[['gout_urate','gout_crystals','gout_inflammation'],['flare','gout_foot','gout_tophi'],['gout_cells','gout_urate','medical_kidney'],['thit_bo','rau_cai','trung_ga'],['gout_veg_stew','water','gout_soft_tofu']],
  topic:['Vì sao khớp có thể sưng đau?','Điều gì thay đổi giữa hai cơn?','Từ purin đến quá trình đào thải','Bò xào rau, nên bớt gì?','Bữa tối của ông An Khang có gì?'],
  tags:[['Urat hòa tan','Tinh thể hình kim','Mô quanh khớp viêm'],['Gốc ngón chân cái','Cơn đau đã dịu','Nốt dưới da'],['Tế bào và thức ăn','Purin → axit uric','Thận giúp đào thải'],['Thịt bò · Giảm phần thịt đỏ','Rau cải · Giữ lại trong món xào','Trứng · Một cách đổi món']],
  flow:[true,false,true],
  summary:['Quan sát tinh thể và phản ứng viêm.','Tìm hiểu cách cơ thể tạo và thải urat.','Chọn phần thịt, giữ rau và thử đổi món đạm.'],
  demo:{game:'Đi chợ cùng ông An Khang'},
  rounds:[
   {ask:'Ông thích cả hai đĩa bò xào. Để giảm purin từ thịt mà vẫn có rau, ông nên chọn đĩa nào?',choices:[['moreBeef','2 phần bò · 1 phần rau'],['moreGreens','1 phần bò · 2 phần rau']],answer:1,why:'Đĩa thứ hai có một nửa lượng bò so với đĩa đầu. Purin từ bò cũng giảm một nửa, còn rau giúp bổ sung chất xơ.',retry:'Đĩa này có hai phần bò. Mỗi phần bò lớn như nhau, nên hãy thử tìm đĩa có ít bò hơn.'},
   {ask:'Mai ông muốn đổi món. Xào rau với gì để vẫn có đạm mà ít purin hơn thịt bò?',choices:[['trung_ga','Trứng gà'],['thit_bo','Thịt bò băm']],answer:0,why:'Trứng cung cấp đạm và ít purin. Ông có thể đổi món mà vẫn giữ nguồn đạm.',retry:'Băm nhỏ chỉ đổi hình dạng. Nếu ăn hết cùng lượng bò, ông vẫn nhận từng ấy purin.'},
   {ask:'Hôm nay nhà hết trứng. Ông muốn ăn một bữa có cả rau và đạm thực vật. Mua thêm gì đây?',choices:[['rau_cai','Thêm rau cải'],['dau_phu','Thêm đậu phụ']],answer:1,why:'Đậu phụ là nguồn đạm thực vật. Ông có thể dùng đậu phụ cùng rau củ hầm cho bữa tối.',retry:'Rau cải có chất xơ. Giỏ đã có rau rồi, hãy tìm thêm món làm từ hạt đậu.'}
  ],
  meal:[["gout_veg_stew","Rau củ hầm"],["gout_soft_tofu","Đậu phụ"],["water","Nước lọc"]],
  notes:[["Giữ bữa ăn đa dạng","Khi bớt thịt đỏ, hãy chọn thêm trứng hoặc đậu phụ để bữa ăn vẫn có đạm."],["Điều ông cần nhớ","Ăn uống có thể hỗ trợ kiểm soát gút. Ông vẫn cần theo dõi và dùng thuốc theo hướng dẫn của bác sĩ."]]
 },
 huyet_ap:{
  intro:['Hai số trên máy đo','Natri trong căn bếp','Bí quyết nêm nhạt'],
  art:[['systole','bp_relax','meter'],['bp_contract','medical_brain','medical_kidney'],['salt','fish_sauce','bp_noodle_pack'],['bp_spoon','bp_herb_fish','bp_greens_soup'],['bp_herb_fish','bp_greens_soup','fish_sauce']],
  topic:['Đọc huyết áp theo nhịp tim','Huyết áp cao lâu ngày ảnh hưởng đến đâu?','Không chỉ lọ muối mới chứa natri','Làm sao bớt mặn mà vẫn ngon?','Bà Mai có thể bớt mặn ở đâu trong bữa cơm?'],
  tags:[['Tâm thu · số trên','Tâm trương · số dưới','Đơn vị mmHg'],['Tim','Não','Thận'],['Muối ăn','Nước chấm','Thực phẩm đóng gói'],['Đong trước khi nêm','Cá hấp thơm mùi gừng','Canh cải · Nếm trước khi chấm']],
  flow:[false,false,false],
  summary:['Phân biệt số trên và số dưới của máy đo.','Tìm dòng natri và cỡ phần trên nhãn.','Dùng gừng và rau thơm để món ăn vẫn đậm hương.'],
  meal:[["bp_herb_fish","Cá thảo mộc"],["bp_greens_soup","Canh cải"],["fish_sauce","Nước chấm"]],
  notes:[["Khi đi chợ","Xem dòng natri và cỡ phần trên nhãn. Một gói có thể chứa nhiều hơn một phần ăn."],["Khi về nhà","Bà Mai có thể bắt đầu bằng việc nếm món trước khi chấm. Dù thấy khỏe, bà vẫn nên đo huyết áp đều đặn."]]
 },
 tim_mach:{
  intro:['Dòng máu đi nuôi cơ thể','Bên trong thành động mạch','Thay đổi cách nấu'],
  art:[['cardio_loop','cardio_loop','cardio_loop'],['artery_clear','artery_plaque','artery_narrow'],['lipid_ldl','lipid_hdl','medical_liver'],['cardio_butter','cardio_olive','swap'],['veg_butter','veg_steamed','cardio_olive'],['cardio_fish','cardio_tofu','veg_steamed']],
  topic:['Theo dấu một vòng tuần hoàn','Từ thành mạch đến lòng mạch','Cholesterol đi đâu?','Đọc thành phần chất béo','Vì sao rau xào bơ có chất béo bão hòa?','Bà Dịu Dàng phối hợp các món thế nào?'],
  tags:[['Tim bơm máu','Đi tới mô','Trở về tim'],['Lòng mạch rộng','Mảng trong thành mạch','Khoảng cho máu đi qua hẹp hơn'],['Hạt LDL','Hạt HDL','Gan'],['Bơ động vật','Dầu ô liu','Thay một phần bơ'],['Bơ thêm vào món rau','Hấp rau với nước','Xào với dầu ô liu']],
  flow:[true,true,false,false],
  summary:['Theo dòng máu từ tim đến mô và trở về.','So sánh ba lát cắt động mạch, tìm hiểu LDL và HDL.','Tìm hiểu chất béo đến từ đâu trong món rau.'],
  meal:[["cardio_fish","Cá hấp"],["cardio_tofu","Đậu om cà"],["veg_steamed","Rau hấp"]],
  notes:[["Nhìn cả bữa ăn","Hãy để ý cả cách nấu và phần xốt đi kèm. Món hấp vẫn có thể chứa nhiều bơ nếu mình rưới thêm lúc ăn."],["Bắt đầu từ món quen","Chọn một thay đổi có thể lặp lại mỗi tuần, chẳng hạn dùng dầu ô liu thay bớt bơ khi xào rau."]]
 }
}
