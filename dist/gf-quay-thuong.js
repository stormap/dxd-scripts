// DXD-VN-REMOTE gf-quay-thuong.js 2.6.2
// DxD Bàn Tay Vàng · Quay Thưởng

import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

const GF = "Quay Thưởng";

const LUCK_LIB = {"Từ khóa":[{"Tên gọi":"Nhũ Long Đế Chân Mệnh","Phẩm cấp":"Thải","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Dục vọng chân thành hóa thành ngọn lửa bảo hộ không giới hạn, càng vì mỹ nhân mà chiến đấu thì sức mạnh càng bùng nổ","Hiệu quả":"Khi chiến đấu để bảo vệ nữ nhân có hảo cảm từ Thân thiện trở lên, tốc độ tích lũy Thần Binh và uy lực Cấm Thủ tăng vọt, mỗi phần truyện có một lần thức tỉnh kỳ tích vượt đại cảnh giới mà không chịu phản phệ Bá Long.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thiên Sát Cô Tinh","Lời Nguyền Bá Long"],"Văn phong":"Vì bầu ngực và nụ cười của những người con gái ta yêu, dẫu là Chủ Thần cũng phải bay xa!"},{"Tên gọi":"Vô Hạn Long Thần Sủng Ái","Phẩm cấp":"Thải","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được Vô Hạn Long Thần Ophis ban dấu ấn Ouroboros, trữ lượng Ma lực tiệm cận vô tận","Hiệu quả":"Bể Ma lực tối đa và tốc độ hồi phục tăng gấp đôi, miễn nhiễm áp chế không gian tại Khe Hở Thứ Nguyên, dễ dàng dung hợp Long Hạch thứ hai và mở đường tới Long Thần Hóa.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Ma Lực Rò Rỉ","Độc Long Samael Truy Thực"],"Văn phong":"Vòng tròn rắn tự cắn đuôi lặng lẽ xoay chuyển nơi cổ tay, ban xuống quyền năng không có điểm dừng."},{"Tên gọi":"Chân Hồng Mộng Huyễn Tâm","Phẩm cấp":"Thải","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Mang một tia chân linh của Great Red, ý chí bất khuất không thể bị huyễn thuật hay thần quyền khuất phục","Hiệu quả":"Miễn nhiễm hoàn toàn tẩy não tinh thần dưới cấp Long Thần, thể phách rồng tăng mạnh khả năng chịu tải Longinus và trang bị Siêu Thần Binh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Bệnh Cốt Suy Vi"],"Văn phong":"Giữa khe nứt thứ nguyên mênh mông, bóng rồng đỏ thẫm sải cánh che khuất chư thiên."},{"Tên gọi":"Quân Cờ Đột Biến Tám Tốt","Phẩm cấp":"Thải","Hạng mục":"Thể chất","Phù hợp":["Dị năng giả"],"Giới thiệu":"Chiếm trọn giá trị tám quân Pawn đột biến, có thể tự do Thăng Cấp (Promotion) mọi lúc","Hiệu quả":"Sở hữu đồng thời đặc tính tốc độ Knight, pháo đài Rook, ma pháp Bishop và toàn năng Queen khi bộc phát; tốc độ tăng trưởng Ma lực và thể chất vượt xa quý tộc thuần huyết.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Quân Cờ Rạn Nứt"],"Văn phong":"Quân Tốt tiến tới cuối bàn cờ chính là lưỡi gươm ăn tươi nuốt sống cả bậc Đế Vương."},{"Tên gọi":"Chúa Tể Hậu Cung Tam Giới","Phẩm cấp":"Thải","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Sức hút định mệnh kết nối mỹ nữ từ Ác quỷ, Thiên thần, Đọa thiên sứ đến Yêu tộc và Nữ thần","Hiệu quả":"Hiệu quả tăng độ hảo cảm với nhân vật nữ +50%, khi nhiều nữ nhân cùng có mặt sẽ biến ghen tuông Tu La Trường thành động lực cộng hưởng Hợp Kích Kỹ cực mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thiên Sát Cô Tinh","Tình Kiếp Phệ Tâm"],"Văn phong":"Chiếc giường chữ Xuyên rộng mười người vẫn chẳng đủ chứa hết nhân duyên vây quanh."},{"Tên gọi":"Siêu Việt Giả Tiên Thiên","Phẩm cấp":"Thải","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Bẩm sinh mang tư chất dị biến cấp Sirzechs và Ajuka, phá vỡ trần giới hạn chủng tộc","Hiệu quả":"Mỗi lần thăng đại cảnh giới nhận thêm hệ số bản nguyên vượt trội, lĩnh ngộ thuật thức và Bí pháp nhanh gấp đôi, không bị kẹt bình cảnh dưới cấp Ma Vương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Huyết Mạch Bài Xích"],"Văn phong":"Ngay từ khoảnh khắc cất tiếng khóc chào đời, cán cân Tam Giới đã nghiêng về một phía."},{"Tên gọi":"Kẻ Phá Vỡ Mọi Cấm Thủ","Phẩm cấp":"Thải","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Tâm cảnh sáng suốt thấu triệt linh hồn Thần Binh, mở khóa biến thể Cấm Thủ độc nhất vô nhị","Hiệu quả":"Giảm một nửa ngưỡng Ma lực cần thiết để triển khai Cấm Thủ Hóa, tự động thông hiểu ý chí Khế Ước Linh và dễ dàng sáng tạo hình thái Á종 (Sub-species) vượt chuẩn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Thần Binh Băng Giải"],"Văn phong":"Định luật của Thần lập ra là để con người dùng ý chí đập tan và bước qua."},{"Tên gọi":"Cổ Long Vương Chí Tôn","Phẩm cấp":"Thải","Hạng mục":"Huyết mạch","Phù hợp":["Sinh vật thần thoại"],"Giới thiệu":"Đứng trên đỉnh phả hệ sinh vật thần thoại, vạn thú và Á Long đều cúi đầu triều bái","Hiệu quả":"Áp chế huyết mạch toàn diện đối với sinh vật hệ Long và Yêu thú cấp thấp hơn, độ kiếp ngưng tụ Long Hạch không gặp bình cảnh tâm ma.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một tiếng long ngâm vang dội Minh Giới, vạn loài huyễn thú rạp mình quy phục."},{"Tên gọi":"Huyết Thống Ma Vương Nguyên Sơ","Phẩm cấp":"Kim","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Thừa hưởng tinh huyết thuần khiết nhất từ Tứ Đại Ma Vương khởi nguyên","Hiệu quả":"Uy áp ma lực bẩm sinh cực cao, tốc độ tu luyện Ma lực +35%, dễ dàng giành được sự kính trọng của Hội đồng 72 Trụ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sắc máu cao quý ngàn năm chưa từng phai nhạt qua khói lửa đại chiến."},{"Tên gọi":"Thánh Ma Đồng Nguyên Thể","Phẩm cấp":"Kim","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thể chất kỳ tích dung hòa hoàn hảo cả Thánh quang lẫn Ma lực mà không hề xung đột","Hiệu quả":"Miễn nhiễm sát thương khắc chế Thánh-Ma một chiều, có thể đồng thời cầm Thánh kiếm và thi triển ma pháp Ác quỷ, uy lực Thánh Ma hợp nhất tăng mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Phản Phệ Thánh Lực"],"Văn phong":"Tay trái dâng lửa địa ngục, tay phải nắm ánh sáng thiên đường."},{"Tên gọi":"Bá Thú Kim Cương Thân","Phẩm cấp":"Kim","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Nhục thân tôi luyện cùng Đấu khí đạt tới cảnh giới tay không đón đỡ Longinus như Sairaorg Bael","Hiệu quả":"Sức chịu đựng vật lý và Khí huyết cực cao, khi đánh cận chiến bằng quyền cước được cộng thêm sát thương xuyên phá kết giới.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không cần phép màu hoa mỹ, một nắm đấm rèn từ vạn lần gục ngã đủ nghiền nát tất cả."},{"Tên gọi":"Bất Tử Hỏa Phượng Hộ Mệnh","Phẩm cấp":"Kim","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Ngọn lửa tái sinh của nhà Phenex chảy trong huyết quản","Hiệu quả":"Tốc độ tự lành vết thương trong và sau chiến đấu nhanh gấp ba lần, mỗi trận sinh tử có thể tự đốt bất tử viêm hồi phục một lần trọng thương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từ đống tro tàn rực lửa, đôi cánh vàng kim lại kiêu hãnh vươn cao."},{"Tên gọi":"Thiên Tài Thuật Thức Ajuka","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Đầu óc phân tích ma pháp như siêu máy tính, nhìn thấu cấu trúc mọi ma phương trận","Hiệu quả":"Học tập Bí pháp, Phù văn Bắc Âu và chế tạo Ma Đạo Khí nhanh vượt bậc, có thể giải mã điểm yếu chiêu thức đối thủ ngay trong giao chiến.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mọi tia chớp ma lực giữa bầu trời đều chỉ là những con số nằm gọn trong lòng bàn tay."},{"Tên gọi":"Hoàng Đế Đấu Trường Rating Game","Phẩm cấp":"Kim","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Sinh ra cho sân khấu Rating Game, càng dưới ánh mắt vạn người càng đánh xuất thần","Hiệu quả":"Trong mọi trận đấu giải, tỷ thí chính thức hoặc Azazel Cup nhận gia thành chiến thuật, thanh thế và danh vọng thế lực tăng gấp đôi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tiếng reo hò khắp đấu trường Agreas chính là khúc khải hoàn vang dội nhất."},{"Tên gọi":"Kiếm Thánh Trời Sinh","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Kiếm tâm thông minh đạt đến cảnh giới hợp nhất cùng mọi thanh Thánh kiếm và Ma kiếm","Hiệu quả":"Khi sử dụng vũ khí hệ kiếm (Excalibur, Durandal, Gram, Ma kiếm) nhận gia thành tốc độ và lực chém sắc bén vượt bậc.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một đường kiếm vạch ngang ánh trăng sân trường Kuoh, vạn tà đều tịch diệt."},{"Tên gọi":"Sủng Nhi Ba Thế Lực","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Khéo léo kết giao với lãnh tụ Minh Giới, Thiên Giới và Grigori","Hiệu quả":"Điểm danh vọng khởi đầu và tốc độ tăng danh vọng tại cả ba phe Kinh Thánh đều tăng mạnh, dễ nhận được viện trợ từ Sirzechs, Michael và Azazel.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":["Kẻ Thù Của Tam Giới"],"Văn phong":"Đi giữa lằn ranh ba cõi mà nơi nào cũng mở rộng cửa đón chào."},{"Tên gọi":"Tiên Khí Cửu Vĩ Chúc Phúc","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được long mạch cố đô Kyoto và Cửu Vĩ Hồ ưu ái ban phước lành","Hiệu quả":"Tốc độ tu luyện Tiên thuật và cảm nhận khí mạch tăng +40%, kháng độc và tà khí xâm nhập cực mạnh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lá phong đỏ Kyoto xoay vòng theo hơi thở thiên nhiên thuần khiết."},{"Tên gọi":"Tâm Nhãn Vô Ngại","Phẩm cấp":"Kim","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Trực giác chiến đấu nhạy bén đến mức nhìn trước nửa nhịp đòn sát thủ","Hiệu quả":"Điểm Tinh thần lực tăng trưởng nhanh, khi kiểm định né tránh đánh lén hoặc nhìn thấu ảo ảnh được ưu thế lớn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Gió chưa kịp lay ngọn cỏ, mũi kiếm của địch đã in rõ trong đáy mắt."},{"Tên gọi":"Khế Ước Linh Tri Kỷ","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Linh hồn đồng điệu sâu sắc với rồng và tinh linh trú ngụ trong Thần Binh","Hiệu quả":"Độ ăn ý cùng Khế Ước Linh luôn ở mức tối đa, dễ dàng mượn sức mạnh bản nguyên mà không tốn tuổi thọ hay tinh thần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hai linh hồn chung một nhịp đập, gọi tên nhau giữa chiến trường rực lửa."},{"Tên gọi":"Quý Công Tử Tài Phú Minh Giới","Phẩm cấp":"Kim","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Mạng lưới thương mại trải rộng từ Nhân giới tới thủ đô Lilith","Hiệu quả":"Thu nhập từ ủy thác ác quỷ và sản nghiệp gia tộc +45%, mua sắm vật tư hiếm luôn gặp nguồn hàng tốt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vàng bạc ma thạch chất đầy kho, dùng tài lực đè bẹp cả những kẻ kiêu ngạo nhất."},{"Tên gọi":"Đào Hoa Học Viện Kuoh","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Nổi bật giữa ngôi trường nữ sinh vừa chuyển hệ, đi tới đâu cũng thu hút ánh nhìn thiếu nữ","Hiệu quả":"Dễ dàng kích hoạt sự kiện làm quen, hẹn hò và tăng thiện cảm ban đầu với các nữ sinh tại Học viện Kuoh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hoa anh đào bay qua khung cửa lớp, ánh mắt ai đó cứ ngập ngừng dõi theo."},{"Tên gọi":"Lôi Quang Thánh Phạt","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thân hòa nguyên tố Lôi điện và Quang minh ở mức thượng thừa","Hiệu quả":"Chiêu thức hệ Lôi và Quang tăng mạnh sức xuyên phá, đặc biệt khắc chế tà ma và ma cà rồng.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tia chớp vàng xé toạc màn đêm, soi sáng cả dãy nhà cũ."},{"Tên gọi":"Băng Tâm Tuyệt Trần","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Tâm trí lạnh tĩnh như băng vĩnh cửu, không hoảng loạn trước uy áp Thần Ma","Hiệu quả":"Kháng hiệu ứng sợ hãi, mị hoặc và suy sụp tinh thần trong giao chiến vượt cấp.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Dẫu bầu trời sụp đổ trước mặt, nhịp thở vẫn phẳng lặng như mặt hồ đóng băng."},{"Tên gọi":"Chiến Ý Bùng Cháy","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Càng bị dồn vào chân tường, ma lực và phản xạ càng sắc bén","Hiệu quả":"Khi Khí huyết giảm xuống dưới một nửa, sức chiến đấu thực chiến tăng vọt giúp lật ngược thế cờ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vết thương rỉ máu chỉ làm ngọn lửa trong mắt cháy thêm dữ dội."},{"Tên gọi":"Bàn Tay Chế Tác Grigori","Phẩm cấp":"Đỏ","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Năng khiếu bẩm sinh về kỹ thuật tinh chỉnh Ma Đạo Khí và Thần Binh nhân tạo","Hiệu quả":"Hiệu suất rèn đúc, sửa chữa Khải Giáp Cấm Thủ và chế tạo linh đạn tăng cao.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng đường mạch ma trận khắc lên kim loại đều chuẩn xác tới từng phần nghìn."},{"Tên gọi":"Bậc Thầy Ủy Thác Đêm Khuya","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Thực hiện công việc ác quỷ luôn gặp khách hàng hào phóng và cơ duyên bất ngờ","Hiệu quả":"Hoàn thành nhiệm vụ ủy thác nhận thêm tiền thưởng, danh vọng và dễ mở khóa cốt truyện ẩn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tờ rơi ma thuật vừa phát đi, vận may đã theo vòng tròn triệu hồi tìm tới."},{"Tên gọi":"Thần Tốc Kỵ Sĩ","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Đôi chân và phản xạ thần kinh nhanh như chớp giật của quân cờ Knight","Hiệu quả":"Ưu thế tiên thủ khi mở màn giao chiến và khả năng truy kích / rút lui chiến thuật vượt trội.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bóng người vừa thoáng qua, lưỡi kiếm đã kề sát cổ họng đối phương."},{"Tên gọi":"Pháo Đài Chiến Xa","Phẩm cấp":"Đỏ","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Khung xương và cơ bắp rắn chắc như quân cờ Rook thượng hạng","Hiệu quả":"Giảm đáng kể chấn thương vật lý nhận vào, có thể đứng mũi chịu sào chắn đòn cho đồng đội phía sau.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Đứng vững như núi đồng vách sắt trước cơn bão ma đạn."},{"Tên gọi":"Hiền Giả Ma Pháp Trận","Phẩm cấp":"Đỏ","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Khả năng điều tiết ma lực tinh tế chuẩn xác của quân cờ Bishop","Hiệu quả":"Giảm 20% tiêu hao Ma lực khi thi triển ma pháp diện rộng, trị liệu và duy trì kết giới.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ma lực vận chuyển tròn đầy không lãng phí dù chỉ một tia nhỏ."},{"Tên gọi":"Huyết Tộc Dạ Hành Giả","Phẩm cấp":"Đỏ","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Ban đêm là sân nhà tuyệt đối, giác quan và tốc độ hồi phục tăng mạnh dưới ánh trăng","Hiệu quả":"Chiến đấu vào ban đêm hoặc trong bóng tối nhận gia thành toàn diện về tốc độ và ẩn nấp.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ánh trăng đỏ lên cao chính là lúc kẻ săn mồi trong bóng tối thức giấc."},{"Tên gọi":"Duyên Thâm Sử Ma","Phẩm cấp":"Đỏ","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Được các loài huyễn thú và Ấu Long trong rừng Sử Ma đặc biệt yêu mến","Hiệu quả":"Khi tìm kiếm Sử Ma hoặc Khế Ước Linh rất dễ gặp cá thể biến dị mang kỹ năng hiếm.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ngay cả chú rồng con kiêu kỳ nhất cũng ngoan ngoãn cọ đầu vào lòng bàn tay."},{"Tên gọi":"Danh Gia Phong Thái","Phẩm cấp":"Đỏ","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Khí độ lịch lãm chuẩn mực khiến giới quý tộc Minh Giới lẫn giáo sĩ đều nể trọng","Hiệu quả":"Đàm phán ngoại giao và giao tiếp với tầng lớp cao của các phe dễ đạt thỏa thuận có lợi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một lời chào đúng lễ nghi quý tộc mở ra cánh cửa hơn cả ngàn thanh gươm."},{"Tên gọi":"Trực Giác Nguy Hiểm","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Linh cảm nhạy bén trước sát khí và bẫy phục kích","Hiệu quả":"Giảm nguy cơ bị đánh lén bất ngờ khi hành động ban đêm.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Cơn ớn lạnh thoáng qua sống lưng luôn báo trước mũi thương sắp phóng tới."},{"Tên gọi":"Thể Lực Dồi Dào","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Sức bền vượt trội so với người đồng cấp","Hiệu quả":"Tốc độ hồi phục Khí huyết và Tinh thần sau đặc huấn nhanh hơn rõ rệt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chạy mười vòng quanh sườn núi Minh Giới mà hơi thở vẫn đều đặn."},{"Tên gọi":"Thuật Sĩ Kết Giới","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Khéo léo dựng màn chắn cách âm và ẩn giấu dao động ma lực","Hiệu quả":"Thuận lợi hành động bí mật tại Nhân giới mà không gây chú ý ngoài ý muốn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một búng tay khép lại không gian riêng tư không ai quấy rầy."},{"Tên gọi":"Thân Hòa Thánh Thảo","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cơ thể hấp thu trọn vẹn dược lực của Nước mắt Phượng Hoàng và linh dược","Hiệu quả":"Hiệu quả sử dụng vật phẩm hồi phục và đan dược tăng +25%.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một giọt linh dược thấm vào liền hóa thành sinh cơ cuồn cuộn."},{"Tên gọi":"Đầu Bếp Hạng Nhất CLB","Phẩm cấp":"Tím","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Tay nghề nấu ăn tuyệt hảo chinh phục dạ dày từ Koneko, Ophis tới Rias","Hiệu quả":"Nấu ăn chiêu đãi đồng đội giúp tăng nhanh hảo cảm và hồi phục Tinh thần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mùi thơm từ gian bếp CLB Huyền Bí khiến cả Long Thần cũng phải ghé qua."},{"Tên gọi":"Nhãn Lực Quan Sát","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Dễ dàng phát hiện sơ hở nhỏ trong động tác ra đòn của kẻ địch","Hiệu quả":"Tăng độ chính xác khi phản kích và phán đoán ý đồ đối phương.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Mọi thói quen vung kiếm đều để lại dấu vết trước đôi mắt tinh tường."},{"Tên gọi":"Kháng Độc Mạnh Mẽ","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Huyết khí thanh sạch đẩy lùi độc tố và lời nguyền cấp thấp","Hiệu quả":"Giảm mạnh tác hại từ chướng khí, độc ma thú và chú thuật.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Khói độc sẫm màu tan biến ngay khi chạm vào làn da."},{"Tên gọi":"Khéo Miệng Đàm Phán","Phẩm cấp":"Tím","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Biết cách xoay chuyển bầu không khí căng thẳng bằng lời nói đúng lúc","Hiệu quả":"Giúp hóa giải hiểu lầm nhỏ và thương lượng giá cả thuận lợi.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ba tấc lưỡi hóa giải gươm tuốt vỏ thành chén trà đàm đạo."},{"Tên gọi":"Tĩnh Tâm Minh Tưởng","Phẩm cấp":"Tím","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Dễ tiến vào trạng thái định tâm sâu khi tu luyện Ma lực","Hiệu quả":"Hiệu suất giờ tu luyện thường nhật trong Tu Hành Bạ tăng nhẹ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Đêm khuya tĩnh lặng, ma lực róc rách hội tụ như suối chảy về biển."},{"Tên gọi":"Bước Chân Vô Thanh","Phẩm cấp":"Tím","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Di chuyển êm ái như mèo trong bóng tối","Hiệu quả":"Thuận lợi trinh sát, bám đuôi và thoát khỏi vòng vây.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lướt qua hành lang cũ mà chẳng phát ra lấy một tiếng động."},{"Tên gọi":"Đàn Anh Đáng Tin Cậy","Phẩm cấp":"Tím","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Luôn tạo cảm giác an tâm cho các đàn em khóa dưới","Hiệu quả":"Dễ nhận được sự ngưỡng mộ và tin tưởng từ Koneko, Gasper, Ravel, Kunou.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bờ vai vững chãi luôn đứng chắn phía trước mỗi khi giông bão kéo về."},{"Tên gọi":"Vận May Nhặt Bảo","Phẩm cấp":"Tím","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Đi dạo phố cổ hay chợ đêm Minh Giới cũng dễ bắt gặp vật phẩm giá trị","Hiệu quả":"Tăng cơ hội bắt gặp vật liệu hiếm hoặc cổ vật có ích.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Giữa sạp hàng cũ kỹ bỗng ánh lên tia sáng ma pháp chẳng ai ngờ."},{"Tên gọi":"Học Sinh Gương Mẫu Kuoh","Phẩm cấp":"Vàng","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Thành tích học tập ổn định, được giáo viên và Hội học sinh quý mến","Hiệu quả":"Tránh bị phạt cấm túc, dễ tiếp cận Hội học sinh của Sona Sitri.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bài kiểm tra luôn đạt điểm cao dù đêm qua vừa đi diệt ác quỷ lạc lối."},{"Tên gọi":"Tay Lái Xe Đạp Siêu Đẳng","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Đạp xe xuyên đêm phát tờ rơi nhanh chẳng kém vòng tròn dịch chuyển cấp thấp","Hiệu quả":"Hoàn thành ủy thác cấp thấp nhanh gọn khi chưa dùng được ma pháp dịch chuyển.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Bánh xe lao vút qua con dốc Thị trấn Kuoh dưới ánh trăng."},{"Tên gọi":"Khí Chất Thân Thiện","Phẩm cấp":"Vàng","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Nụ cười cởi mở dễ xóa bỏ sự đề phòng trong lần đầu gặp mặt","Hiệu quả":"Thiện cảm khởi đầu với người dân và NPC trung lập tăng nhẹ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Gương mặt hiền lành khiến ai gặp cũng muốn mở lời trò chuyện."},{"Tên gọi":"Giấc Ngủ Sâu Hồi Sức","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Chỉ cần chợp mắt ngắn cũng lấy lại tinh thần tỉnh táo","Hiệu quả":"Giảm mệt mỏi tinh thần sau các trận chiến kéo dài.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ngả lưng một giấc tới sáng là mọi mỏi mệt đều tan biến."},{"Tên gọi":"Trí Nhớ Lịch Sử Thần Thoại","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Nắm vững kiến thức điển tích các hệ thần thoại Đông Tây","Hiệu quả":"Dễ nhận diện lai lịch Thần Binh, Thánh kiếm và quái vật cổ đại.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Vừa thấy hoa văn trên lưỡi kiếm đã đọc ra tên vị anh hùng năm xưa."},{"Tên gọi":"Tiết Kiệm Chi Tiêu","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Quản lý túi tiền khéo léo như Rossweisse tại cửa hàng giảm giá","Hiệu quả":"Mua sắm nhu yếu phẩm tại Nhân giới tốn ít chi phí hơn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không bỏ lỡ bất kỳ đợt khuyến mãi siêu thị cuối tuần nào tại Kuoh."},{"Tên gọi":"Sơ Cấp Cảm Ứng Ma Lực","Phẩm cấp":"Vàng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cảm nhận được dao động ma thuật bất thường quanh bán kính trăm mét","Hiệu quả":"Sớm phát hiện kết giới hoặc sự hiện diện của người siêu nhiên gần đó.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Không khí khẽ rung lên báo hiệu có kẻ vừa mở vòng tròn ma thuật."},{"Tên gọi":"Bình Tĩnh Trước Đám Đông","Phẩm cấp":"Vàng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Không run sợ khi phát biểu hay đứng giữa sân đấu lớn","Hiệu quả":"Giữ phong độ ổn định trong các buổi lễ quý tộc và thi đấu.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Ánh đèn rọi thẳng xuống sàn đấu cũng chẳng làm nhịp tim rối loạn."},{"Tên gọi":"Sức Khỏe Dẻo Dai","Phẩm cấp":"Trắng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Ít ốm vặt, chịu đựng tốt thời tiết khắc nghiệt","Hiệu quả":"Thích nghi nhanh với khí hậu lạ tại Minh Giới hay Bắc Âu.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Nắng mưa sương tuyết đều chẳng làm bước chân chùn lại."},{"Tên gọi":"Tay Nghề Sơ Cứu","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Biết băng bó cầm máu gọn gàng khi chưa có Bishop đi cùng","Hiệu quả":"Ổn định vết thương nhẹ ngoài chiến trường.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Cuộn băng trắng quấn nhanh và chắc giúp cầm máu tức thì."},{"Tên gọi":"Thính Giác Nhạy Bén","Phẩm cấp":"Trắng","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Nghe rõ tiếng bước chân nhỏ phía sau cánh cửa","Hiệu quả":"Khó bị nghe lén hoặc rình mò ở cự ly gần.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tiếng lá khô khẽ vỡ ngoài sân trường lập tức lọt vào tai."},{"Tên gọi":"Thạo Đường Phố Kuoh","Phẩm cấp":"Trắng","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Thuộc lòng mọi con hẻm, công viên và tòa nhà bỏ hoang quanh thị trấn","Hiệu quả":"Di chuyển truy đuổi hoặc cắt đuôi trong Thị trấn Kuoh cực nhanh.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng lối tắt nhỏ dẫn ra nhà thờ cũ đều nằm rõ trong lòng bàn tay."},{"Tên gọi":"Yêu Thích Đồ Ngọt","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Luôn mang theo kẹo bánh ngon trong túi áo","Hiệu quả":"Dễ làm thân với Koneko, Ophis, Kunou và Millicas bằng quà vặt.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một viên sô-cô-la ngọt ngào mở đầu cho tình bạn bất ngờ."},{"Tên gọi":"Chữ Viết Đoan Trang","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Viết khế ước và báo cáo CLB sạch đẹp rõ ràng","Hiệu quả":"Tạo ấn tượng chỉnh chu với Grayfia và Sona.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Nét bút ngay ngắn trên tờ giấy da ma thuật toát lên sự nghiêm túc."},{"Tên gọi":"Dậy Sớm Rèn Thể","Phẩm cấp":"Trắng","Hạng mục":"Tâm tính","Phù hợp":["Dùng chung"],"Giới thiệu":"Thói quen chạy bộ mỗi sáng sớm dưới hàng hoa anh đào","Hiệu quả":"Tinh thần buổi sáng luôn sảng khoái minh mẫn.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":" Đón tia nắng đầu tiên trước khi tiếng chuông học viện vang lên."},{"Tên gọi":"Thân Thiện Với Mèo Chó","Phẩm cấp":"Trắng","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Động vật nhỏ và miêu yêu dễ có cảm tình khi tiếp xúc","Hiệu quả":"Tạo thiện cảm tự nhiên với Jin, Koneko và các Sử Ma thú nhỏ.","Cái giá":null,"Tấn giai":null,"Hóa giải":null,"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chú mèo nhỏ khẽ dụi đầu vào ống quần mà không chút cảnh giác."},{"Tên gọi":"Lời Nguyền Bá Long (Juggernaut Drive)","Phẩm cấp":"Tuyệt","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Oán niệm của các đời vật chủ cũ gào thét trong Thần Binh, chực chờ nhấn chìm lý trí và thiêu rụi sinh mệnh","Hiệu quả":"Khi phẫn nộ cực độ dễ cưỡng ép bộc phát sức mạnh Bá Long bạo tẩu nhưng đốt cháy tuổi thọ và Tinh thần dữ dội.","Cái giá":"Mỗi lần mất kiểm soát Tinh thần suy sụp nghiêm trọng; nếu không trấn áp kịp thời sẽ hóa thành quái thú mất nhân tính.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Thức tỉnh Cấm Thủ hoàn chỉnh bằng ý chí bảo vệ chân chính hoặc nhận được sự dẫn dắt tinh thần từ đồng đội tri kỷ và Ophis/Azazel."},"Tử kiếp":{"Điều kiện":"Để oán niệm Thần Binh bạo tẩu vượt ngưỡng chịu đựng thân xác trước khi hóa giải.","Triệu chứng":"Chưa hiện","Thời hạn":null},"Tương khắc":[],"Văn phong":"Giọng tụng niệm cổ xưa vang vọng từ vực thẳm linh hồn, đòi đánh đổi sinh mạng lấy hủy diệt."},{"Tên gọi":"Độc Long Samael Truy Thực","Phẩm cấp":"Tuyệt","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Trúng một tia kịch độc ác ý diệt rồng của Độc Long Thần Samael ăn mòn linh hồn","Hiệu quả":"Người mang huyết thống Long tộc hoặc Longinus hệ Long bị đau đớn suy giảm 20% giới hạn Ma lực cho tới khi tịnh hóa.","Cái giá":"Càng vận dụng Long lực quá tải thì độc tính càng lan nhanh.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Nhận thánh quang trị liệu đỉnh cao, Nước mắt Phượng Hoàng thượng phẩm hoặc máu chúc phúc của Vô Hạn Long Thần."},"Tử kiếp":{"Điều kiện":"Độc tính ăn mòn hoàn toàn lõi linh hồn.","Triệu chứng":"Chưa hiện","Thời hạn":null},"Tương khắc":[],"Văn phong":"Vết rạn đen ngòm như nanh rắn độc quấn chặt quanh lõi linh hồn rồng."},{"Tên gọi":"Mục Tiêu Săn Đuổi Của Khaos Brigade","Phẩm cấp":"Tuyệt","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Tên và Thần Binh của ngươi nằm đầu danh sách thu hồi bằng mọi giá của Phái Anh Hùng và Qlippoth","Hiệu quả":"Thường xuyên bị thích khách Khaos Brigade, Ác quỷ nhân tạo hoặc Tà Long phục kích nhằm cướp đoạt Thần Binh.","Cái giá":"Khó giữ cuộc sống yên bình nếu thực lực chưa đủ tự vệ.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đánh bại trực diện cán bộ chủ lực Khaos Brigade hoặc đạt cấp Tối Thượng Cấp được liên minh D×D bảo hộ toàn diện."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Trong bóng tối thứ nguyên, hàng chục cặp mắt lạnh lẽo đang khóa chặt vào hơi thở của ngươi."},{"Tên gọi":"Quân Cờ Rạn Nứt","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dị năng giả"],"Giới thiệu":"Quân Cờ Ác Quỷ chuyển sinh không tương thích hoàn toàn với linh hồn, gây nghẽn mạch Ma lực","Hiệu quả":"Tốc độ hồi phục Ma lực chậm hơn 20%, khi dùng kỹ năng quá sức dễ bị đau nhức lồng ngực.","Cái giá":"Hiệu suất chuyển hóa Ma lực bị kìm hãm.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Nhờ Ma Vương Ajuka Beelzebub điều chỉnh lại công thức Quân Cờ hoặc thăng cấp lên Ác quỷ Thượng cấp."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Viên cờ đỏ trong tim thỉnh thoảng nhói lên từng cơn buốt lạnh."},{"Tên gọi":"Phản Phệ Thánh Lực","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Cơ thể cực kỳ nhạy cảm với ánh sáng thánh, Thánh thủy và Thánh kiếm","Hiệu quả":"Chịu thêm sát thương bỏng rát khi tiếp xúc trực tiếp với Thánh quang, Thập tự giá hoặc Thánh kiếm Giáo hội.","Cái giá":"Bất lợi rõ rệt khi đối đầu Exorcist và Thiên thần.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Tôi luyện Khải Giáp Cấm Thủ kháng thánh hoặc dung hòa huyết thống lên bậc Chuẩn Ma Vương."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Chỉ một tia nắng phản chiếu từ lưỡi Thánh kiếm cũng làm làn da bỏng rát."},{"Tên gọi":"Ma Lực Rò Rỉ","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Mạch ma lực bẩm sinh không khép kín khiến hơi thở siêu nhiên luôn tản ra ngoài","Hiệu quả":"Ma lực tự hao hụt nhẹ theo thời gian và dễ bị quái vật lạc lối đánh hơi thấy vị trí.","Cái giá":"Khó ẩn thân hoàn toàn và hao tốn Ma lực nhanh hơn 15%.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Học thành Tiên thuật điều tức khí mạch hoặc đeo vòng tay áp chế ma lực của Grigori."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Từng đốm sáng ma lực li ti cứ tự ý thoát ra khỏi đầu ngón tay."},{"Tên gọi":"Tình Kiếp Phệ Tâm","Phẩm cấp":"Ách","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Duyên nợ tình cảm rối rắm dễ dẫn tới hiểu lầm và giông bão ghen tuông dữ dội","Hiệu quả":"Khi có từ hai nhân vật nữ hảo cảm cao cùng hiện diện mà xử lý thiếu khéo léo sẽ dễ nổ ra xung đột Tu La Trường căng thẳng.","Cái giá":"Dễ mất Tinh thần nếu đối xử thiên vị hoặc lừa dối tình cảm.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Chân thành chứng minh tấm lòng bảo vệ trọn vẹn trong đại chiến sinh tử khiến các nàng công nhận nhau."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Lời hứa dịu dàng vừa thốt ra đã hóa thành cơn bão sét đánh xuống đầu."},{"Tên gọi":"Thần Binh Ngủ Say","Phẩm cấp":"Ách","Hạng mục":"Cơ duyên","Phù hợp":["Dùng chung"],"Giới thiệu":"Thần Binh trong người bị phong ấn sâu, ban đầu rất khó gọi ra trọn vẹn uy lực","Hiệu quả":"Ở giai đoạn dưới cấp 30 tiêu hao thêm Tinh thần mỗi khi kích hoạt Thần Binh.","Cái giá":"Khởi đầu chật vật hơn các vật chủ thông thường.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đạt cấp Ma lực 30 và vượt qua một trận thực chiến sinh tử đánh thức hoàn toàn Thần Binh."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sức mạnh to lớn nằm ngay trong tim nhưng cách một cánh cửa sắt nặng nề."},{"Tên gọi":"Kẻ Thù Của Giáo Hội Cực Đoan","Phẩm cấp":"Ách","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Bị nhánh Thánh kiếm sĩ bảo thủ xem là dị đoạt cần thanh trừng","Hiệu quả":"Danh vọng khởi đầu với các nhánh Giáo hội bảo thủ ở mức Cảnh giác/Thù địch, dễ gặp Exorcist lạc lối gây sự.","Cái giá":"Dễ nổ ra xung đột khi chạm mặt người của Giáo hội.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Lập công trong Hội đàm Hòa bình Tam Phương hoặc được Đại thiên thần Michael chính thức bảo chứng."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Tờ lệnh truy xét đóng dấu sáp đỏ đã nằm trên bàn những kẻ cuồng tín."},{"Tên gọi":"Huyết Mạch Bài Xích","Phẩm cấp":"Ách","Hạng mục":"Huyết mạch","Phù hợp":["Dùng chung"],"Giới thiệu":"Hai dòng máu dị tộc trong người xung khắc nhau vào mỗi đêm trăng tròn","Hiệu quả":"Thỉnh thoảng chịu cơn sốt huyết mạch làm giảm nhẹ hiệu suất tu luyện trong vài ngày.","Cái giá":"Tiến độ tu luyện chậm lại khi huyết mạch chấn động.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Đánh thức một dòng huyết mạch lên tầng 5 hoặc dùng linh dược điều hòa âm dương tại Kyoto."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Hai luồng năng lượng nóng lạnh giằng xé không ngừng trong huyết quản."},{"Tên gọi":"Thiên Sát Cô Tinh","Phẩm cấp":"Tuyệt","Hạng mục":"Mệnh cách","Phù hợp":["Dùng chung"],"Giới thiệu":"Mệnh cách cô độc khắc chế thân hữu, người đi cùng dễ gặp tai ương ngoài ý muốn","Hiệu quả":"Khó tăng hảo cảm ban đầu, đồng đội đi chung dễ bị kẻ địch nhắm làm mục tiêu đột kích.","Cái giá":"Hiệu suất tăng thiện cảm giảm một nửa.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Tự mình chắn đứng một đòn tử kiếp cứu sống đồng đội, dùng hành động nghịch thiên đổi lại nhân duyên."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Một mình bước đi dưới cơn mưa đêm lạnh lẽo để không kéo ai vào vòng xoáy tai ương."},{"Tên gọi":"Bệnh Cốt Suy Vi","Phẩm cấp":"Ách","Hạng mục":"Thể chất","Phù hợp":["Dùng chung"],"Giới thiệu":"Thể trạng suy nhược do di chứng thí nghiệm hoặc tai nạn thuở nhỏ","Hiệu quả":"Khí huyết tối đa và sức chịu đựng vật lý thấp hơn người thường trước khi được cải tạo thân thể.","Cái giá":"Cận chiến kéo dài nhanh xuống sức.","Tấn giai":null,"Hóa giải":{"Điều kiện":"Chuyển sinh qua Quân Cờ Ác Quỷ thượng phẩm, tu thành Tiên thuật cố bản hoặc uống thánh dược U Thế Thánh Bôi."},"Tử kiếp":null,"Tương khắc":[],"Văn phong":"Sắc mặt tái nhợt dưới nắng sớm nhưng ánh mắt chưa bao giờ chịu tắt lửa sinh tồn."}]};
const GF_POOL = [{"Tên gọi":"Thư Giới Thiệu Nhập Học Học Viện Kuoh","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Giấy chuyển trường hợp lệ kèm xác nhận bảo lãnh của Hội học sinh, giúp hòa nhập ngay vào Học viện Kuoh mà không bị nghi ngờ.","Điểm rơi":"Khác","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bộ Tờ Rơi Triệu Hồi Ma Thuật Gremory","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Xấp truyền đơn in ma phương trận dùng để kết nối khách hàng ủy thác ban đêm tại Nhân giới, tăng nhẹ cơ hội nhận việc có thưởng.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bánh Kem Trà Xanh Cửa Hàng Kuoh","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Hộp bánh ngọt cao cấp cực kỳ được Koneko, Ophis và Asia yêu thích; tặng quà giúp tăng thiện cảm tức thì.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bình Thuốc Hồi Ma Lực Sơ Cấp Minh Giới","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Dung dịch thảo dược ma tố giúp khôi phục nhanh 25% Ma lực tiêu hao sau buổi tập luyện.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Túi Tiền Yên Học Sinh Khá Giả","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Khoản sinh hoạt phí quy đổi tương đương 150 Ma Kim vào Ví tiền để chi tiêu mua sắm tại Nhân giới.","Điểm rơi":"Ví tiền","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Sổ Tay Nhập Môn Ma Phương Trận","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Ghi chép cách vẽ vòng tròn dịch chuyển, truyền tin và chiếu sáng cơ bản của ác quỷ tân binh.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Bùa Hộ Mệnh Âm Dương Kyoto","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Lá bùa giấy của yêu giới Kyoto tự cháy sáng cảnh báo khi có ác ý hoặc quái vật Utsusemi đến gần.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Đoản Kiếm Bạc Chúc Phúc Giáo Hội","Phẩm cấp":"Trắng","Xuất xứ":"High School DxD","Giải thích":"Dao găm phủ bạc thánh dùng phòng thân ở cự ly gần, gây bỏng nhẹ lên quái vật cấp thấp.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,2],"Giới hạn":null},{"Tên gọi":"Vòng Tay Ổn Định Thần Binh Grigori","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Ma đạo khí đeo cổ tay do viện nghiên cứu Azazel chế tạo, giảm 15% gánh nặng thể lực khi kích hoạt Thần Binh.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Bí Quyết Khống Chế Đấu Khí Nhà Bael","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Phương pháp rèn cơ bắp và vận chuyển Đấu khí cường hóa quyền cước cận chiến cho người mới.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Hộp Tiền Thưởng Ủy Thác Cấp Bạc","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Khoản thù lao hậu hĩnh tương đương 800 Ma Kim từ khách hàng quý tộc Minh Giới.","Điểm rơi":"Ví tiền","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Linh Châu Ngưng Thần Sitri","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Thủy tinh cầu băng thanh giúp định tâm minh tưởng, tăng trực tiếp điểm Tinh thần lực cơ sở.","Điểm rơi":"Tinh thần lực","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Tinh Thạch Ma Lực Thuần Khiết","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Khoáng thạch ma tố đậm đặc từ mỏ ngầm Minh Giới; hấp thu giúp tăng thẳng 1 cấp bậc Ma lực khi chưa chạm bình cảnh.","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Áo Khoác Chiến Đấu Chống Ma Pháp Kuoh","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Đồng phục cải tiến dệt sợi kháng ma của nhà Gremory, giảm nhẹ sát thương ma đạn nguyên tố.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Giáo Trình Cổ Ngữ Phù Văn Bắc Âu Sơ Cấp","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Bản ghi chép của Valkyrie Rossweisse dạy cách bắn ma pháp nguyên tố tiết kiệm một nửa Ma lực.","Điểm rơi":"Bí pháp","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Thánh Thủy Tinh Khiết Vatican (3 Lọ)","Phẩm cấp":"Vàng","Xuất xứ":"High School DxD","Giải thích":"Vật phẩm chiến thuật ném ra tạo sương thánh khắc chế mạnh ma cà rồng và ác quỷ lạc lối.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,3],"Giới hạn":null},{"Tên gọi":"Nước Mắt Phượng Hoàng Chính Phẩm Nhà Phenex","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Thánh dược trị liệu danh chấn Tam Giới, uống hoặc nhỏ lên vết thương lập tức chữa lành mọi thương tích vật lý chí mạng.","Điểm rơi":"Hành trang","Khoảng cường độ":[1,4],"Giới hạn":null},{"Tên gọi":"Tâm Pháp Tiên Thuật Bạch Miêu Nekomata","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Pháp môn cảm ứng khí mạch tự nhiên và đả kích nội kình xuyên giáp do nhất mạch Nekomata truyền lại.","Điểm rơi":"Bí pháp","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Ấn Khế Ước Giải Phong Thần Binh · Thiên Niên","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Nguồn linh lực kết tinh giúp mở khóa hoặc nâng cấp một Ấn Thức Tỉnh của Thần Binh thêm mạnh mẽ.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Knight Thần Tốc","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Mã tinh luyện ban cho người dung hợp bước di chuyển siêu tốc và phản xạ kiếm thuật chớp nhoáng.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Rook Thiết Pháo","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Xe tinh luyện gia tăng đột biến lực phòng ngự vật lý và trọng quyền phá giáp.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Ác Quỷ Cường Hóa · Bishop Ma Đạo","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Tượng tinh luyện mở rộng bể Ma lực và tăng uy lực ma pháp lẫn trị liệu.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Mảnh Vỡ Thánh Kiếm Excalibur · Thần Tốc","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Thanh kiếm thánh rèn từ mảnh vỡ Excalibur Rapidly, gia tăng tốc độ vung kiếm tới mức hóa thành tàn ảnh ánh sáng.","Điểm rơi":"Hành trang","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Thẻ Tín Dụng Vàng Quý Tộc Lilith","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Chứa 3,500 Ma Kim tiền mặt lưu thông toàn Minh Giới và đấu giá trường Agreas.","Điểm rơi":"Ví tiền","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Huyết Tinh Linh Dược Nhà Tepes","Phẩm cấp":"Tím","Xuất xứ":"High School DxD","Giải thích":"Tinh chất huyết ngọc cổ truyền của hoàng gia ma cà rồng giúp cường hóa thị lực đêm và tốc độ hồi huyết.","Điểm rơi":"Năng lực thiên phú","Khoảng cường độ":[2,4],"Giới hạn":null},{"Tên gọi":"Quân Cờ Đột Biến (Mutation Piece · Queen)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Quân cờ Hậu đột biến quý hiếm bậc nhất Minh Giới, tăng toàn diện tốc độ, sức công phá và ma lực cho chủ thể.","Điểm rơi":"Quân Cờ Ác Quỷ","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Trái Cây Hoàng Kim Cây Thế Giới Yggdrasil","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Linh quả thần thoại Bắc Âu gột rửa tà độc, mở rộng mạch Ma lực và tăng thẳng 2 cấp Ma lực (khi không kẹt bình cảnh).","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Thánh Kiếm Đồ Long Ascalon (Bản Sao Tinh Chế)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Thanh Thánh kiếm diệt rồng do Thiên Giới ban thưởng, có thể dung hợp trực tiếp vào vũ trang Thần Binh để phá vảy Long tộc.","Điểm rơi":"Hành trang","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Linh Hồn Bảo Ngọc Long Vương (Tannin Tặng)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Viên ngọc kết tinh ngọn lửa ma long vương giúp nâng cao đáng kể linh cách toàn bộ Ấn Thức Tỉnh trên Thần Binh.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Kết Giới Tuyệt Vụ Thu Nhỏ (Georg Bí Chế)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Mở ra Lĩnh vực sương mù thứ nguyên che khuất tầm nhìn thần thức địch và gia tăng +25% hiệu quả chiến thuật phe ta.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Thần Binh Nhân Tạo · Hoàng Kim Long Thương Giáp","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Bộ Ma Đạo Khí cấp cao mô phỏng Down Fall Dragon Spear của Tổng đốc Azazel, trợ chiến bay lượn và phóng thương quang lực.","Điểm rơi":"Hành trang","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bí Tịch Thánh Lôi Hợp Lưu (Baraqiel & Himejima)","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Phương pháp dung hợp Lôi điện Ác quỷ cùng Quang lực Đọa thiên sứ tạo thành Thánh Lôi hủy diệt.","Điểm rơi":"Bí pháp","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Rương Kho Báu Hoàng Kim Long Quân Fafnir","Phẩm cấp":"Đỏ","Xuất xứ":"High School DxD","Giải thích":"Một góc kho tàng vàng bạc châu báu của Long Vương Fafnir quy đổi thành 15,000 Ma Kim.","Điểm rơi":"Ví tiền","Khoảng cường độ":[2,5],"Giới hạn":null},{"Tên gọi":"Máu Chúc Phúc Của Xích Long Đế Ddraig","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Tinh huyết bản nguyên Nhị Thiên Long đánh thức hoặc nâng nồng độ huyết mạch Long tộc, mở khóa thiên phú Xuyên Thấu (Penetrate) phá mọi phòng ngự.","Điểm rơi":"Năng lực thiên phú","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Ánh Sáng Tinh Vũ Bạch Long Hoàng Albion","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Lông vũ quang dực của Albion ban cho lĩnh vực Bán Giảm (Half Dimension) làm suy yếu nửa uy lực đòn ma pháp tầm xa hướng vào chủ thể.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bản Sao Hoàn Chỉnh Đế Vương Ma Kiếm Gram","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Thần binh ma kiếm hủy thiên diệt địa của truyền thuyết Bắc Âu, sắc bén ngang ngửa Excalibur hợp nhất.","Điểm rơi":"Hành trang","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Bộ Quân Cờ Vua Độc Lập (King's Evil Pieces Set)","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Trọn bộ 15 Quân Cờ Ác Quỷ được Hội đồng Ma Vương cấp phép kèm 65,000 Ma Kim kinh phí lập văn phòng quyến thuộc độc lập.","Điểm rơi":"Ví tiền","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Bá Quân Phương Trình Tâm Đắc (Ajuka Chân Truyền)","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Bí pháp siêu việt tính toán lại quỹ đạo mọi ma pháp trong không gian xung quanh, tăng vọt cảnh giới Tinh thần lực và khống chế ma lực.","Điểm rơi":"Bí pháp","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Chân Hạch Long Vương Thứ Nguyên","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Kết tinh năng lượng giúp nâng toàn bộ Ấn Thức Tỉnh Thần Binh lên bậc mười vạn điểm linh cách đỏ rực.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Thần Binh Mới · Truy Ức & Phản Xạ Thánh Kính","Phẩm cấp":"Kim","Xuất xứ":"High School DxD","Giải thích":"Thức tỉnh thêm một Thần Binh phụ trợ cấp Thần có khả năng dựng gương phản đòn gấp đôi sát thương kẻ địch.","Điểm rơi":"Thần Binh","Khoảng cường độ":[3,5],"Giới hạn":null},{"Tên gọi":"Xích Xà Ấn Của Vô Hạn Long Thần Ophis","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Con rắn nhỏ chứa đựng sức mạnh Vô Hạn của Ophis dung nhập vào Thần Binh, đẩy tiềm năng vật chủ chạm thẳng ngưỡng Long Thần Hóa (Dragon Deification) và tăng 3 cấp Ma lực.","Điểm rơi":"Cấp bậc Ma lực","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Thần Diệt Cụ Nguyên Sơ · Hoàng Hôn Thánh Thương Phỏng Chế Hoàn Mỹ","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Thánh tích mang quyền năng xuyên thấu thần linh của True Longinus, mỗi đòn đâm ra đều mang phán quyết Hoàng Hôn của chư thần.","Điểm rơi":"Thần Binh","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Mảnh Chân Linh Chân Hồng Long Thần Great Red","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Ban cho Lĩnh vực Thần cấp «Mộng Huyễn Thứ Nguyên Giới» trấn áp mọi tà thần và tịnh hóa hoàn toàn phản phệ Bá Long.","Điểm rơi":"Lĩnh vực","Khoảng cường độ":[4,5],"Giới hạn":null},{"Tên gọi":"Chén Thánh Sinh Mệnh Sephiroth Graal Chúc Phúc","Phẩm cấp":"Thải","Xuất xứ":"High School DxD","Giải thích":"Tái cấu trúc hoàn mỹ căn cơ linh hồn và thể xác, nâng toàn bộ Ấn Thức Tỉnh lên đỉnh phong Cam Kim / Thần Kim và hồi sinh từ bờ vực tử vong.","Điểm rơi":"Ấn thức tỉnh","Khoảng cường độ":[4,5],"Giới hạn":null}];

/* DxD Bàn Tay Vàng · Khung quy tắc dùng chung (trích đồng bộ từ DxD ZOD v1.5) */

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

// ───────── Hệ số quy đổi cơ bản & trợ giúp cho Danh hiệu / Chiến lực ─────────
const GOD_LEVEL = Object.freeze({ "Thần Sứ": 99, "Thần Linh Hạ Vị": 100, "Thần Linh Trung Vị": 110, "Chủ Thần Hệ Thống": 120, "Siêu Thần Đỉnh Phong": 135, "Long Thần Tối Cao": 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /Hoàng Kim Long Quân Fafnir|sinh vật thần thoại phi chiến đấu|không giỏi chiến đấu|không có sức chiến đấu|không có lực công kích|天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力/iu;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p['Họ tên'], p['Chủng tộc'], p['Thân phận'], p['Mô tả']].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] !== 'Huyết mạch');
  const on = list.find(([, w]) => w['Đang sử dụng']);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p['Thần đồ'] && p['Thần đồ']['Thần vị']);
const isTrueGod = (p) => hasSeat(p) || !!(p && p['Thần giai'] && GOD_LEVEL[p['Thần giai']] >= 100);

/* Biến DxD · 2.0.0 / 3.1.0 Hệ thống Chiến lực tổng hợp toàn chiều & Xúc xắc đối kháng thực 2d10 (hàm thuần túy, không đụng DOM / z / máy chủ)
 * Phụ thuộc (cùng phạm vi): Quy tắc dùng chung; khi Quyến Thuộc Huyết Mạch đã nạp có thể đọc bloodTier / bloodLine / BLOOD_TIERS.
 */

// ───────── 1. Thước đo Chiến lực cơ chuẩn tu vi & quy đổi hai chiều ─────────
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// Cơ chuẩn ba bậc Cấp Thiên Long cấp 99 (Chuẩn Thiên Long 9,000 vạn / Thiên Long Chân Thân 1.5 ức / Bán Bộ Long Thần 2.6 ức; Vô Hạn Thần Thức tăng thêm 18%)
const PEAK_BASE_POWER = Object.freeze({ "Chuẩn Thiên Long": 90000000, "Thiên Long Chân Thân": 150000000, "Bán Bộ Long Thần": 260000000 });

// Cơ chuẩn Thần giai Thần vị (Tiền Truyện–Shin DxD & DxD Sau)
const GOD_BASE_POWER = Object.freeze({
  "Thần Sứ": 90000000,
  "Thần Linh Hạ Vị": 800000000,
  "Thần Linh Trung Vị": 3000000000,
  "Chủ Thần Hệ Thống": 12000000000,
  "Siêu Thần Đỉnh Phong": 50000000000,
  "Long Thần Tối Cao": 200000000000,
});

// Cơ chuẩn niên hạn tu vi Sinh vật thần thoại & Cổ Long Vương (đã bao gồm thể phách & huyết mạch nền của giống loài; Chân Hồng Long Thần Đế Great Red 80 vạn năm ~ 3.8 ức)
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** Chiến lực cơ chuẩn tương ứng cấp bậc tu vi (0–160) */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** Suy ngược bậc quy đổi liên tục từ trị số Chiến lực (0–160, giữ 1 số lẻ) */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** Định dạng số lớn dễ đọc: 850 / 3,200 / 12.5 vạn / 1,850 vạn / 3.80 ức / 2,000 ức */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('en-US');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('en-US') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + ' vạn';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('en-US') : wy.toFixed(1).replace(/\.0$/, '')) + ' vạn ức';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('en-US') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + ' ức';
}

/** Trị số Chiến lực → nhận xét cảnh giới quy đổi trực quan (chỉ đọc hiển thị phụ trợ, không dùng để phán định) */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return 'Phàm tục chưa nhập lưu';
  const p1 = part === 'Tiền Truyện';
  if (power >= 150000000000) return 'Chiến lực cảnh giới Long Thần Tối Cao';
  if (power >= 40000000000) return 'Chiến lực Siêu Thần Đỉnh Phong';
  if (power >= 9500000000) return 'Tương đương Chủ Thần Hệ Thống';
  if (power >= 2400000000) return 'Tương đương Thần Linh Trung Vị';
  if (power >= 720000000) return 'Tương đương Thần Linh Hạ Vị';
  if (power >= 450000000) return 'Cực cảnh Bán bộ Chân Thần';
  if (power >= 230000000) return 'Tương đương Bán Bộ Long Thần cấp 99';
  if (power >= 135000000) return p1 ? 'Tương đương Thiên Long Đỉnh Phong cao giai' : 'Tương đương Thiên Long Chân Thân cấp 99';
  if (power >= 80000000) return p1 ? 'Tương đương Thiên Long Đỉnh Phong cấp 99' : 'Tương đương Cấp Thiên Long cấp 99';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `Tương đương ${p1 ? 'Cấp Chủ Thần' : 'Siêu Việt Giả'} cấp ${lv}`;
  if (lv >= 91) return `Tương đương Cấp Ma Vương cấp ${lv}`;
  if (lv === 90) return 'Tương đương Chuẩn Phong Hào cấp 90';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['Phàm Nhân Giác Tỉnh', 'Hạ Cấp Sơ Giai', 'Hạ Cấp Đỉnh Phong', 'Trung Cấp Thực Chiến', 'Trung Cấp Tinh Anh', 'Thượng Cấp Sơ Giai', 'Thượng Cấp Đỉnh Phong', 'Tối Thượng Cấp', 'Chuẩn Ma Vương'];
  return `Tương đương ${titles[idx]} cấp ${lv}`;
}

/** Niên hạn tu vi Sinh vật thần thoại → Chiến lực cơ chuẩn */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. Phân tách Ba Vùng Nhân Chiến lực toàn chiều & Đường cong hội tụ Phàm–Thần ─────────
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// Hội tụ mượt Phàm–Thần: phàm trần (<=75) phát huy tối đa ưu thế thần mạch/siêu hoàn; từ 95–100+ thu hẹp dần tránh vỡ tuyến Long Thần Tối Cao
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  "Phế": -0.30, "Phổ thông": 0, "Ưu tú": 0.12, "Đỉnh cấp": 0.30, "Thần cấp": 0.80, "Siêu Thần cấp": 1.65,
});
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  "Phế": 0, "Phổ thông": 0, "Ưu tú": 0.04, "Đỉnh cấp": 0.08, "Thần cấp": 0.15, "Siêu Thần cấp": 0.22,
});
const NON_COMBAT_ULT_ATTR_RE = /^(?:Thực|Thực phẩm|Đan dược|Đan hương|Luyện đan|Luyện khí|Tri thức|Trù nghệ|Nấu nướng|Rèn đúc|Y dược|Y thuật|Nông canh|Trồng trọt|Thư họa|Kinh thương|Tài chính|Giám định|Chế phù|Sinh hoạt|Tạp nghệ|Công nghệ|Dệt may|Câu cá|No bụng|Ấm áp|Chua cay|Hương thơm|Mùi hương|Mùi hôi|Tỉnh táo|Béo ngậy|Lười biếng|食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/iu;
const ULT_QUALITY_FACTOR = Object.freeze({
  "Phế": 1.0, "Phổ thông": 1.0, "Ưu tú": 1.0, "Đỉnh cấp": 1.0, "Thần cấp": 0.60, "Siêu Thần cấp": 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^(?:Cực\s*[Tt]r[íi]\s*(?:[Cc]hi\s*)?|Cực\s*[Cc]h[íi]\s*(?:[Cc]hi\s*)?|极致(?:之)?)/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p['Thần Khí'])) {
    for (const a of (w && w['Thuộc tính']) || []) {
      if (!a || !a['Cực chí'] || !a['Tên gọi']) continue;
      const name = normalizeAttrName(a['Tên gọi']);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  "Phàm Huyết": 0.06, "Linh Huyết": 0.14, "Chân Linh": 0.35, "Đế Hoàng": 1.05, "Chí Tôn": 3.10, "Thái Sơ": 5.20,
});
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /chiến lực|giao chiến|đối địch|sát phạt|phá phòng|công phạt|cường công|bạo kích|phong mang|bá thể|bất bại|vượt cấp|vượt bậc|tử chiến|huyết chiến|thần uy|kiếm ý|thương ý|quyền ý|chùy ý|vô địch|hộ thể|giảm thương|áp chế đối thủ|战力|交战|对敌|杀伐|破防|攻伐/iu;
const LUCK_COMBAT_TIER = Object.freeze({ "Trắng": 0.03, "Vàng": 0.06, "Tím": 0.10, "Đỏ": 0.16, "Kim": 0.25, "Thải": 0.38, "Ách": -0.08, "Tuyệt": -0.12 });

const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ "Thân mình": 1.5, "Thân": 1.5, "Ngoại phụ": 1.35, "Ngoại phụ 2": 1.35, "Đầu": 1.3, "Tay phải": 1.1, "Tay trái": 1.0, "Chân trái": 0.9, "Chân phải": 0.9 });
const CORE_FORM_GAIN = Object.freeze({ "Long hạch": 0.12, "Đơn long hạch": 0.12, "Tinh thần Long hạch": 0.14, "Long hạch tinh thần": 0.14, "Đồng vị cộng chấn": 0.18, "Âm Dương bổ khuyết": 0.24, "Long hạch": 0.26, "Tam long hạch": 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ "Sơ thành": 0.04, "Tiểu thành": 0.08, "Đại thành": 0.14, "Viên mãn": 0.22 });

const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ "Trắng": 300, "Vàng": 3500, "Tím": 25000, "Đen": 250000, "Đỏ": 2500000 });
const ARTIFACT_SUPER_RE = /Long Thần Thương|Long Thần Chiến Giáp|Thăng Long Trụ|Thánh Thương True Longinus|Tam Xoa Kích|Ma Kiếm Gram|Ma Kiếm Gram|Ma Kiếm Gram|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương|Thiên Thánh Liệt Uyên Kích|Long Thần Hạch Tâm|Long Thần Chi Tâm|Vĩnh Hằng Chi Nhãn|Tam Giới Thẩm Phán Chi Kiếm|Hỗn Độn Chi Kiếm|Hận Địa Vô Hoàn|Thẩm Phán Thiên Bình|Siêu Thần Binh/iu;
const ARTIFACT_HALF_RE = /Bán Thần Binh|Ngụy Thần Binh|Sơ hình Thần Binh|Mảnh vỡ|Phỏng chế/iu;
const ARTIFACT_GAIN = Object.freeze({ "Bán Thần Binh": 0.25, "Thần Binh": 0.75, "Siêu Thần Binh": 1.85 });

const FUSION_SUPER_RE = /Long Thần Biến|Cửu Thải Thần Long|Song Thần Long Biến|Long Thần Tối Cao Dung Hợp/iu;
const FUSION_GOD_RE = /Song Thần Cộng Tồn|Phục Hoạt Chi Quang|Thôi Xán Trung Đích Điêu Linh|Hoàng Kim Chi Lộ|Cực Đống Trung Đích Sí Liệt|Thiên Đế Chi Chùy|Tử Kim Điệp Long Biến|Băng Sương Trung Đích Độc Vũ|Nữ Thần Điệp/iu;
const FUSION_TOP_RE = /U Minh Bạch Hổ|Yêu Mị|Băng Tuyết Phiêu Linh|Hoàng Kim Thánh Long|Thiên La Địa Võng/iu;
const FUSION_TIER_MUL = Object.freeze({ "Phổ thông": 1.8, "Đỉnh cấp": 2.8, "Thần cấp": 4.5, "Siêu Thần cấp": 8.0 });

const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { "Tên": 'Hoàng Hôn Thánh Thương Tuyệt Kích', "Khớp": /Hoàng Hôn Thánh Thương|True Longinus/iu, "Đỉnh": 450000000, "Phá phòng pháp tắc": true, "Rút cạn ma lực": true, "Cần tứ tuyệt": true, "Giải thích": 'Một đòn xuyên thủng mọi kết giới thần ma, triệt tiêu phòng ngự pháp tắc của mục tiêu' },
  { "Tên": 'Long Đạn Crimson Blaster', "Khớp": /Crimson Blaster|Long Đạn Xích Long/iu, "Đỉnh": 35000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Pháo kích ma lực Xích Long Đế nén cực hạn oanh tạc diện rộng' },
  { "Tên": 'Ma Kiếm Đế Hoàng Gram', "Khớp": /Ma Kiếm Gram|Gram/iu, "Đỉnh": 22000000, "Phá phòng pháp tắc": true, "Rút cạn ma lực": false, "Cần tứ tuyệt": true, "Giải thích": 'Đệ nhất Ma kiếm Đồ Long chém toạc giáp trụ và ma pháp hộ thể' },
  { "Tên": 'Thánh Kiếm Đồ Long Ascalon', "Khớp": /Ascalon/iu, "Đỉnh": 12000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Thánh kiếm Đồ Long gây sát thương khắc chế chí mạng lên Long tộc và Ác quỷ' },
  { "Tên": 'Mưa Quang Kiếm Thánh Đường', "Khớp": /Mưa Quang Kiếm|Excalibur/iu, "Đỉnh": 9000000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Hàng chục lưỡi kiếm ánh sáng thánh khiết liên hoàn xuyên phá cương khí' },
  { "Tên": 'Pháp Trận Hủy Diệt Gremory', "Khớp": /Pháp Trận Hủy Diệt|Ma Lực Hủy Diệt/iu, "Đỉnh": 1800000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Ma lực Hủy Diệt cô đặc nghiền nát mục tiêu trong phạm vi khóa chặt' },
  { "Tên": 'Huyết Độc Samael Chú Ấn', "Khớp": /Độc Samael|Samael/iu, "Đỉnh": 450000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Lời nguyền xà độc chuyên phế trừ sinh lực Rồng và Thần Xà' },
  { "Tên": 'Thánh Thủy Chúc Phúc Vũ Trang', "Khớp": /Thánh Thủy|Linh Đạn Thánh Quang/iu, "Đỉnh": 35000, "Phá phòng pháp tắc": false, "Rút cạn ma lực": false, "Cần tứ tuyệt": false, "Giải thích": 'Vũ khí thánh quang tiêu chuẩn của Giáo hội uy hiếp Ác quỷ Trung cấp trở xuống' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === 'Bán Thần Binh' || rawTier === 'Thần Binh' || rawTier === 'Siêu Thần Binh') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return 'Siêu Thần Binh';
  if (ARTIFACT_HALF_RE.test(text)) return 'Bán Thần Binh';
  return 'Thần Binh';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === 'Phổ thông' || rawTier === 'Đỉnh cấp' || rawTier === 'Thần cấp' || rawTier === 'Siêu Thần cấp') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return 'Siêu Thần cấp';
  if (FUSION_GOD_RE.test(text)) return 'Thần cấp';
  if (FUSION_TOP_RE.test(text)) return 'Đỉnh cấp';
  return 'Phổ thông';
}

/** Tầng bậc sinh mệnh: 0=Phàm tục, 1=Chân Thần giữ Thần vị, 2=Long Thần Tối Cao */
function lifeTierOf(p, part) {
  const seat = p && p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  const rank = (seat && seat['Thần giai']) || (p && p['Thần giai']) || '';
  if (rank === 'Long Thần Tối Cao') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** Tính Chiến lực cơ chuẩn tu vi (chưa nhân ba vùng trang bị) */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p['Cấp bậc Ma lực']) && isNum(p['Niên hạn tu vi']);
  if (isNum(p['Cấp bậc Ma lực'])) {
    base = basePowerAtLv(p['Cấp bậc Ma lực']);
    if (p['Cấp bậc Ma lực'] === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p['Cực hạn giai vị']]) base = Math.max(base, PEAK_BASE_POWER[p['Cực hạn giai vị']]);
      const sp = p['Tinh thần lực'] || {};
      if (!sp['Thần thức'] && spiritRealm(sp['Điểm số'], part) === 'Vô Hạn Thần Thức') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p['Niên hạn tu vi'], p['Cổ Long Vương']);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p['Thần đồ'] && p['Thần đồ']['Thần vị'];
  if (seat && GOD_BASE_POWER[seat['Thần giai']]) base = Math.max(base, GOD_BASE_POWER[seat['Thần giai']]);
  if (!seat && p['Thần giai'] && GOD_BASE_POWER[p['Thần giai']]) base = Math.max(base, GOD_BASE_POWER[p['Thần giai']]);
  return Math.max(8, Math.round(base));
}

/** Vùng nhân 1: Thiên phú Bản nguyên (Thần Khí × Huyết mạch & Khí vận; hỗ trợ 5 ô huyết mạch, đồng nguyên Long Thần, giải phóng dần khi cấp thấp & hội tụ Phàm–Thần) */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p['Cấp bậc Ma lực']) && isNum(p && p['Niên hạn tu vi']);
  const souls = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] !== 'Huyết mạch');
  const bloodRings = entriesOf(p && p['Thần Khí']).filter(([, w]) => w && w['Hình thái'] === 'Huyết mạch');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw['Phẩm chất'];
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`Thần Khí ${bestQuality} ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1]['Phẩm chất']] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1]['Phẩm chất']] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1]['Phẩm chất'] : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`Nội tại ${souls.length >= 3 ? 'Tam sinh' : 'Song sinh'} Thần Khí +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`Song tu Thần Khí – Khí Huyết +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join(', ') + (ult.names.length > 3 ? ` v.v. (${ult.names.length} mục)` : '');
      details.push(`Thuộc tính Cực trí (${label}) +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p['Ma lực tiên thiên']) && p['Ma lực tiên thiên'] >= 10) {
    soulSum += p['Ma lực tiên thiên'] >= 20 ? 0.12 : 0.05;
  }

  let sealRings = 0;
  const bList = entriesOf(p && p['Huyết mạch']).map(([bn, b]) => {
    const pur = clampN(isNum(b && b['Nồng độ']) ? b['Nồng độ'] : 60, 0, 100);
    const tier = (b && b['Phẩm cấp']) || (typeof bloodTier === 'function' && b ? bloodTier(b['Nguồn vị'], pur) : 'Phàm Huyết');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b['Giới hạn thức tỉnh']) && b['Giới hạn thức tỉnh'] > 0 ? b['Giới hạn thức tỉnh'] : 9);
    const wake = clampN(isNum(b && b['Tầng thức tỉnh']) ? b['Tầng thức tỉnh'] : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p['Niên hạn tu vi'], p['Cổ Long Vương']));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn} (${bList[0].tier}${subCnt > 0 ? ` + ${subCnt} mạch phụ` : ''}) +${Math.round(bg * 100)}%`);
    }
  }

  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw['Ấn thức tỉnh']) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`Khí Huyết Ấn Thức Tỉnh×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  if (p && p['Khí vận'] && isObj(p['Khí vận']['Từ khóa'])) {
    let lg = 0;
    for (const [, e] of entriesOf(p['Khí vận']['Từ khóa'])) {
      if (!e || e['Trạng thái'] !== 'Đang hiệu lực') continue;
      if (e['Phẩm cấp'] === 'Ách' || e['Phẩm cấp'] === 'Tuyệt') {
        if (/suy yếu|trọng thương|phản phệ|thể yếu|tổn hao/iu.test((e['Cái giá'] || '') + ' ' + (e['Hiệu quả'] || ''))) {
          lg += LUCK_COMBAT_TIER[e['Phẩm cấp']] || -0.08;
        }
      } else if (e['Hạng mục'] === 'Thể chất' || e['Hạng mục'] === 'Huyết mạch' || LUCK_COMBAT_RE.test(e['Hiệu quả'] || '')) {
        lg += LUCK_COMBAT_TIER[e['Phẩm cấp']] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`Khí vận mệnh cách ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r['Thần cấp']) { rg += 0.24; return; }
    const y = isNum(r['Niên hạn']) ? r['Niên hạn'] : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r['Cổ Long Vương'] || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      else rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
    }
  });
  return rg;
}

/** Vùng nhân 2: Cấu trúc tu vi (Ấn thức tỉnh chính & phụ, Quân Cờ Ác Quỷ 6 món + Ngoại phụ, Long hạch, Khế ước linh, Tinh thần lực, Bí pháp & Tự sáng tạo) */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p['Cấp bậc Ma lực']) && isNum(p && p['Niên hạn tu vi']);
  const souls = entriesOf(p && p['Thần Khí']).filter(([, sw]) => sw && sw['Hình thái'] !== 'Huyết mạch');

  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw['Ấn thức tỉnh']) && sw['Ấn thức tỉnh'].length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw['Ấn thức tỉnh']), q: SOUL_QUALITY_GAIN[sw['Phẩm chất']] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw['Ấn thức tỉnh'].length - a.sw['Ấn thức tỉnh'].length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`Cấu hình Ấn thức tỉnh${subRg >= 0.05 ? ' (kèm hoàn phụ)' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  const bones = entriesOf(p && p['Quân Cờ Ác Quỷ']);
  if (bones.length) {
    let bg = 0;
    const mainSlotSet = new Set();
    for (const [slot, b] of bones) {
      if (!b) continue;
      const isExt = slot === 'Ngoại phụ' || slot === 'Ngoại phụ 2';
      const wt = BONE_SLOT_WEIGHT[slot] || (isExt ? 1.35 : 1.0);
      if (!isExt && BONE_SLOT_WEIGHT[slot]) mainSlotSet.add(slot === 'Thân' ? 'Thân mình' : slot);
      const y = isNum(b['Niên hạn']) ? b['Niên hạn'] : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    const mainSlots = mainSlotSet.size;

    if (mainSlots >= 6) bg += 0.30;
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`Quân Cờ Ác Quỷ×${bones.length}${mainSlots >= 6 ? ' (cộng hưởng 6 bộ phận)' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  const coresRaw = p && p['Long hạch'];
  const cores = Array.isArray(coresRaw) ? coresRaw : isObj(coresRaw) ? Object.values(coresRaw) : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      const st = String(c['Giai đoạn'] || '');
      if (st === 'Ngưng thành' || st === 'Thoái biến') cg += CORE_FORM_GAIN[c['Hình thái']] || 0.12;
      else if (st === 'Sơ hình') cg += 0.04;
      else if (/Nứt|Vỡ/iu.test(st)) cg -= 0.16;
      else if (/Tổn thương/iu.test(st)) cg -= 0.10;
      else if (/Phong ấn/iu.test(st)) cg -= 0.06;
    }
    if (isBeastOnly && p['Niên hạn tu vi'] >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`Long hạch×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  let spg = 0;
  for (const [, sw] of entriesOf(p && p['Thần Khí'])) {
    for (const [, sp] of entriesOf(sw && sw['Khế ước linh'])) {
      if (!sp || (sp['Trạng thái'] && sp['Trạng thái'] !== 'Bình thường') || sp['Có ý thức'] === false) continue;
      const y = isNum(sp['Niên hạn']) ? sp['Niên hạn'] : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp['Cổ Long Vương'] || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`Khế ước linh hiệp chiến +${Math.round(spg * 100)}%`);
  }

  const sp = (p && p['Tinh thần lực']) || {};
  const L = isNum(p && p['Cấp bậc Ma lực']) ? p['Cấp bậc Ma lực'] : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p['Niên hạn tu vi'], p['Cổ Long Vương']))) : 0;
  if (sp['Thần thức'] && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('Phàm thân tu xuất Thần thức +45%');
  } else if (isNum(sp['Điểm số']) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp['Điểm số'], part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`Tinh thần vượt bậc (${SPIRIT_REALMS[curRealm]}) +${Math.round(sg * 100)}%`);
    }
  }

  let artG = 0;
  for (const [, a] of entriesOf(p && p['Bí pháp'])) {
    if (!a || (a['Thẻ bí pháp'] && a['Thẻ bí pháp']['Đang vận chuyển'] === false)) continue;
    const txt = `${a['Độ thuần thục'] || ''} ${a['Số tầng'] || ''}`;
    if (/viên mãn|hạo hãn|đại thành|nhập vi|đệ cửu|đệ bát|đệ thất|tầng 9|tầng 8|tầng 7|cực cảnh|圆满|大成/iu.test(txt)) artG += 0.08;
    else if (/tinh thông|tiểu thành|đệ lục|đệ ngũ|đệ tứ|tầng 6|tầng 5|tầng 4|giới tử|精通|小成/iu.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p['Tuyệt kỹ tự sáng']).map(([, m]) => {
    const prof = String((m && m['Độ thuần thục']) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`Bí pháp & Tuyệt học tự sáng tạo +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** Hệ số mặc Khải giáp Cấm Thủ (1–6 chữ) */
function calcArmorMul(armor, refLv) {
  if (!armor || armor['Trạng thái'] !== 'Đang trang bị') return 1;
  const w = clampN(Math.round(Number(armor['Số chữ']) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /cốt lõi|hạch tâm|核心/iu.test(armor['Hình thái'] || '') ? 0.6 : 1;
  const fitK = isNum(armor['Độ ăn ý']) ? clampN(0.5 + 0.5 * (clampN(armor['Độ ăn ý'], 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

const MANUAL_BUFF_MAP = Object.freeze({
  "Tăng nhẹ": 0.15, "Hỗ trợ tăng cường": 0.30, "Bí pháp bộc phát": 0.35, "Tạc hoàn tử chiến": 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  "Bị hạn chế nhẹ": 0.15, "Trọng thương suy yếu": 0.35, "Pháp tắc phong cấm": 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e['Tự động']) return 0;
  const label = `${name || ''} ${e['Mức độ'] || ''} ${e['Nguồn gốc'] || ''}`;
  const kind = e['Loại hình'];
  const tier = e['Mức độ'];
  if (kind === 'Hạn chế') {
    if (tier && MANUAL_DEBUFF_MAP[tier]) return -MANUAL_DEBUFF_MAP[tier];
    if (/phong cấm|phong ấn|cấm cố/iu.test(label)) return -0.55;
    if (/trọng thương|trọng sang|phản phệ/iu.test(label)) return -0.35;
    const raw = Math.abs(Number(e['Trị số']) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (kind === 'Gia thành') {
    if (/tạc hoàn|炸环/iu.test(label)) return 0.75;
    if (tier && MANUAL_BUFF_MAP[tier]) return Math.min(0.35, MANUAL_BUFF_MAP[tier]);
    const raw = Number(e['Trị số']) || 0;
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** Tính toàn bộ bảng Chiến lực một nhân vật */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p['Cấp bậc Ma lực']) ? p['Cấp bậc Ma lực'] : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p['Trang bị']) || {};

  for (const [wn, w] of entriesOf(p && p['Thần Khí'])) {
    if (w && w['Cấm Thủ Hóa'] === 'Đang triển khai') {
      const avatarG = w['Phẩm chất'] === 'Siêu Thần cấp' ? 0.48 : w['Phẩm chất'] === 'Thần cấp' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`Chân thân ${wn} triển khai +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  for (const [dn, d] of entriesOf(p && p['Lĩnh vực'])) {
    if (!d || d['Trạng thái'] !== 'Đang triển khai') continue;
    const pct = clampN(Number(d['Phần trăm gia thành']) || 0, 0, 200);
    const dg = (d['Tầng bậc'] === 'Thần cấp' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn} triển khai +${Math.round(dg * 100)}%`);
  }

  if (g['Khải giáp Cấm Thủ'] && g['Khải giáp Cấm Thủ']['Trạng thái'] === 'Đang trang bị') {
    armorMul = calcArmorMul(g['Khải giáp Cấm Thủ'], refLv);
    if (armorMul > 1.01) details.push(`Mặc Khải giáp Cấm Thủ ${g['Khải giáp Cấm Thủ']['Số chữ'] || 1} chữ ×${armorMul.toFixed(2)}`);
  }
  if (g['Thần trang cơ giáp'] && /lái|xuất chiến|khởi động|kích hoạt|tác chiến|đang dùng|trang bị/iu.test(g['Thần trang cơ giáp']['Trạng thái'] || '')) {
    mechFloor = MECH_POWER_FLOOR[g['Thần trang cơ giáp']['Màu sắc']] || 0;
  }

  const rawArts = entriesOf(p && p['Thần đồ'] && p['Thần đồ']['Thần binh']).filter(([, art]) => art && art['Đang trang bị'] !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /Long Thần Thương/iu.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương/iu.test(an) && !/Long Thần Thương/iu.test(an)) continue;
    const tier = inferArtifactTier(an, art['Phẩm cấp'], art['Giải thích']);
    const aff = clampN(isNum(art['Độ thân hòa']) ? art['Độ thân hòa'] : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /Long Thần Thương|Tam Giới Thẩm Phán Chi Kiếm/iu.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === 'Siêu Thần Binh' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? ` (cộng hưởng ${extraArts.map((x) => x.an).join(', ')})` : '';
    details.push(`Cầm ${bestArt.tier} "${bestArt.an}"${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === 'Siêu Thần Binh' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = {
        "Thần binh": bestArt.an,
        "Độ thân hòa": bestArt.aff,
        "Trừ khí huyết mỗi hiệp": hpCost,
        "Giải thích": `Phàm thân độ thân hòa thấp (${bestArt.aff}%) cưỡng ép thúc giục Siêu Thần Binh, mỗi hiệp phản phệ khoảng ${hpCost}% khí huyết`,
      };
    }
  }

  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p['Trạng thái hiệu lực'])) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18;
    else combat = Math.max(combat, mechFloor);
  }

  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p['Tài nguyên']) || {};
  const hp = isNum(res['Khí huyết hình chiếu']) ? res['Khí huyết hình chiếu'] : isNum(res['Khí huyết']) ? res['Khí huyết'] : 100;
  const wounds = Array.isArray(p && p['Thương thế']) ? p['Thương thế'].join(' ') : '';
  if (hp <= 0 || /hấp hối|thoi thóp/iu.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /trọng thương|đứt kinh mạch|tổn thương bản nguyên/iu.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res['Ma lực']) && res['Ma lực'] <= 0) {
    penaltyMul *= 0.24;
    details.push('Cạn kiệt Ma lực ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    "Thường thái": normal,
    "Thực chiến": combat,
    "Văn bản thường thái": fmtPower(normal),
    "Văn bản thực chiến": fmtPower(combat),
    "Bậc quy đổi": realmLvOfPower(combat),
    "Cảnh giới quy đổi": realmTextOfPower(combat, part),
    "Vùng nhân": {
      "Cơ chuẩn": base,
      "Bản nguyên": mOrigin,
      "Cấu trúc": mBuild,
      "Trạng thái": Math.round((combat / Math.max(1, normal)) * 100) / 100,
      "Chi tiết": details.slice(0, 8),
    },
    "Phụ tải Siêu Thần Binh": superBacklash,
  };
}

/** Hợp toán Dung hợp kỹ đang thi triển */
function applyActiveFusions(root, part) {
  if (!root || !root['Nhân vật chính']) return;
  const hero = root['Nhân vật chính'];
  const allPeople = { [hero['Họ tên'] || 'Nhân vật chính']: hero, ...(root['Nhân vật'] || {}) };
  const applyOne = (who) => {
    if (!who || !who['Chiến lực']) return;
    for (const [fn, fu] of entriesOf(who['Dung hợp kỹ'])) {
      if (!fu || fu['Trạng thái'] !== 'Đang thi triển') continue;
      const tier = inferFusionTier(fn, fu['Phẩm cấp'], fu['Hiệu quả']);
      const fit = clampN(isNum(fu['Độ ăn ý']) ? fu['Độ ăn ý'] : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu['Cộng sự']) ? fu['Cộng sự'] : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && partner['Chiến lực']) partnerSum += partner['Chiến lực']['Thực chiến'];
      }
      const fused = partnerSum > 0
        ? Math.round((who['Chiến lực']['Thực chiến'] + partnerSum) * mul)
        : Math.round(who['Chiến lực']['Thực chiến'] * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > who['Chiến lực']['Thực chiến']) {
        who['Chiến lực']['Thực chiến'] = fused;
        who['Chiến lực']['Văn bản thực chiến'] = fmtPower(fused);
        who['Chiến lực']['Bậc quy đổi'] = realmLvOfPower(fused);
        who['Chiến lực']['Cảnh giới quy đổi'] = realmTextOfPower(fused, part);
        who['Chiến lực']['Vùng nhân']['Trạng thái'] = Math.round((fused / Math.max(1, who['Chiến lực']['Thường thái'])) * 100) / 100;
        who['Chiến lực']['Vùng nhân']['Chi tiết'] = [
          `${partnerSum > 0 ? 'Kỹ năng dung hợp' : 'Tự thể dung hợp'} "${fn}" (${tier} · ×${shownMul.toFixed(1)})`,
          ...(who['Chiến lực']['Vùng nhân']['Chi tiết'] || []),
        ].slice(0, 8);
      }
      break;
    }
  };
  applyOne(hero);
  for (const [, npc] of entriesOf(root['Nhân vật'])) applyOne(npc);
}

// ───────── 3. So sánh tỷ lệ Chiến lực & Động cơ Xúc xắc đối kháng 2d10 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let situation;
  if (ratio >= 30) situation = 'Nghiền ép tuyệt đối';
  else if (ratio >= 10) situation = 'Nghiền ép';
  else if (ratio >= 3.2) situation = 'Áp chế vững';
  else if (ratio >= 1.5) situation = 'Chiếm ưu thế';
  else if (ratio > 0.66) situation = 'Ngang tài ngang sức';
  else if (ratio > 0.31) situation = 'Hơi lép vế';
  else if (ratio > 0.10) situation = 'Bị áp chế';
  else if (ratio > 0.033) situation = 'Bị nghiền ép';
  else situation = 'Tuyệt cảnh cách biệt';

  const stronger = ratio > 1.25 ? 'Nhân vật chính' : ratio < 0.8 ? 'Đối phương' : 'Tương đương';
  const escapeMode = deltaP <= -12;
  const invText = ratio >= 1
    ? `Thực chiến của Nhân vật chính gấp khoảng ${fmtRatio} đối phương`
    : `Thực chiến của đối phương gấp khoảng ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} lần Nhân vật chính`;
  return {
    "Tỷ lệ": ratio >= 0.1 ? Math.round(ratio * 100) / 100 : Math.round(ratio * 100000) / 100000,
    "Văn bản tỷ lệ": fmtRatio,
    "Cục diện": situation,
    "Bên mạnh": stronger,
    "Hiệu chỉnh xúc xắc": deltaP,
    "Chế độ thoát thân": escapeMode,
    "Giải thích": `${invText} (hiệu chỉnh chiến lực xúc xắc ${deltaP >= 0 ? '+' + deltaP : deltaP})`,
  };
}

const COUNTER_PAIRS = Object.freeze([
  [/Quang minh|Thần thánh|Thái dương|Thánh quang/iu, /Hắc ám|Tà ác|Tử linh|Oán linh|Thâm uyên|Quỷ/iu],
  [/Băng|Hàn|Tuyết/iu, /Hỏa|Viêm|Sí/iu],
  [/Chí dương|Thuần dương|Liệt dương/iu, /Chí âm|Cực âm|U minh/iu],
  [/Sinh mệnh|Sáng sinh/iu, /Tử vong|Tịch diệt|Hủy diệt/iu],
  [/Lôi|Lôi đình|Thiên lôi/iu, /Tà|Âm hồn|Tử linh/iu],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p['Thần Khí'])) {
    for (const a of (w && w['Thuộc tính']) || []) {
      if (!a || !a['Tên gọi']) continue;
      const name = normalizeAttrName(a['Tên gọi']);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a['Cực chí'] && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`Cực trí chi ${u} áp chế đồng thuộc tính +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`Bị Cực trí chi ${u} của địch áp chế -2`); break; }
  }
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('Cực trí thuộc tính khắc chế +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('Bị Cực trí thuộc tính của địch khắc chế -2'); break; }
  }
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`Cực trí chi ${haCombat[0]} áp chế đối thủ thường +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`Bị Cực trí chi ${faCombat[0]} của địch áp chế -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero['Bí pháp']) || {}).join(' ');
  let hit = 0;
  for (const re of [/Tiên Thuật Nội Khí/iu, /Ma Nhãn Thấu Thị/iu, /Bộ Pháp Knight Thần Tốc/iu, /Đấu Khí Cương Quyền|Long Thủ Chuyển Di/iu]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat['Nhân vật chính']) || {};
  const shells = (h['Trang bị'] && h['Trang bị']['Linh đạn chiến thuật']) || {};
  const bag = (stat && stat['Hành trang']) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh['Số lượng'] > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh['Cấp độ']) || 1), 1, 12);
      return {
        "Hạng mục": 'Linh đạn chiến thuật', "Tên gọi": sn, "Cấp độ": lv, "Đỉnh": SHELL_PEAK_POWER[lv] || 1000,
        "Phá phòng pháp tắc": lv >= 12, "Rút cạn ma lực": false, "Đường dẫn kho": 'Linh đạn chiến thuật',
        "Giải thích": `Linh đạn ma pháp định trang cấp ${lv} uy lực đỉnh ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw['Khớp'].test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it['Số lượng'] > 0 && hw['Khớp'].test(bn));
    if (!bagHit) continue;
    let peak = hw['Đỉnh'];
    let canPierce = hw['Phá phòng pháp tắc'];
    if (hw['Cần tứ tuyệt'] && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      "Hạng mục": 'Tuyệt thế ám khí', "Tên gọi": bagHit[0], "Đỉnh": peak, "Phá phòng pháp tắc": canPierce, "Rút cạn ma lực": hw['Rút cạn ma lực'],
      "Đường dẫn kho": 'Hành trang', "Giải thích": hw['Giải thích'] + (hw['Cần tứ tuyệt'] && !canPierce ? ' (chưa tu thành Tứ Đại Bí Thuật Tam Giới, chưa kích hoạt cực cảnh bỏ qua phòng ngự)' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ "Sân nhà đại ưu": 2, "Có chút địa lợi": 1, "Trung lập": 0, "Địa hình bất lợi": -1, "Tuyệt địa bị kìm": -2 });
const INIT_MOD = Object.freeze({ "Đánh lén đắc thủ": 2, "Chiếm trước tiên cơ": 1, "Giao phong bình thường": 0, "Bị tập kích vội": -2, "Rơi vào phục kích": -3 });
const FOE_STATE_MOD = Object.freeze({ "Bình thường": 0, "Khinh địch chủ quan": 2, "Phân tâm bị kìm": 2, "Tử chiến cuồng bạo": -1 });
const TACTIC_META = Object.freeze({
  "Giao phong thường quy": { mod: 0, atkScale: 1, defScale: 1, label: 'Giao phong thường quy' },
  "Dốc toàn lực cường công": { mod: 1, atkScale: 1.25, defScale: 1.25, label: 'Dốc toàn lực cường công (thương tích hai bên tăng, tiêu hao ma lực gấp đôi)' },
  "Du đấu tích thế": { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: 'Du đấu tích thế (hiệp này giảm nửa tổn thất, hiệp sau Tích thế +2)' },
  "Tử thủ chống đỡ": { mod: 1, atkScale: 0.2, defScale: 0.45, label: 'Tử thủ chống đỡ (bỏ cường công, ép giảm mạnh thương tích bản thân)' },
  "Át chủ bài sát khí": { mod: 1, atkScale: 1.35, defScale: 1.1, label: 'Át chủ bài sát khí (dốc lực tung đòn quyết định)' },
  "Cưỡng ép đột vây": { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: 'Cưỡng ép đột vây (kiểm định thoát khỏi chiến trường)' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** Tạo ngẫu nhiên thực《Kiểm định xúc xắc đối kháng hiệp này》 (chỉ chạy khi đang giao chiến hoặc người chơi chọn chiến thuật) */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || 'Tiền Truyện';
  const H = (stat && stat['Nhân vật chính']) || {};
  const B = (stat && stat['Chiến đấu']) || {};
  const heroP = (H['Chiến lực'] && H['Chiến lực']['Thực chiến']) || calcPersonPower(H, part)['Thực chiến'];

  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B['Đối thủ']);
  if (oppEntries.length) {
    const picked = (B['Chiến thuật'] && B['Chiến thuật']['Mục tiêu'] && B['Đối thủ'][B['Chiến thuật']['Mục tiêu']])
      ? [B['Chiến thuật']['Mục tiêu'], B['Đối thủ'][B['Chiến thuật']['Mục tiêu']]]
      : oppEntries.slice().sort((a, b) => ((b[1]['Chiến lực'] && b[1]['Chiến lực']['Thực chiến']) || 0) - ((a[1]['Chiến lực'] && a[1]['Chiến lực']['Thực chiến']) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj['Hồ sơ'] && stat['Nhân vật'] ? stat['Nhân vật'][oppObj['Hồ sơ']] : null;
  } else if (B['Chiến thuật'] && B['Chiến thuật']['Mục tiêu'] && stat && stat['Nhân vật'] && stat['Nhân vật'][B['Chiến thuật']['Mục tiêu']]) {
    oppName = B['Chiến thuật']['Mục tiêu'];
    linkedNpc = stat['Nhân vật'][oppName];
  } else if (opts.ambushNpc && stat && stat['Nhân vật'] && stat['Nhân vật'][opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat['Nhân vật'][oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj['Chiến lực'] && oppObj['Chiến lực']['Thực chiến'])
    || (linkedNpc && linkedNpc['Chiến lực'] && linkedNpc['Chiến lực']['Thực chiến'])
    || calcPersonPower(foeProfile, part)['Thực chiến'];
  const manualKiller = !!(B['Chiến thuật'] && B['Chiến thuật']['Chỉ lệnh'] === 'Át chủ bài sát khí');

  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      "Chế độ": 'Nghiền ép dọn sân',
      "Hiệp": (Number(B['Hiệp']) || 0) + 1,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": heroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": comparePower(heroP, foeP)['Văn bản tỷ lệ'],
      "Chiến thuật": 'Ra tay nghiền ép',
      "Xúc xắc phe ta": null,
      "Xúc xắc đối phương": null,
      "Chi tiết hiệu chỉnh": [`Chiến lực thực chiến áp đảo hơn 50 lần (${fmtPower(heroP)} vs ${fmtPower(foeP)}), miễn kiểm định một hiệp chế địch`],
      "Điểm thắng ròng": 20,
      "Mức độ": 'Càn quét áp đảo',
      "Trừ máu địch": [50, 100],
      "Trừ máu phe ta": [0, 0],
      "Sát khí đã dùng": null,
      "Chủ động sát khí": false,
    };
  }

  const tacKey = (B['Chiến thuật'] && TACTIC_META[B['Chiến thuật']['Chỉ lệnh']]) ? B['Chiến thuật']['Chỉ lệnh'] : (opts.forceEscape ? 'Cưỡng ép đột vây' : 'Giao phong thường quy');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B['Chiến thuật'] && B['Chiến thuật']['Sát khí'], userText);
  const effHeroP = weapon ? Math.max(heroP, weapon['Đỉnh']) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  mods.push(`Tỷ lệ chiến lực ${cmp['Văn bản tỷ lệ']} (ΔP ${cmp['Hiệu chỉnh xúc xắc'] >= 0 ? '+' + cmp['Hiệu chỉnh xúc xắc'] : cmp['Hiệu chỉnh xúc xắc']})`);
  if (weapon) mods.push(`Động dụng ${weapon['Hạng mục']} "${weapon['Tên gọi']}" (đỉnh ${fmtPower(weapon['Đỉnh'])})`);

  const press = oppObj && oppObj['Áp chế huyết mạch'];
  if (press && press['Phương hướng']) {
    const pm = press['Uy áp'] ? 1 : Math.min(3, Math.max(1, press['Chênh lệch'] || 1));
    if (press['Phương hướng'] === 'Ta áp chế đối phương') { myMod += pm; mods.push(`${press['Uy áp'] ? 'Uy áp huyết mạch' : 'Áp chế huyết mạch'} +${pm}`); }
    else { myMod -= pm; mods.push(`Chịu ${press['Uy áp'] ? 'uy áp' : 'áp chế'} huyết mạch -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B['Phe ta']) ? B['Phe ta'].filter((n) => n && n !== H['Họ tên']).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`Phe ta ${allyCnt} đánh ${foeCnt} hợp kích +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`Lấy ${allyCnt} địch ${foeCnt} bị vây -${m}`); }

  if (stat && stat['Cốt lõi tự sự'] && stat['Cốt lõi tự sự']['Cốt lõi'] === 'Tố Giảm Cầu Không' && isNum(stat['Cốt lõi tự sự']['Độ Không']) && stat['Cốt lõi tự sự']['Độ Không'] >= 25) {
    const km = Math.min(3, Math.floor(stat['Cốt lõi tự sự']['Độ Không'] / 30));
    if (km > 0) { myMod += km; mods.push(`Tố Giảm Cầu Không · Trừng minh sơ hở +${km}`); }
  }
  if (isNum(B['Tích thế']) && B['Tích thế'] > 0) {
    const poise = clampN(B['Tích thế'], 0, 4);
    myMod += poise;
    mods.push(`Du đấu tích thế hiệp trước +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  const sit = B['Thế trận'] || {};
  const roundNo = (Number(B['Hiệp']) || 0) + 1;
  const terM = TERRAIN_MOD[sit['Địa lợi']] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`Địa lợi · ${sit['Địa lợi']} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit['Tiên thủ']] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`Tiên thủ hiệp đầu · ${sit['Tiên thủ']} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit['Trạng thái địch']] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`Địch ${sit['Trạng thái địch']} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  if (weapon && weapon['Phá phòng pháp tắc'] && cmp['Hiệu chỉnh xúc xắc'] <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H['Tinh thần lực'] && H['Tinh thần lực']['Cảnh giới']) || '');
    const eyeMod = (H['Tinh thần lực'] && H['Tinh thần lực']['Thần thức'] ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit['Trạng thái địch']] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`Kiểm định xuyên thấu phá phòng pháp tắc (đồng thuật tinh thần +${eyeMod} vs cảnh giác hộ thể địch +${foeGuard})`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      "Chế độ": 'Phá phòng pháp tắc',
      "Hiệp": roundNo,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": heroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
      "Chiến thuật": `${tacKey} · ${weapon['Tên gọi']}`,
      "Xúc xắc phe ta": myRoll,
      "Xúc xắc đối phương": foeRoll,
      "Chi tiết hiệu chỉnh": mods,
      "Điểm thắng ròng": pierceNet,
      "Mức độ": hit ? 'Phá phòng trọng thương' : 'Phá phòng chệch hướng',
      "Trừ máu địch": hit ? [15, 32] : [0, 5],
      "Khí huyết tối thiểu địch": foeIsGod ? 50 : 1,
      "Trừ máu phe ta": hit ? [0, 20] : [15, 45],
      "Sát khí đã dùng": weapon,
      "Chủ động sát khí": manualKiller,
      "Tích thế hiệp sau": 0,
    };
  }

  const totalAdv = cmp['Hiệu chỉnh xúc xắc'] + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /Mẫn công|Không gian|Phi hành/iu.test(`${activeW['Hệ'] || ''} ${(activeW['Thuộc tính'] || []).map((a) => a['Tên gọi']).join(' ')}`)) {
      escMod += 2;
      mods.push('Mẫn công / Không gian cơ động đột vây +2');
    }
    if (/Bộ Pháp Knight Thần Tốc|Thuấn Di|Truyền tống không gian|Hãn Hải Càn Khôn Tráo|Ẩn thân/iu.test(Object.keys(H['Bí pháp'] || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('Thân pháp bí bảo yểm trợ +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = 'Thoát thân thành công'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = 'Khổ chiến cầm cự'; myLoss = [12, 35]; }
    else { tier = 'Đột vây trúng thương'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('Chênh lệch thực lực quá 30 lần: tự động chuyển sang kiểm định sinh cơ thoát thân');
    return {
      "Chế độ": 'Kiểm định thoát thân',
      "Hiệp": roundNo,
      "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
      "Tên đối phương": oppName,
      "Chiến lực phe ta": effHeroP,
      "Chiến lực đối phương": foeP,
      "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
      "Chiến thuật": tac.escape ? 'Cưỡng ép đột vây' : 'Tuyệt cảnh chu toàn',
      "Xúc xắc phe ta": myRoll,
      "Xúc xắc đối phương": foeRoll,
      "Chi tiết hiệu chỉnh": mods,
      "Điểm thắng ròng": escNet,
      "Mức độ": tier,
      "Trừ máu địch": [0, 3],
      "Trừ máu phe ta": myLoss,
      "Sát khí đã dùng": weapon,
      "Chủ động sát khí": manualKiller,
      "Tích thế hiệp sau": 0,
    };
  }

  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp['Hiệu chỉnh xúc xắc'] <= -6) net = Math.min(net, 3);
  else if (cmp['Hiệu chỉnh xúc xắc'] <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = 'Càn quét áp đảo'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = 'Chiếm ưu phá phòng'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = 'Cân bằng ăn miếng trả miếng'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = 'Bị đẩy lùi trúng thương'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = 'Thất bại trọng thương'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    "Chế độ": 'Đối kháng trực diện',
    "Hiệp": roundNo,
    "Tên phe ta": H['Họ tên'] || 'Nhân vật chính',
    "Tên đối phương": oppName,
    "Chiến lực phe ta": effHeroP,
    "Chiến lực đối phương": foeP,
    "Văn bản tỷ lệ": cmp['Văn bản tỷ lệ'],
    "Chiến thuật": tacKey,
    "Xúc xắc phe ta": myRoll,
    "Xúc xắc đối phương": foeRoll,
    "Chi tiết hiệu chỉnh": mods,
    "Điểm thắng ròng": net,
    "Mức độ": tier,
    "Trừ máu địch": foeLoss,
    "Trừ máu phe ta": myLoss,
    "Sát khí đã dùng": weapon,
    "Chủ động sát khí": manualKiller,
    "Tích thế hiệp sau": tac.poiseNext ? clampN((Number(B['Tích thế']) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

function formatVerdictPrompt(v) {
  if (!v) return '';
  const dH = v['Xúc xắc phe ta'], dF = v['Xúc xắc đối phương'];
  const diceLine = dH && dF
    ? `Phe ta 2d10 [${dH.d1}+${dH.d2}${dH.crit ? (dH.crit > 0 ? ' Song thập đại vận+2' : ' Song nhất thất thủ-2') : ''}] vs Địch 2d10 [${dF.d1}+${dF.d2}${dF.crit ? (dF.crit > 0 ? ' +2' : ' -2') : ''}]｜Điểm thắng ròng ${v['Điểm thắng ròng'] >= 0 ? '+' + v['Điểm thắng ròng'] : v['Điểm thắng ròng']}`
    : 'Chênh lệch áp đảo, miễn kiểm định';
  const lines = [
    '<Kiểm định xúc xắc đối kháng hiệp này>',
    `【Xúc xắc đối kháng 2d10 · Hiệp ${v['Hiệp']} · ${v['Chế độ']}】`,
    `- Đối trận: ${v['Tên phe ta']} (Thực chiến ${fmtPower(v['Chiến lực phe ta'])}) vs ${v['Tên đối phương']} (Thực chiến ${fmtPower(v['Chiến lực đối phương'])}, tỷ lệ ${v['Văn bản tỷ lệ']})｜Chiến thuật: ${v['Chiến thuật']}`,
    `- Gieo xúc xắc: ${diceLine}`,
    `- Hiệu chỉnh: ${(v['Chi tiết hiệu chỉnh'] || []).join('; ')}`,
    `- Mức độ giao phong hiệp này: 【${v['Mức độ']}】 (tham khảo tổn thất: Khí huyết địch khoảng −${v['Trừ máu địch'][0]}%～${v['Trừ máu địch'][1]}%${v['Khí huyết tối thiểu địch'] ? ` [thân thần chân chính giữ tối thiểu ${v['Khí huyết tối thiểu địch']}%]` : ''}, Khí huyết phe ta khoảng −${v['Trừ máu phe ta'][0]}%～${v['Trừ máu phe ta'][1]}%).`,
    '- Quy tắc tự sự & thu chiến: Nếu hiệp này đôi bên tiếp tục giao thủ, hãy tham khảo mức độ xúc xắc và tỷ lệ chiến lực trên để miêu tả diễn biến công thủ và biến động tài nguyên/thương thế; nếu kịch bản đã phân thắng bại, thoát vây, đình chiến, giảng hòa hoặc chuyển sang đi đường thường ngày, chỉ cần đổi /Chiến đấu/Đang giao chiến thành false và dọn sạch /Chiến đấu/Đối thủ là thu chiến không tổn thất.',
  ];
  if (v['Sát khí đã dùng']) {
    lines.push(`- Nhắc tiêu hao át chủ bài: Nếu lượt này thực sự kích phát "${v['Sát khí đã dùng']['Tên gọi']}", hãy đồng bộ trừ số lượng trong kho${v['Sát khí đã dùng']['Rút cạn ma lực'] ? ' và đưa Ma lực nhân vật chính về 0' : ''}.`);
  }
  lines.push('</Kiểm định xúc xắc đối kháng hiệp này>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice: ghi sổ xúc xắc đối kháng (tiến hiệp/tích thế, khấu trừ đạn dược; không khóa máu, không cấm thu chiến) ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next['Nhân vật chính']) || !isObj(next['Chiến đấu'])) return null;
  const H = next['Nhân vật chính'];
  const prevH = (prev && prev['Nhân vật chính']) || {};
  const B = next['Chiến đấu'];
  const prevB = (prev && prev['Chiến đấu']) || {};
  if (!verdict) {
    B['Phán quyết'] = null;
    return null;
  }

  const hpField = (next['Thời không'] && next['Thời không']['Tầng thời gian'] === 'Thế giới ảo') ? 'Khí huyết hình chiếu' : 'Khí huyết';
  const getHp = (p) => {
    const r = (p && p['Tài nguyên']) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r['Khí huyết']) ? r['Khí huyết'] : 100;
  };

  let fought = !!B['Đang giao chiến'];
  if (!fought) {
    const oppName = verdict['Tên đối phương'];
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB['Đối thủ'] && prevB['Đối thủ'][oppName]) || (prev && prev['Nhân vật'] && prev['Nhân vật'][oppName]) || null;
    const curOpp = (B['Đối thủ'] && B['Đối thủ'][oppName]) || (next['Nhân vật'] && next['Nhân vật'][oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev['Nhân vật'] && (oppName in prev['Nhân vật']) && !(oppName in (next['Nhân vật'] || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B['Chiến thuật'] = null;
  if (!fought) {
    B['Hiệp'] = 0;
    B['Tích thế'] = 0;
    B['Phán quyết'] = null;
    return null;
  }

  const wp = verdict['Chủ động sát khí'] ? verdict['Sát khí đã dùng'] : null;
  if (wp) {
    if (wp['Đường dẫn kho'] === 'Linh đạn chiến thuật') {
      const prevCnt = (prevH['Trang bị'] && prevH['Trang bị']['Linh đạn chiến thuật'] && prevH['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']] && prevH['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']]['Số lượng']) || 0;
      const curSh = H['Trang bị'] && H['Trang bị']['Linh đạn chiến thuật'] && H['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']];
      if (curSh && curSh['Số lượng'] >= prevCnt && prevCnt > 0) {
        curSh['Số lượng'] = prevCnt - 1;
        if (curSh['Số lượng'] <= 0) delete H['Trang bị']['Linh đạn chiến thuật'][wp['Tên gọi']];
      }
    } else if (wp['Đường dẫn kho'] === 'Hành trang') {
      const prevCnt = (prev && prev['Hành trang'] && prev['Hành trang'][wp['Tên gọi']] && prev['Hành trang'][wp['Tên gọi']]['Số lượng']) || 0;
      const curIt = next['Hành trang'] && next['Hành trang'][wp['Tên gọi']];
      if (curIt && curIt['Số lượng'] >= prevCnt && prevCnt > 0) {
        curIt['Số lượng'] = prevCnt - 1;
        if (curIt['Số lượng'] <= 0) delete next['Hành trang'][wp['Tên gọi']];
      }
    }
    if (wp['Rút cạn ma lực'] && H['Tài nguyên'] && H['Tài nguyên']['Ma lực'] > 0) {
      H['Tài nguyên']['Ma lực'] = 0;
    }
  }

  if (B['Đang giao chiến']) {
    B['Hiệp'] = verdict['Hiệp'];
    B['Tích thế'] = verdict['Tích thế hiệp sau'] || 0;
  } else {
    B['Hiệp'] = 0;
    B['Tích thế'] = 0;
  }
  B['Phán quyết'] = JSON.parse(JSON.stringify(verdict));
  return null;
}


const CN_DIGIT = '0123456789';
// Chữ số từ 0–9999 (đủ dùng để hiển thị niên hạn, điểm số)
function cnSmall(n) {
  n = Math.floor(n);
  if (n === 0) return 'không';
  const units = [['nghìn ', 1000], ['trăm ', 100], ['mươi ', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += 'lẻ '; out += (d === 1 && u === 'mươi ' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? 'lẻ ' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + ' ức ' + (wan % 10000 ? cnSmall(wan % 10000) + ' vạn ' : '');
  return cnSmall(wan) + ' vạn ' + (rest ? (rest < 1000 ? 'lẻ ' : '') + cnSmall(rest) : '');
}

// "3.2 vạn" "mười vạn năm" "32000" "hai mươi vạn" → số; không nhận ra trả về null
const CN_VAL = { 'không': 0, 'linh': 0, 'lẻ': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'lưỡng': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'sáu': 6, 'bảy': 7, 'tám': 8, 'chín': 9, 'nhất': 1, 'nhị': 2, 'nhì': 2, 'tam': 3, 'tứ': 4, 'ngũ': 5, 'lục': 6, 'thất': 7, 'bát': 8, 'cửu': 9 };
// Tách theo TỪ (tiếng Việt viết cách nhau bằng dấu cách), không duyệt từng ký tự như chữ Hán.
// "ba" "mười hai" "hai mươi lăm" "một vạn ba nghìn" "một trăm linh năm" → số; không nhận ra trả về null
function parseCnInt(s) {
  const toks = String(s).toLowerCase().split(/\s+/u).filter(Boolean);
  let total = 0, section = 0, num = 0, seen = false;
  for (const t of toks) {
    if (t in CN_VAL) { num = CN_VAL[t]; seen = true; }
    else if (t === 'mười' || t === 'mươi' || t === 'thập') { section += (num || 1) * 10; num = 0; seen = true; }
    else if (t === 'trăm' || t === 'bách') { section += (num || 1) * 100; num = 0; seen = true; }
    else if (t === 'nghìn' || t === 'ngàn') { section += (num || 1) * 1000; num = 0; seen = true; }
    else if (t === 'vạn') { total += (section + num || 1) * 1e4; section = 0; num = 0; seen = true; }
    else if (t === 'triệu') { total += (section + num || 1) * 1e6; section = 0; num = 0; seen = true; }
    else if (t === 'ức') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; seen = true; }
    else return null;
  }
  return seen ? total + section + num : null;
}
// "3.2 vạn" "mười vạn năm" "32000" "hai mươi vạn" → số; không nhận ra trả về null
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  const s = v.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/[,，]/g, '').replace(/\s+/g, ' ').trim()
    .replace(/\s*(?:chữ\s*đấu\s*khải|chữ|字斗铠|字|cấp|điểm|%|％)$/iu, '').replace(/(?<=\d)\s*năm$/iu, '').replace(/\s+năm$/iu, (m, off, str) => (/(?:^|\s)(?:linh|lẻ)$/iu.test(str.slice(0, off)) ? m : '')).replace(/^(?:khoảng|gần|hơn|xấp xỉ|ước chừng)\s+/iu, '');
  if (!s) return null;
  let m = s.match(/^(-?\d+(?:\.\d+)?)\s*(nghìn|ngàn|vạn|triệu|ức)?$/iu);
  if (m) {
    const u = (m[2] || '').toLowerCase();
    const mul = u === 'nghìn' || u === 'ngàn' ? 1e3 : u === 'vạn' ? 1e4 : u === 'triệu' ? 1e6 : u === 'ức' ? 1e8 : 1;
    return Number(m[1]) * mul;
  }
  m = s.match(/^(-?\d+(?:\.\d+)?)\s*vạn\s*(\d+)$/iu);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
  return parseCnInt(s);
}

// ───────── Ngày Kỷ nguyên DxD ─────────
// Khóa ngày = năm×10000 + tháng×100 + ngày; "Trước N năm" là năm âm. Chỉ dùng để so sánh trước sau.
// Ngày Kỷ nguyên DxD: cách viết chuẩn là “Ngày 11 tháng 03 năm 2644 Kỷ nguyên DxD” / “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD”;
// khoảng thời gian: “Ngày 07 tháng 06 năm 97346 trước Kỷ nguyên DxD đến ngày 06 tháng 06 năm 2655”. Vẫn đọc được các kiểu cũ (“Kỷ nguyên DxD 2644 năm 03 tháng 11 ngày”).
function parseViDate(text) {
  const raw = String(text == null ? '' : text).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).trim();
  const mCn = raw.replace(/\s+/g, '').replace(/^斗罗历/u, '').match(/^(前)?(\d{1,9})年(\d{1,2})月(\d{1,2})日$/u);
  if (mCn) return { bc: !!mCn[1], y: +mCn[2], m: +mCn[3], d: +mCn[4] };
  const s = raw.replace(/\s+/g, ' ').toLowerCase();
  if (!/^(?:kỷ nguyên dxd\s*|lịch dxd\s*|công nguyên\s*|đấu la lịch\s*)?(?:trước|ngày|tháng|năm|\d)/u.test(s)) return null;
  const bc = /trước/u.test(s);
  let m;
  if ((m = s.match(/ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*năm\s*(\d{1,9})/u))) return { bc, y: +m[3], m: +m[2], d: +m[1] };
  if ((m = s.match(/tháng\s*(\d{1,2})\s*năm\s*(\d{1,9})/u))) return { bc, y: +m[2], m: +m[1], d: null };
  if ((m = s.match(/năm\s*(\d{1,9})\s*tháng\s*(\d{1,2})\s*ngày\s*(\d{1,2})/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };
  if ((m = s.match(/năm\s*(\d{1,9})\s*ngày\s*(\d{1,2})\s*tháng\s*(\d{1,2})/u))) return { bc, y: +m[1], m: +m[3], d: +m[2] };
  if ((m = s.match(/(\d{1,9})\s*năm\s*(\d{1,2})\s*tháng\s*(\d{1,2})\s*ngày/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };
  if ((m = s.match(/(\d{1,9})\s*năm\s*(\d{1,2})\s*tháng/u))) return { bc, y: +m[1], m: +m[2], d: null };
  if ((m = s.match(/(\d{1,9})\s*năm/u))) return { bc, y: +m[1], m: null, d: null };
  if ((m = s.match(/năm\s*(\d{1,9})/u))) return { bc, y: +m[1], m: null, d: null };
  return null;
}
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const p = parseViDate(text);
  if (!p) return null;
  const y = (p.bc ? -1 : 1) * p.y, mo = p.m || 1, d = p.d || 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return 'ngày ' + pad2(d) + ' tháng ' + pad2(m) + ' năm ' + Math.abs(y) + (y < 0 ? ' trước' : '');
}
const fmtDate = (k) => 'N' + fmtKey(k).slice(1) + ' Kỷ nguyên DxD';
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + ' đến ' + fmtKey(b));
// Đổi qua lại giữa khóa ngày và số thứ tự ngày dương lịch (dùng tính bộ đếm ngược Tử kiếp, thời hạn sau khai cuộc)
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['Tiền Truyện', 'DxD Đầu', 'DxD Sau', 'Shin DxD']);
const PART_START = Object.freeze({ "Tiền Truyện": 20050401, "DxD Đầu": 20090401, "DxD Sau": 20090901, "Shin DxD": 20100401 });

const ALIAS = Object.freeze({
  "Tầng thời gian": { "Hiện thực": 'Lịch sử thực tế', "Chân thực": 'Lịch sử thực tế', "Lịch sử": 'Lịch sử thực tế', "Thế giới chính": 'Lịch sử thực tế', "High School DxD": 'Lịch sử thực tế', "Ảo": 'Thế giới ảo', "Thăng Linh Đài": 'Thế giới ảo', "Mộng cảnh": 'Huyễn cảnh', "Huyễn tượng": 'Huyễn cảnh', "Bí cảnh": 'Tiểu thế giới' },
  "Trạng thái sự kiện": { "Xảy ra": 'Đã xảy ra', "Đã hoàn thành": 'Đã xảy ra', "Hoàn thành": 'Đã xảy ra', "Viết lại": 'Đã sửa đổi', "Bị viết lại": 'Đã sửa đổi', "Sẽ không xảy ra": 'Không thể xảy ra', "Hủy bỏ": 'Không thể xảy ra', "Không thể xảy ra": 'Không thể xảy ra', "Chờ xảy ra": 'Chưa xảy ra', "Đang diễn ra": 'Chưa xảy ra' },
  "Trạng thái hồ điệp": { "Khuếch tán": 'Khuếch tán', "Đang khuếch tán": 'Khuếch tán', "Đang diễn ra": 'Khuếch tán', "Thu hẹp": 'Thu hẹp', "Đang thu hẹp": 'Thu hẹp', "Đã thu hẹp": 'Thu hẹp' },
  "Phạm vi ảnh hưởng": { "Thiên": 'Bản thiên', "Phần": 'Bản phần', "Bản bộ": 'Bản phần', "Vĩnh viễn": 'Xuyên phần', "Toàn cục": 'Xuyên phần' },
  "Xuất thân": { "Người": 'Nhân loại', "Kẻ ngoại lai": 'Nhân loại', "Thú": 'Sinh vật thần thoại', "Sinh vật thần thoại hóa hình": 'Sinh vật thần thoại' },
  "Lai lịch": { "Thổ dân": 'Thổ dân', "Bản địa": 'Thổ dân', "Người bản địa": 'Thổ dân', "Xuyên không": 'Người xuyên không', "Kẻ ngoại lai": 'Người xuyên không', "Người trùng sinh": 'Người xuyên không' },
  "Hình thái": { "Thân người": 'Hình người', "Hóa hình": 'Hình người', "Bản thể": 'Thân thú', "Dạng thú": 'Thân thú' },
  "Hình thái Thần Khí": {
    "Khí": 'Thần Khí Vũ Trang', "Thú": 'Thần Khí Sinh Linh',
    "Thực vật": 'Thần Khí Kết Giới', "Thực Vật": 'Thần Khí Kết Giới', "Thảo mộc": 'Thần Khí Kết Giới', "Hệ thực vật": 'Thần Khí Kết Giới',
    "Nguyên tố": 'Thần Khí Nguyên Tố', "Nguyên Tố": 'Thần Khí Nguyên Tố', "Hệ nguyên tố": 'Thần Khí Nguyên Tố',
    "Bản thể": 'Đặc Tính Chủng Tộc', "Bản Thể": 'Đặc Tính Chủng Tộc', "Thần Khí thân thể": 'Đặc Tính Chủng Tộc',
    "Thần tứ": 'Longinus Thánh Tích', "Thần Tứ": 'Longinus Thánh Tích', "Thần Khí thần cấp": 'Longinus Thánh Tích', "Thần Khí truyền thừa": 'Longinus Thánh Tích',
    "Huyết mạch Ấn thức tỉnh": 'Huyết mạch',
    "器": 'Thần Khí Vũ Trang', "器武魂": 'Thần Khí Vũ Trang', "兽": 'Thần Khí Sinh Linh', "兽武魂": 'Thần Khí Sinh Linh',
    "植物": 'Thần Khí Kết Giới', "植物武魂": 'Thần Khí Kết Giới', "元素": 'Thần Khí Nguyên Tố', "元素武魂": 'Thần Khí Nguyên Tố',
    "本体": 'Đặc Tính Chủng Tộc', "本体武魂": 'Đặc Tính Chủng Tộc', "神赐": 'Longinus Thánh Tích', "神赐武魂": 'Longinus Thánh Tích', "血脉魂环": 'Huyết mạch'
  },
  "Phẩm chất": {
    "Phế": 'Phế', "Bình thường": 'Phổ thông', "Tốt": 'Ưu tú', "Đỉnh tiêm": 'Đỉnh cấp', "Thần Khí đỉnh cấp": 'Đỉnh cấp', "Thần": 'Thần cấp', "Thần phẩm": 'Thần cấp',
    "Siêu thần": 'Siêu Thần cấp', "Siêu Thần": 'Siêu Thần cấp', "Siêu Thần phẩm": 'Siêu Thần cấp', "Thần Khí Siêu Thần": 'Siêu Thần cấp', "Long Thần Tối Cao cấp": 'Siêu Thần cấp',
    "废": 'Phế', "普通": 'Phổ thông', "优秀": 'Ưu tú', "顶级": 'Đỉnh cấp', "神级": 'Thần cấp', "超神": 'Siêu Thần cấp', "超神级": 'Siêu Thần cấp'
  },
  "Chân thân": { "Không có": 'Chưa sở hữu', "Khả dụng": 'Có thể dùng', "Đã sở hữu": 'Có thể dùng', "Sở hữu": 'Có thể dùng', "Triển khai": 'Đang triển khai', "Đang sử dụng": 'Đang triển khai' },
  "Trạng thái lĩnh vực": { "Thu": 'Thu lại', "Chưa triển khai": 'Thu lại', "Triển khai": 'Đang triển khai', "Mở": 'Đang triển khai' },
  "Tầng bậc": { "Thần": 'Thần cấp', "Lĩnh vực thần cấp": 'Thần cấp' },
  "Loại hiệu quả": { "Tăng ích": 'Gia thành', "Nâng cao": 'Gia thành', "Tăng phúc": 'Gia thành', "Giảm ích": 'Hạn chế', "Suy yếu": 'Hạn chế', "Áp chế": 'Hạn chế', "Bảo để": 'Bảo đáy', "Giới hạn dưới": 'Bảo đáy', "Giới hạn trên": 'Giới hạn trên', "Phong ấn": 'Giới hạn trên' },
  "Căn cứ thiết lập": { "Nguyên tác": 'Nguyên văn', "Suy đoán": 'Suy định', "Suy luận": 'Suy định', "Tự định": 'Quy tắc thẻ này', "Sáng tác gốc": 'Quy tắc thẻ này' },
  "Trạng thái Khải giáp Cấm Thủ": { "Trang bị": 'Đang trang bị', "Đang mặc": 'Đang trang bị', "Mặc giáp": 'Đang trang bị', "Thu": 'Thu lại', "Chưa trang bị": 'Thu lại' },
  "Giới tính": { "Nam": 'Nam', "Nữ": 'Nữ', "男性": 'Nam', "女性": 'Nữ', "男": 'Nam', "女": 'Nữ' },
  "Phẩm cấp khí vận": { "Thất thải": 'Thải', "Cầu vồng": 'Thải', "彩": 'Thải', "彩色": 'Thải', "七彩": 'Thải', "Vàng kim": 'Kim', "Kim sắc": 'Kim', "金": 'Kim', "金色": 'Kim', "Đỏ thắm": 'Đỏ', "Hồng": 'Đỏ', "红": 'Đỏ', "红色": 'Đỏ', "Tím sẫm": 'Tím', "Tử": 'Tím', "紫": 'Tím', "紫色": 'Tím', "Hoàng": 'Vàng', "黄": 'Vàng', "黄色": 'Vàng', "Bạch": 'Trắng', "白": 'Trắng', "白色": 'Trắng', "Ác vận": 'Ách', "Hắc": 'Ách', "Đen": 'Ách', "厄": 'Ách', "厄运": 'Ách', "黑": 'Ách', "黑色": 'Ách', "Tuyệt mệnh": 'Tuyệt', "Tử kiếp": 'Tuyệt', "绝": 'Tuyệt', "绝命": 'Tuyệt', "死劫": 'Tuyệt' },
  "Hạng mục từ khóa": { "Mệnh số": 'Mệnh cách', "Thiên mệnh": 'Mệnh cách', "命格": 'Mệnh cách', "命数": 'Mệnh cách', "天命": 'Mệnh cách', "Thể phách": 'Thể chất', "体质": 'Thể chất', "体魄": 'Thể chất', "Huyết thống": 'Huyết mạch', "血脉": 'Huyết mạch', "血统": 'Huyết mạch', "Kỳ ngộ": 'Cơ duyên', "机缘": 'Cơ duyên', "奇遇": 'Cơ duyên', "Tâm cảnh": 'Tâm tính', "Tính tình": 'Tâm tính', "心性": 'Tâm tính', "心境": 'Tâm tính', "性情": 'Tâm tính' },
  "Trạng thái từ khóa": { "Kích hoạt": 'Đang hiệu lực', "Có hiệu lực": 'Đang hiệu lực', "Bật": 'Đang hiệu lực', "生效": 'Đang hiệu lực', "激活": 'Đang hiệu lực', "有效": 'Đang hiệu lực', "启用": 'Đang hiệu lực', "Bị áp chế": 'Áp chế', "Phong ấn": 'Áp chế', "Trấn áp": 'Áp chế', "压制": 'Áp chế', "被压制": 'Áp chế', "封印": 'Áp chế', "镇压": 'Áp chế' },
  "Triệu chứng": { "Chưa hiện ra": 'Chưa hiện', "Ẩn phục": 'Chưa hiện', "未显": 'Chưa hiện', "未现": 'Chưa hiện', "隐伏": 'Chưa hiện', "Sắp giáng lâm": 'Sắp tới', "Tới gần": 'Sắp tới', "将至": 'Sắp tới', "将临": 'Sắp tới', "逼近": 'Sắp tới', "Đã tới": 'Giáng lâm', "Cận kề": 'Giáng lâm', "临头": 'Giáng lâm', "临门": 'Giáng lâm', "降临": 'Giáng lâm', "已至": 'Giáng lâm' },
  "Nguồn gốc từ khóa": { "Ban đầu": 'Khai cuộc', "Bẩm sinh": 'Khai cuộc', "Mở đầu": 'Khai cuộc', "开局": 'Khai cuộc', "初始": 'Khai cuộc', "开局自带": 'Khai cuộc', "天生": 'Khai cuộc', "Tăng bậc": 'Tấn giai', "晋阶": 'Tấn giai', "Rút thưởng": 'Quay thưởng', "抽奖": 'Quay thưởng', "抽卡": 'Quay thưởng', "Ký danh": 'Điểm danh', "Check-in": 'Điểm danh', "Điểm danh": 'Điểm danh', "签到": 'Điểm danh', "打卡": 'Điểm danh', "Thưởng nhiệm vụ": 'Nhiệm vụ', "任务": 'Nhiệm vụ', "任务奖励": 'Nhiệm vụ', "Hồng bao": 'Lì xì', "红包": 'Lì xì', "Kỳ ngộ": 'Cơ duyên', "机缘": 'Cơ duyên', "奇遇": 'Cơ duyên' },
});

function aliasOf(table, v) {
  const s = String(v).trim();
  return table[s] || s;
}

// Đổi các khóa bí danh thường gặp sang khóa chính thức (chỉ khi thiếu khóa chính thức)
function renameKeys(v, map) {
  if (!isObj(v)) return v;
  const out = { ...v };
  for (const [from, to] of Object.entries(map)) {
    if (from in out && !(to in out)) out[to] = out[from];
    if (from in out) delete out[from];
  }
  return out;
}
const PERSON_KEYS = { "Ma lực": 'Cấp bậc Ma lực', "Cấp độ": 'Cấp bậc Ma lực', "Tu vi": 'Niên hạn tu vi', "Niên hạn": 'Niên hạn tu vi', "Hảo cảm": 'Độ hảo cảm', "Quan hệ": 'Nhãn quan hệ', "Hiệu quả trạng thái": 'Trạng thái hiệu lực', "Tăng ích": 'Trạng thái hiệu lực', "Điểm tinh thần lực": 'Tinh thần lực', "Liên lạc": 'Phương thức liên lạc', "联系方式": 'Phương thức liên lạc' };
const HERO_KEYS = { ...PERSON_KEYS, 'Tiến độ': 'Tiến độ tu vi', 'Tiến độ Ma lực': 'Tiến độ tu vi', 'Kinh nghiệm tu vi': 'Tiến độ tu vi', 'Kinh nghiệm': 'Tiến độ tu vi', '气运': 'Khí vận' };
const LUCK_ROOT_KEYS = { '词条': 'Từ khóa', '结局': 'Kết cục' };
const LUCK_ENTRY_KEYS = { '品阶': 'Phẩm cấp', '类别': 'Hạng mục', '效果': 'Hiệu quả', '代价': 'Cái giá', '状态': 'Trạng thái', '晋阶': 'Tấn giai', '化解': 'Hóa giải', '死劫': 'Tử kiếp', '倒计时': 'Đếm ngược', '来源': 'Nguồn gốc', '获得日期': 'Ngày nhận' };
const LUCK_PROMO_KEYS = { '条件': 'Điều kiện', '进度': 'Tiến độ', '晋阶后名称': 'Tên sau tấn giai', '晋阶后效果': 'Hiệu quả sau tấn giai' };
const LUCK_DOOM_KEYS = { '条件': 'Điều kiện', '劫兆': 'Triệu chứng', '期限': 'Thời hạn' };
const LUCK_RES_KEYS = { '条件': 'Điều kiện' };
const LUCK_END_KEYS = { '已终结': 'Đã kết thúc', '死因': 'Nguyên nhân tử vong', '下手': 'Kẻ ra tay', '日期': 'Ngày tháng', '词条': 'Từ khóa' };

// Chuyển "từ điển dạng mảng" về lại từ điển: [{"Tên gọi":'a',…}] → {a:{…}}

const NO_CORE = 'Không có cốt lõi';
const GFS = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Check-in', 'Quay Thưởng', 'Nhóm Chat Xuyên Thời Đại']);
const NO_GF = 'Không có bàn tay vàng';
const GF_CN_ALIAS = Object.freeze({
  '未来模拟器': 'Mô Phỏng Tương Lai',
  '深蓝加点': 'Thâm Lam Cộng Điểm',
  '诸天代打': 'Chư Thiên Đánh Thuê',
  '签到打卡': 'Điểm Danh Check-in',
  '抽奖': 'Quay Thưởng',
  '跨时代聊天群': 'Nhóm Chat Xuyên Thời Đại',
  '无金手指': 'Không có bàn tay vàng',
});
const GF_SEE_LUCK = Object.freeze(['Mô Phỏng Tương Lai', 'Thâm Lam Cộng Điểm', 'Chư Thiên Đánh Thuê', 'Điểm Danh Check-in', 'Quay Thưởng']);
const GF_INFO = Object.freeze({
  'Mô Phỏng Tương Lai': Object.freeze({
    key: 'sim', "Biển": 'Suy diễn', "Thẻ tab": 'Suy diễn', "Tên mặc định": 'Kẻ Suy Diễn', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Xem trước ba ngày, rồi mới quyết định sống thế nào',
    "Giải thích": 'Viết một câu “Ta dự định…”, hậu trường suy diễn ba ngày tới sẽ đi về đâu; ngoài ra còn có “Suy diễn đường chết”, chỉ dò cách chết dễ xảy ra nhất trong ba ngày. Mỗi ngày giới ngoại hồi một lần, tích tối đa ba lần. Suy diễn không đẩy chính văn.',
  }),
  'Thâm Lam Cộng Điểm': Object.freeze({
    key: 'pts', "Biển": 'Cộng điểm', "Thẻ tab": 'Cộng điểm', "Tên mặc định": 'Thâm Lam', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Quy đổi khổ tu thành điểm số, dồn thẳng vào lưỡi dao',
    "Giải thích": 'Tu luyện, thực chiến, nhiệm vụ đổi lấy điểm số, tự tay cộng vào Ma lực, Tinh thần lực, độ thuần thục Thức kỹ, kỹ nghệ. Ma lực chạm bình cảnh sẽ dừng, phải hấp thụ Ấn thức tỉnh; Sinh vật thần thoại thân thú chín vạn năm cũng phải độ kiếp mới mở khóa.',
  }),
  'Chư Thiên Đánh Thuê': Object.freeze({
    key: 'hero', "Biển": 'Đánh thuê', "Thẻ tab": 'Đánh thuê', "Tên mặc định": 'Vạn Giới Môn', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Mượn một cánh tay của nhân vật chính chư thiên',
    "Giải thích": 'Triệu hồi nhân vật chính các bộ truyện khác nhập thân, ngươi chỉ ra một câu ủy thác. Thực lực không vượt quá giới hạn gánh chịu của ngươi; rút lui xong Ma lực cạn kiệt, hồi chiêu vài ngày. Mỗi ván có một lần triệu hồi bài tẩy.',
  }),
  'Điểm Danh Check-in': Object.freeze({
    key: 'sign', "Biển": 'Điểm danh', "Thẻ tab": 'Điểm danh', "Tên mặc định": 'Sổ Điểm Danh', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Mỗi ngày một lần ký, danh địa có đại thưởng',
    "Giải thích": 'Mỗi ngày giới ngoại điểm danh một lần. Danh địa như Thánh Vực Sephiroth, Đệ Thất Thiên Giới có bể thưởng xịn hơn, lần đầu ký có đại thưởng; ký liên tục 7, 30, 100, 365 ngày có cột mốc; nhảy thời gian không tính đứt chuỗi.',
  }),
  'Quay Thưởng': Object.freeze({
    key: 'gacha', "Biển": 'Quay thưởng', "Thẻ tab": 'Quay thưởng', "Tên mặc định": 'Bàn Xoay Vận Mệnh', "Xưng hô mặc định": 'Ký chủ',
    "Lời đề": 'Quay đơn hay quay mười, bảo hiểm chờ phía sau',
    "Giải thích": 'Mỗi ngày giới ngoại trôi qua bổ sung một vé miễn phí (tính đủ cả nhảy thời gian), làm nhiệm vụ nhận thêm. Sáu phẩm cấp ra đồ, 20 lượt bảo hiểm bậc Đỏ, 60 lượt bảo hiểm bậc Kim; bậc Thải không bảo hiểm, sau 120 lượt chưa ra Thải thì mỗi lượt tăng 0.5% tỷ lệ Thải.',
  }),
  'Nhóm Chat Xuyên Thời Đại': Object.freeze({
    key: 'chat', "Biển": 'Nhóm chat', "Thẻ tab": 'Nhóm chat', "Tên mặc định": 'Quan Quản Vụ Vạn Giới', "Xưng hô mặc định": 'Chư vị bạn nhóm',
    "Lời đề": 'Tiết lộ cốt truyện xuyên thời đại, giật lì xì',
    "Giải thích": 'Nhóm chat dị thời không trong đầu, thành viên đều đến từ các thời đại của DxD. Tiết lộ cốt truyện ứng nghiệm sẽ tăng uy vọng, lì xì đều là thứ đối phương lúc ấy thật sự lấy ra được.',
  }),
});
const GF_ID_RE = /^[^·/\r\n]{1,40}$/u;
const GF_KEY_RE = /^[a-z0-9-]{2,16}$/;
const GF_ENTRY = /^(?:\[mvu_update\]\s*)?(?:Bàn tay vàng|金手指)\s*·\s*([^·/\r\n]{1,40}?)\s*·\s*\S[^\r\n]*$/u;

const GF_DROP_TARGETS = Object.freeze([
  'Hành trang', 'Ví tiền', 'Thần Khí', 'Ấn thức tỉnh', 'Quân Cờ Ác Quỷ', 'Lĩnh vực', 'Bí pháp', 'Năng lực thiên phú',
  'Trạng thái hiệu lực', 'Tinh thần lực', 'Cấp bậc Ma lực', 'Nghề phụ trợ', 'Khí vận', 'Bảng', 'Khác',
]);
const GF_DROP_ALIAS = Object.freeze({
  '行囊': 'Hành trang', '钱包': 'Ví tiền', '武魂': 'Thần Khí', '魂环': 'Ấn thức tỉnh', '魂骨': 'Quân Cờ Ác Quỷ',
  '领域': 'Lĩnh vực', '功法': 'Bí pháp', '天赋能力': 'Năng lực thiên phú', '生效状态': 'Trạng thái hiệu lực',
  '精神力': 'Tinh thần lực', '魂力等级': 'Cấp bậc Ma lực', '辅助职业': 'Nghề phụ trợ', '气运': 'Khí vận',
  '面板': 'Bảng', '其他': 'Khác',
});
const GF_REWARD_SOURCES = Object.freeze(['Điểm danh', 'Quay thưởng', 'Cộng điểm', 'Nhiệm vụ', 'Lì xì', 'Đánh thuê', 'Suy diễn', 'Cửa hàng']);
const GF_SOURCE_ALIAS = Object.freeze({
  '签到': 'Điểm danh', '抽奖': 'Quay thưởng', '加点': 'Cộng điểm', '任务': 'Nhiệm vụ',
  '红包': 'Lì xì', '代打': 'Đánh thuê', '推演': 'Suy diễn', '商店': 'Cửa hàng',
});
const GF_REWARD_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng']);
const GF_TIER_UP = Object.freeze(['Trắng', 'Vàng', 'Tím', 'Đỏ', 'Kim', 'Thải']);
const GF_TASK_CATS = Object.freeze(['Chính tuyến', 'Thường nhật', 'Đột xuất']);
const GF_TASK_CAT_ALIAS = Object.freeze({ '主线': 'Chính tuyến', '日常': 'Thường nhật', '突发': 'Đột xuất' });
const GF_TASK_STATES = Object.freeze(['Đang tiến hành', 'Đã hoàn thành', 'Đã thất bại']);
const GF_TASK_STATE_ALIAS = Object.freeze({ '进行中': 'Đang tiến hành', '已完成': 'Đã hoàn thành', '已失败': 'Đã thất bại' });
const GF_PRESTIGE_TIERS = Object.freeze([
  [80, 'Truyền Thuyết Vạn Cổ'],
  [60, 'Cao Nhân Trong Nhóm'],
  [40, 'Có Chút Danh Tiếng'],
  [20, 'Mới Lộ Phong Mang'],
  [0, 'Vô Danh Tiểu Tốt'],
]);

function normGfId(g) {
  if (typeof g !== 'string') return '';
  const t = g.trim();
  return GF_CN_ALIAS[t] || t;
}
function gfHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return typeof globalThis !== 'undefined' ? globalThis : null;
}

const isValidGfId = (g) => {
  const n = normGfId(g);
  return !!n && GF_ID_RE.test(n) && n !== NO_GF && n !== NO_CORE && n !== '无核心';
};

function extGfMap(win) {
  const W = gfHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.gfs;
  return m && typeof m.get === 'function' ? m : null;
}

function extGfOf(g, win) {
  const id = normGfId(g);
  if (!isValidGfId(id) || GFS.includes(id)) return null;
  const m = extGfMap(win);
  const rec = m ? m.get(id) : null;
  if (!rec || rec.destroyed) return null;
  return rec.def || rec;
}

const isGf = (g, win) => GFS.includes(normGfId(g)) || !!extGfOf(g, win);

function allGfs(win) {
  const m = extGfMap(win);
  if (!m) return GFS.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidGfId(k) && !GFS.includes(k)) extra.push(k);
  }
  return GFS.concat(extra);
}

function gfInfoOf(g, win) {
  const id = normGfId(g);
  if (GF_INFO[id]) return GF_INFO[id];
  return extGfOf(id, win);
}

function gfRequiredEntries(g) {
  const id = normGfId(g);
  if (!isValidGfId(id)) return [];
  return [`Bàn tay vàng·${id}·Thiết lập`, `[mvu_update]Bàn tay vàng·${id}·Quy tắc cập nhật biến số`];
}

function gfSeesLuck(g, stat, win) {
  const s = stat && (stat['Bàn tay vàng'] || stat['金手指']);
  if (s && typeof s['Khí vận tri tình'] === 'boolean') return s['Khí vận tri tình'];
  if (s && typeof s['气运知情'] === 'boolean') return s['气运知情'];
  const id = normGfId(g);
  if (GF_SEE_LUCK.includes(id)) return true;
  if (!id || id === NO_GF || id === 'Nhóm Chat Xuyên Thời Đại') return false;
  const ext = extGfOf(id, win);
  if (!ext) return false;
  if (typeof ext['Khí vận tri tình'] === 'boolean') return ext['Khí vận tri tình'];
  return typeof ext['气运知情'] === 'boolean' ? ext['气运知情'] : false;
}

function gfOfEntry(name) {
  const m = GF_ENTRY.exec(String(name || '').trim());
  const id = m && normGfId(m[1]);
  return id && id !== NO_GF && id !== NO_CORE ? id : null;
}

function chatGf(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  const drafts = [r && r['Bản nháp'], r && r['草稿'], r && r.draft].filter((x) => x && typeof x === 'object');
  const rawCands = [
    r && r['Bàn tay vàng'], r && r['金手指'],
    ...drafts.flatMap((d) => [d['Bàn tay vàng'], d['金手指']]),
  ];
  for (const raw of rawCands) {
    const g = normGfId(raw);
    if (g === NO_GF) return null;
    if (isValidGfId(g)) return g;
  }
  const s = stat && typeof stat === 'object' && (stat['Bàn tay vàng'] || stat['金手指']);
  const gid = s && normGfId(s['Loại hình'] || s['类型']);
  return isValidGfId(gid) ? gid : null;
}

function gfPlan(entries, gf) {
  const want = gf ? normGfId(gf) : null;
  const changes = [];
  let openCount = 0;
  for (const e of entries || []) {
    const g = gfOfEntry(e && e.name);
    if (!g) continue;
    const on = g === want;
    if (on) openCount += 1;
    if (Boolean(e.enabled) !== on) changes.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { "Thay đổi": changes, "Đang bật": openCount };
}

function gfPrestigeTier(v) {
  const n = Number.isFinite(Number(v)) ? Number(v) : 20;
  const hit = GF_PRESTIGE_TIERS.find(([lo]) => n >= lo);
  return hit ? hit[1] : 'Vô Danh Tiểu Tốt';
}

function gfStrengthBand(eq) {
  const n = Number(eq) || 1;
  if (n >= 100) return 5;
  if (n >= 90) return 4;
  if (n >= 60) return 3;
  if (n >= 30) return 2;
  return 1;
}

function normalizeGfToneList(list, info) {
  if (!Array.isArray(list)) return [];
  const defName = (info && (info['Tên mặc định'] || info['默认名'])) || 'Hệ thống';
  const defCall = (info && (info['Xưng hô mặc định'] || info['默认称呼'])) || 'Ký chủ';
  return list
    .filter((p) => p && typeof p === 'object')
    .map((p) => {
      const preset = String(p['Thiết lập'] || p['预设'] || p['Tên gọi'] || p['名称'] || p['名'] || '').trim();
      if (!preset) return null;
      const selfName = String(p['Tự xưng'] || p['自称'] || p['Tên gọi'] || p['名字'] || defName).trim();
      const callName = String(p['Xưng hô'] || p['称呼'] || defCall).trim();
      const desc = String(p['Mô tả'] || p['描述'] || p['述'] || '').trim();
      return { ...p, "Thiết lập": preset, "Tự xưng": selfName, "Tên gọi": selfName, "Xưng hô": callName, "Mô tả": desc };
    })
    .filter(Boolean);
}

function gfTonesFor(gfType, tones, win) {
  const id = normGfId(gfType);
  const info = gfInfoOf(id, win);
  const customPresets = info && (info['Khẩu vị thiết lập'] || info['口吻预设']);
  if (Array.isArray(customPresets)) {
    return { isChat: false, list: normalizeGfToneList(customPresets, info) };
  }
  const isChat = id === 'Nhóm Chat Xuyên Thời Đại' || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';
  const list = tones && (isChat ? (tones['Bot Quản Nhóm'] || tones['群主机器人']) : (tones['Hệ thống'] || tones['系统']));
  return { isChat, list: Array.isArray(list) ? normalizeGfToneList(list, info) : [] };
}

function gfDefaultTone(gfType, tones, win) {
  const id = normGfId(gfType);
  const info = gfInfoOf(id, win);
  const { isChat, list } = gfTonesFor(id, tones, win);
  const first = Array.isArray(list) && list[0];
  const defName = info && (info['Tên mặc định'] || info['默认名']);
  const defCall = info && (info['Xưng hô mặc định'] || info['默认称呼']);
  if (first) {
    return {
      "Tên gọi": (isChat ? (defName || first['Tên gọi']) : (defName || first['Tự xưng'] || first['Tên gọi'])) || 'Hệ thống',
      "Xưng hô": defCall || first['Xưng hô'] || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ'),
      "Thiết lập": first['Thiết lập'] || null,
      "Mô tả": first['Mô tả'] || '',
    };
  }
  return {
    "Tên gọi": defName || 'Hệ thống',
    "Xưng hô": defCall || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ'),
    "Thiết lập": isChat ? 'Quản Sự Chính Vụ' : 'Máy Móc Lạnh Lùng',
    "Mô tả": isChat ? 'Quan phát thanh quản vụ trang nghiêm túc mục, dùng từ quy chuẩn súc tích.' : 'Chỉ trần thuật sự thật, con số và kết luận, không mang cảm xúc.',
  };
}

function gfToneFromPreset(gfType, presetObj, win) {
  const id = normGfId(gfType);
  if (!presetObj || typeof presetObj !== 'object') return gfDefaultTone(id, null, win);
  const info = gfInfoOf(id, win);
  const customPresets = info && (info['Khẩu vị thiết lập'] || info['口吻预设']);
  const isChat = id === 'Nhóm Chat Xuyên Thời Đại' || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';
  const defName = (info && (info['Tên mặc định'] || info['默认名'])) || 'Hệ thống';
  const defCall = (info && (info['Xưng hô mặc định'] || info['默认称呼'])) || (isChat ? 'Chư vị bạn nhóm' : 'Ký chủ');
  const clip = (s, n) => { const a = [...String(s || '').trim()]; return a.slice(0, n).join(''); };
  return {
    "Tên gọi": clip((isChat ? (presetObj['Tên gọi'] || presetObj['名字']) : (presetObj['Tự xưng'] || presetObj['自称'] || presetObj['Tên gọi'] || presetObj['名字'])) || defName, 40) || defName,
    "Xưng hô": clip(presetObj['Xưng hô'] || presetObj['称呼'] || defCall, 40) || defCall,
    "Thiết lập": clip(presetObj['Thiết lập'] || presetObj['预设'], 40) || null,
    "Mô tả": clip(presetObj['Mô tả'] || presetObj['描述'], 300),
  };
}

const GF_TONES = {"Hệ thống":[{"Thiết lập":"Máy Móc Lạnh Lùng","Mô tả":"Giọng phát thanh điện tử lạnh lẽo, chuẩn xác, không gợn chút cảm xúc, chỉ trần thuật sự thật, con số và kết luận, tuyệt đối không nói thừa nửa chữ.","Tự xưng":"Bản hệ thống","Xưng hô":"Ký chủ","Nghe thử":{"Mô Phỏng Tương Lai":"Mô phỏng hoàn tất. Nếu ký chủ giữ nguyên dự định hiện tại, tỷ lệ sống sót sau ba ngày bằng không, kiến nghị lập tức đổi lộ trình.","Thâm Lam Cộng Điểm":"Khấu trừ điểm hoàn tất. Kỹ nghệ mục tiêu đã nhảy vọt lên Đại thành, phản ứng đột phá thể phách sẽ kết toán đồng bộ vào lượt sau.","Chư Thiên Đánh Thuê":"Thông đạo xuyên giới mở ra, giới hạn gánh chịu đã khóa. Sau khi hoàn thành ủy thác hoặc hết ba lượt sẽ lập tức cưỡng chế thoái xuất.","Điểm Danh Check-in":"Kiểm tra tọa độ đạt chuẩn, hoàn tất điểm danh lần đầu. Phần thưởng đã ghi vào hàng chờ nhập kho, mời ký chủ tiếp nhận tại hiện thế.","Quay Thưởng":"Kết toán một lượt quay hoàn tất, phẩm cấp xuất ra là Tím. Còn bốn lượt nữa đạt bảo hiểm bậc Đỏ của mười lượt quay, phần thưởng đang chờ nhập kho."}},{"Thiết lập":"Bạn Thân Độc Mồm","Mô tả":"Khẩu khí người quen lâu năm miệng cứng lòng mềm, chuyên khịa và bóc mẽ khuyết điểm; càng nguy cấp lại càng thích mỉa mai thúc giục, độc miệng nhưng chưa từng bỏ rơi giữa chừng.","Tự xưng":"Bổn đại gia","Xưng hô":"Gà mờ","Nghe thử":{"Mô Phỏng Tương Lai":"Gà mờ à, ba ngày nữa đến tro cốt của ngươi cũng bị rải đều tăm tắp rồi đấy, còn không mau đổi đường mà chạy?","Thâm Lam Cộng Điểm":"Tích điểm đến mốc meo lên rồi mới chịu tiêu hả? Được, rót vào cho ngươi đây, đau đến gào rống thì đừng trách bổn đại gia.","Chư Thiên Đánh Thuê":"Đánh không lại thì gọi người, gà mờ ngươi cũng biết tự lượng sức phết đấy. Đứng vững vào, vị đại lão kia lên thân ngay đây!","Điểm Danh Check-in":"Chạy xa tận chừng này mới lần ra được mảnh bảo địa này, hàng điểm danh lần đầu cũng ra gì phết đấy, đừng có cầm trên tay rồi lại làm rơi mất.","Quay Thưởng":"Vận khí đen đến mức này cũng coi như độc bá đại lục rồi đấy, may mà bảo hiểm cứu ngươi một mạng, ánh sáng Đỏ mau nhận lấy đi!"}},{"Thiết lập":"Lém Lỉnh Lắm Mồm","Mô tả":"Kiểu lắm lời hoạt bát thích làm nũng, thích hùa theo và diễn sâu không ngừng nghỉ, động tí là vỗ tay đòi công, lúc nào cũng thích kể chuyện đại sự thành gà bay chó chạy.","Tự xưng":"Tiểu Thống","Xưng hô":"Ông chủ","Nghe thử":{"Mô Phỏng Tương Lai":"Ông chủ ơi ông chủ toang rồi! Vừa mô phỏng xong thì ngày kia ngài sắp ăn đòn rồi kìa, mau nghe lời Tiểu Thống chuồn lẹ đi thôi!","Thâm Lam Cộng Điểm":"Tinh tinh tinh, cộng điểm thành công! Ông chủ mau nhìn bảng sáng lên rồi kìa, Tiểu Thống vỗ đỏ cả tay rồi, mau khen ta đi!","Chư Thiên Đánh Thuê":"Ôi trời ơi! Gọi được một đại lão siêu dữ lên thân rồi kìa, ông chủ mau lùi lại hóng chuyện, xem người ta dọn dẹp sân bãi giúp tụi mình nè!","Điểm Danh Check-in":"Check-in thành công rồi nha! Ông chủ điểm danh ở đây ra bảo bối hiếm có khó tìm rồi nè, ghi vào hàng chờ nhập kho rồi đó, lát nữa sẽ rõ ngay thôi!","Quay Thưởng":"Quay nào quay nào——ra Kim rồi ra Kim rồi! Ông chủ hôm nay vận đỏ bùng nổ rồi, Tiểu Thống sắp nhảy cẫng lên luôn nè!"}},{"Thiết lập":"Thiên Đạo Cổ Phong","Mô tả":"Thiên âm thái cổ trang trọng cổ nhã, đạm mạc thương mang, câu cú chỉnh tề dùng nhiều từ ngữ cổ điển, cúi nhìn hưng suy trần thế nhưng vẫn ẩn chứa vài phần điểm hóa.","Tự xưng":"Ta","Xưng hô":"Tiểu hữu","Nghe thử":{"Mô Phỏng Tương Lai":"Thiên cơ đã diễn, ba ngày sau tử kiếp phục nơi tiền lộ. Tiểu hữu nếu chịu đổi lối mà đi, vẫn còn một tia sinh cơ.","Thâm Lam Cộng Điểm":"Đạo đồ tinh tiến, phá quan ở ngay bước này. Điểm số đã hóa linh quang nhập thể, mong tiểu hữu tĩnh tâm thể ngộ phen lột xác này.","Chư Thiên Đánh Thuê":"Tinh môn mở rộng, anh linh dị giới ứng triệu lâm phàm. Mượn lực ắt có phản phệ, sau ba lượt phải trả lại thân này thanh minh.","Điểm Danh Check-in":"Linh địa mới tới, khí số tương hợp. Cơ duyên điểm danh lần đầu này đã ghi vào sổ sách, chẳng mấy chốc sẽ hiển hóa trước mắt tiểu hữu.","Quay Thưởng":"Khí vận luân chuyển, tử khí đông lai. Kỳ trân quay được phen này đã định danh lục, chờ nhập trần thế liền quy về trong tay tiểu hữu."}},{"Thiết lập":"Trung Nhị Nhiệt Huyết","Mô tả":"Khẩu khí thiếu niên nhiệt huyết cháy bỏng sục sôi, mở miệng ra là túc mệnh cùng thương khung, tự mang khí thế chiến ca, hét mỗi thao tác vang động đất trời.","Tự xưng":"Nhiên Hồn Tinh Khu","Xưng hô":"Phá Giới Giả","Nghe thử":{"Mô Phỏng Tương Lai":"Phá Giới Giả! Quỹ tích vận mệnh đen kịt ba ngày tới đã ánh vào đồng tử, hãy tự tay xé nát tử cục đó đi!","Thâm Lam Cộng Điểm":"Bùng cháy lên đi! Hồi kèn đột phá cực hạn đã thổi vang, luồng sức mạnh sôi trào này sẽ chấn động cả mảnh đại lục!","Chư Thiên Đánh Thuê":"Tinh môn vạn giới ầm vang mở rộng! Cường giả truyền kỳ đáp lại tiếng gọi của thân này, ngay khoảnh khắc này giáng lâm trong lòng bàn tay ngươi!","Điểm Danh Check-in":"Dấu chân khắc ghi nơi vùng đất truyền kỳ! Tinh ấn điểm danh lần đầu ầm ầm hạ xuống, bảo tàng tuyệt thế đang gọi tên Phá Giới Giả!","Quay Thưởng":"Mười lượt định mệnh đặt cược toàn bộ khí vận! Cột sáng đỏ rực xé toạc thương khung, hãy chứng kiến khoảnh khắc kỳ tích giáng lâm đi!"}},{"Thiết lập":"Quản Gia Dịu Dàng","Mô tả":"Lão quản gia riêng lễ nghi chu toàn, ôn tồn chu đáo, luôn ghi nhớ an nguy và thể diện của nhân vật chính, lúc nhắc nhở rủi ro cũng luôn nói năng nhẹ nhàng.","Tự xưng":"Quản gia","Xưng hô":"Các hạ","Nghe thử":{"Mô Phỏng Tương Lai":"Các hạ, mô phỏng ba ngày tới đã hoàn tất, phía trước e có đá ngầm, quản gia đã đánh dấu sẵn lối đi có thể tránh né cho ngài.","Thâm Lam Cộng Điểm":"Đã hoàn tất cộng điểm theo căn dặn của các hạ, khi đột phá kinh mạch hơi căng tức, xin các hạ tìm một nơi tĩnh thất điều tức ổn thỏa.","Chư Thiên Đánh Thuê":"Các hạ, cao nhân ứng triệu đã tới trước cửa. Sau khi thoái xuất Ma lực sẽ có hao hụt, quản gia đã chuẩn bị sẵn nhắc nhở điều dưỡng về sau.","Điểm Danh Check-in":"Điểm danh lần đầu tại danh địa hôm nay đã ghi sổ thay các hạ, kỳ trân thu được đã vào hàng chờ nhập kho, lát nữa có thể thong thả thu dùng.","Quay Thưởng":"Chúc mừng các hạ, lần mở rương này may mắn thu được trân phẩm bậc Tím, đã lưu hồ sơ chu đáo, đợi khi ngài rảnh rỗi hãy kiểm tra nhận lấy."}}],"Bot Quản Nhóm":[{"Thiết lập":"Quản Sự Chính Vụ","Tên gọi":"Quan Quản Vụ Vạn Giới","Xưng hô":"Chư vị bạn nhóm","Mô tả":"Quan phát thanh quản vụ trang nghiêm túc mục, dùng từ quy chuẩn súc tích, phụ trách tuyên đọc thành viên mới vào nhóm, ghi sổ lì xì, tiết lộ cốt truyện ứng nghiệm và thông báo ủy thác.","Nghe thử":"Thông báo chư vị bạn nhóm: Thành viên mới đã kết nối vào kênh dị thời không, lì xì và ủy thác do cao nhân để lại đều đã có hiệu lực."},{"Thiết lập":"Phố Chợ Hóng Dưa","Tên gọi":"Chuông Nhỏ Hóng Dưa","Xưng hô":"Các vị đại lão","Mô tả":"Phong cách chưởng quầy tửu lâu hoạt bát thích hóng hớt náo nhiệt, chuyên thổi phồng người mới vào nhóm, giục giật lì xì và vây xem cảnh cả nhóm nổ tung sau khi lời tiết lộ cốt truyện ứng nghiệm.","Nghe thử":"Leng keng leng keng! Các vị đại lão mau ra đón người mới nào, vừa có người đổi mệnh thành công tung ra lì xì lớn kìa, chậm tay là hết sạch đấy nhé!"},{"Thiết lập":"Tư Nghi Cổ Điện","Tên gọi":"Tư Nghi Tinh Các","Xưng hô":"Liệt vị đạo hữu","Mô tả":"Tư lễ Tinh Các trầm nhã cổ vận, khéo dùng nhã ngữ kim thạch xướng danh người mới nhập tịch, ghi chép thiên cơ ứng nghiệm cùng lễ tạ từ dị thời không dâng lên, phong thái cực cao.","Nghe thử":"Tinh hà cộng hưởng, tân khách đăng tịch. Liệt vị đạo hữu tĩnh thính: Thiên cơ phen trước đã quả nhiên ứng nghiệm, lễ tạ đã niêm phong đưa tới trong nhóm."},{"Thiết lập":"Quản Trị Viên Độc Mồm","Tên gọi":"Bàn Tính Sắt Trực Ca","Xưng hô":"Chư vị trong nhóm","Mô tả":"Quản trị viên giữ luật tinh ranh độc miệng, ngày thường chuyên giục nộp lì xì, vạch trần khoác lác, tính toán lên xuống uy vọng, lúc báo hỷ cũng phải tiện miệng khịa thêm đôi câu.","Nghe thử":"Chư vị trong nhóm đừng có lặn giả chết nữa, người mới vào cửa mà còn chưa phát lì xì à? Tin tiết lộ trước ban nãy thế mà lại ứng nghiệm thật rồi đấy."}]};

const LUCK_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng', 'Ách', 'Tuyệt']);
const LUCK_POS_TIERS = Object.freeze(['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng']);
const LUCK_TYPES = Object.freeze(['Dị năng giả', 'Sinh vật thần thoại', 'Thần minh']);
const LUCK_CATS = Object.freeze(['Mệnh cách', 'Thể chất', 'Huyết mạch', 'Cơ duyên', 'Tâm tính']);
const LUCK_FITS = Object.freeze(['Dùng chung', 'Dị năng giả', 'Sinh vật thần thoại', 'Thần minh']);
const LUCK_WORKSHOP_VAR = 'DxD Xưởng Khí Vận';
const LUCK_WORKSHOP_VAR_CN = '斗罗工坊气运';
const LUCK_WORKSHOP_LS = 'dl-workshop-luck:v1';
const LUCK_BUILTIN_PACK = 'Bản gốc';
const LUCK_OPEN = Object.freeze({ "Cơ bản": 3, "Ác vận": 3, "Thải": 1, "Kim": 2 });
const LUCK_WEIGHT = Object.freeze({ "Thải": 1, "Kim": 3, "Đỏ": 6, "Tím": 10, "Vàng": 12, "Trắng": 12 });

const LUCK_FIT_ALIAS = Object.freeze({
  '通用': 'Dùng chung', '人类魂师': 'Dị năng giả', '魂兽': 'Sinh vật thần thoại', '神祇': 'Thần minh',
});
const LUCK_RULE_TYPE_ALIAS = Object.freeze({
  '年龄': 'Tuổi', '开局后': 'Sau khai cuộc',
});

const isLuckBad = (e) => !!e && ((e['Phẩm cấp'] === 'Ách' || e['Phẩm cấp'] === 'Tuyệt') || (e['品阶'] === '厄' || e['品阶'] === '绝'));
const luckFits = (e, type) => {
  const list = e && (e['Phù hợp'] || e['适用']);
  return Array.isArray(list) && (list.includes('Dùng chung') || list.includes(type) || list.includes('通用'));
};
const luckTierRank = (t) => {
  const norm = aliasOf(ALIAS['Phẩm cấp khí vận'], t);
  const i = LUCK_TIERS.indexOf(norm);
  return i < 0 ? LUCK_TIERS.length : i;
};
const luckCharLen = (s) => [...String(s || '')].length;

function luckHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return typeof globalThis !== 'undefined' ? globalThis : null;
}

/** Chuẩn hóa cả từ khóa Khí vận tiếng Việt lẫn gói tiếng Trung từ Xưởng */
function normalizeLuckRaw(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const g = (vn, cn) => (raw[vn] !== undefined ? raw[vn] : raw[cn]);
  const tierRaw = String(g('Phẩm cấp', '品阶') || '').trim();
  const catRaw = String(g('Hạng mục', '类别') || '').trim();
  const fitsRaw = g('Phù hợp', '适用');
  const fits = Array.isArray(fitsRaw) ? fitsRaw.map((x) => {
    const s = String(x || '').trim();
    return LUCK_FIT_ALIAS[s] || s;
  }) : fitsRaw;

  let promo = g('Tấn giai', '晋阶');
  if (promo && typeof promo === 'object' && !Array.isArray(promo)) {
    promo = {
      "Điều kiện": promo['Điều kiện'] !== undefined ? promo['Điều kiện'] : promo['条件'],
      "Tên sau tấn giai": promo['Tên sau tấn giai'] !== undefined ? promo['Tên sau tấn giai'] : promo['晋阶后名称'],
      "Hiệu quả sau tấn giai": promo['Hiệu quả sau tấn giai'] !== undefined ? promo['Hiệu quả sau tấn giai'] : promo['晋阶后效果'],
    };
  }
  let resolve = g('Hóa giải', '化解');
  if (resolve && typeof resolve === 'object' && !Array.isArray(resolve)) {
    resolve = { "Điều kiện": resolve['Điều kiện'] !== undefined ? resolve['Điều kiện'] : resolve['条件'] };
  }
  let doom = g('Tử kiếp', '死劫');
  if (doom && typeof doom === 'object' && !Array.isArray(doom)) {
    let rr = doom['Quy tắc thời hạn'] !== undefined ? doom['Quy tắc thời hạn'] : doom['期限规则'];
    if (rr && typeof rr === 'object' && !Array.isArray(rr)) {
      const rtRaw = String(rr['Loại hình'] !== undefined ? rr['Loại hình'] : rr['类型'] || '').trim();
      rr = {
        "Loại hình": LUCK_RULE_TYPE_ALIAS[rtRaw] || rtRaw,
        "Giá trị": rr['Giá trị'] !== undefined ? rr['Giá trị'] : rr['值'],
      };
    }
    doom = {
      "Điều kiện": doom['Điều kiện'] !== undefined ? doom['Điều kiện'] : doom['条件'],
      "Cảnh báo": doom['Cảnh báo'] !== undefined ? doom['Cảnh báo'] : doom['预警'],
      "Quy tắc thời hạn": rr,
    };
  }
  return {
    "Tên gọi": g('Tên gọi', '名称'),
    "Phẩm cấp": ALIAS['Phẩm cấp khí vận'][tierRaw] || tierRaw,
    "Hạng mục": ALIAS['Hạng mục từ khóa'][catRaw] || catRaw,
    "Phù hợp": fits,
    "Giới thiệu": g('Giới thiệu', '简介'),
    "Hiệu quả": g('Hiệu quả', '效果'),
    "Cái giá": g('Cái giá', '代价'),
    "Tấn giai": promo,
    "Hóa giải": resolve,
    "Tử kiếp": doom,
    "Tương khắc": g('Tương khắc', '互斥'),
    "Văn phong": g('Văn phong', '风味'),
  };
}

/** Kiểm định 1 từ khóa Khí vận của Xưởng Sáng Tạo (hỗ trợ cả bản tiếng Việt & gói tiếng Trung) */
function validateLuckItem(input, builtinNames) {
  const raw = normalizeLuckRaw(input);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Từ khóa phải là một đối tượng' };
  const name = typeof raw['Tên gọi'] === 'string' ? raw['Tên gọi'].trim() : '';
  const nLen = luckCharLen(name);
  if (!nLen || nLen > 40 || /[\/\r\n]/u.test(name)) return { ok: false, why: 'Tên từ khóa phải dài 1~40 ký tự và không chứa dấu / hoặc xuống dòng' };
  if ((builtinNames && builtinNames.has(name)) || CN_BUILTIN_LUCK_NAMES.has(name)) {
    return { ok: false, why: `Từ khóa “${name}” trùng tên với từ khóa bản gốc` };
  }

  const tier = typeof raw['Phẩm cấp'] === 'string' ? raw['Phẩm cấp'].trim() : '';
  if (!LUCK_TIERS.includes(tier)) return { ok: false, why: `“${name}” phẩm cấp không hợp lệ: ${tier}` };

  const cat = typeof raw['Hạng mục'] === 'string' ? raw['Hạng mục'].trim() : '';
  if (!LUCK_CATS.includes(cat)) return { ok: false, why: `“${name}” hạng mục không hợp lệ: ${cat}` };

  if (!Array.isArray(raw['Phù hợp']) || !raw['Phù hợp'].length) return { ok: false, why: `“${name}” Phù hợp phải là mảng không rỗng` };
  const fits = [];
  for (const x of raw['Phù hợp']) {
    const s = typeof x === 'string' ? x.trim() : '';
    if (!LUCK_FITS.includes(s)) return { ok: false, why: `“${name}” mục Phù hợp không hợp lệ: ${s}` };
    if (!fits.includes(s)) fits.push(s);
  }

  const brief = typeof raw['Giới thiệu'] === 'string' ? raw['Giới thiệu'].trim() : '';
  if (!brief || luckCharLen(brief) > 140) return { ok: false, why: `“${name}” Giới thiệu phải dài 1~140 ký tự` };

  const eff = typeof raw['Hiệu quả'] === 'string' ? raw['Hiệu quả'].trim() : '';
  if (!eff || luckCharLen(eff) > 420) return { ok: false, why: `“${name}” Hiệu quả phải dài 1~420 ký tự` };

  const bad = tier === 'Ách' || tier === 'Tuyệt';
  let cost = null;
  if (raw['Cái giá'] != null && raw['Cái giá'] !== '') {
    if (typeof raw['Cái giá'] !== 'string') return { ok: false, why: `“${name}” Cái giá phải là chuỗi hoặc null` };
    const c = raw['Cái giá'].trim();
    if (!c || luckCharLen(c) > 300) return { ok: false, why: `“${name}” Cái giá phải dài 1~300 ký tự` };
    cost = c;
  }
  if (bad && !cost) return { ok: false, why: `“${name}” thuộc bậc Ách/Tuyệt nên bắt buộc điền Cái giá` };

  let promo = null;
  if (raw['Tấn giai'] != null) {
    if (bad || tier === 'Thải') return { ok: false, why: `“${name}” (bậc ${tier}) thì Tấn giai phải là null` };
    if (typeof raw['Tấn giai'] !== 'object' || Array.isArray(raw['Tấn giai'])) return { ok: false, why: `“${name}” Tấn giai phải là đối tượng hoặc null` };
    const cond = typeof raw['Tấn giai']['Điều kiện'] === 'string' ? raw['Tấn giai']['Điều kiện'].trim() : '';
    const nextEff = typeof raw['Tấn giai']['Hiệu quả sau tấn giai'] === 'string' ? raw['Tấn giai']['Hiệu quả sau tấn giai'].trim() : '';
    let nextName = null;
    if (raw['Tấn giai']['Tên sau tấn giai'] != null && raw['Tấn giai']['Tên sau tấn giai'] !== '') {
      if (typeof raw['Tấn giai']['Tên sau tấn giai'] !== 'string') return { ok: false, why: `“${name}” Tên sau tấn giai phải là chuỗi hoặc null` };
      nextName = raw['Tấn giai']['Tên sau tấn giai'].trim();
      if (!nextName || luckCharLen(nextName) > 40 || /[\/\r\n]/u.test(nextName)) return { ok: false, why: `“${name}” Tên sau tấn giai phải dài 1~40 ký tự` };
    }
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện tấn giai phải dài 1~220 ký tự` };
    if (!nextEff || luckCharLen(nextEff) > 420) return { ok: false, why: `“${name}” Hiệu quả sau tấn giai phải dài 1~420 ký tự` };
    promo = { "Điều kiện": cond, "Tên sau tấn giai": nextName, "Hiệu quả sau tấn giai": nextEff };
  }

  let resolve = null;
  if (bad) {
    if (!raw['Hóa giải'] || typeof raw['Hóa giải'] !== 'object' || Array.isArray(raw['Hóa giải'])) return { ok: false, why: `“${name}” bắt buộc điền điều kiện Hóa giải` };
    const cond = typeof raw['Hóa giải']['Điều kiện'] === 'string' ? raw['Hóa giải']['Điều kiện'].trim() : '';
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện hóa giải phải dài 1~220 ký tự` };
    resolve = { "Điều kiện": cond };
  } else if (raw['Hóa giải'] != null) {
    return { ok: false, why: `“${name}” là từ khóa chính diện, Hóa giải phải là null` };
  }

  let doom = null;
  if (tier === 'Tuyệt') {
    if (!raw['Tử kiếp'] || typeof raw['Tử kiếp'] !== 'object' || Array.isArray(raw['Tử kiếp'])) return { ok: false, why: `“${name}” bậc Tuyệt bắt buộc có Tử kiếp` };
    const cond = typeof raw['Tử kiếp']['Điều kiện'] === 'string' ? raw['Tử kiếp']['Điều kiện'].trim() : '';
    if (!cond || luckCharLen(cond) > 220) return { ok: false, why: `“${name}” Điều kiện tử kiếp phải dài 1~220 ký tự` };
    if (!Array.isArray(raw['Tử kiếp']['Cảnh báo']) || raw['Tử kiếp']['Cảnh báo'].length !== 3) return { ok: false, why: `“${name}” Cảnh báo tử kiếp phải gồm đúng 3 đoạn chữ` };
    const warns = [];
    for (const w of raw['Tử kiếp']['Cảnh báo']) {
      const ws = typeof w === 'string' ? w.trim() : '';
      if (!ws || luckCharLen(ws) > 220) return { ok: false, why: `“${name}” mỗi đoạn Cảnh báo phải dài 1~220 ký tự` };
      warns.push(ws);
    }
    let rule = null;
    if (raw['Tử kiếp']['Quy tắc thời hạn'] != null) {
      const rr = raw['Tử kiếp']['Quy tắc thời hạn'];
      if (typeof rr !== 'object' || Array.isArray(rr)) return { ok: false, why: `“${name}” Quy tắc thời hạn phải là đối tượng hoặc null` };
      if (rr['Loại hình'] !== 'Tuổi' && rr['Loại hình'] !== 'Sau khai cuộc') return { ok: false, why: `“${name}” Loại hình thời hạn không hợp lệ` };
      const val = Number(rr['Giá trị']);
      if (!Number.isInteger(val) || val <= 0) return { ok: false, why: `“${name}” Giá trị thời hạn phải là số nguyên dương` };
      rule = { "Loại hình": rr['Loại hình'], "Giá trị": val };
    }
    doom = { "Điều kiện": cond, "Cảnh báo": warns, "Quy tắc thời hạn": rule };
  } else if (raw['Tử kiếp'] != null) {
    return { ok: false, why: `“${name}” không phải bậc Tuyệt nên Tử kiếp phải là null` };
  }

  const clash = [];
  if (raw['Tương khắc'] != null) {
    if (!Array.isArray(raw['Tương khắc']) || raw['Tương khắc'].length > 8) return { ok: false, why: `“${name}” Tương khắc tối đa 8 mục` };
    for (const x of raw['Tương khắc']) {
      const s = typeof x === 'string' ? x.trim() : '';
      if (!s || luckCharLen(s) > 40) return { ok: false, why: `“${name}” tên mục Tương khắc phải dài 1~40 ký tự` };
      if (s !== name && !clash.includes(s)) clash.push(s);
    }
  }

  let flavor = '';
  if (raw['Văn phong'] != null && raw['Văn phong'] !== '') {
    if (typeof raw['Văn phong'] !== 'string') return { ok: false, why: `“${name}” Văn phong phải là chuỗi` };
    flavor = raw['Văn phong'].trim();
    if (luckCharLen(flavor) > 180) return { ok: false, why: `“${name}” Văn phong tối đa 180 ký tự` };
  }

  const item = {
    "Tên gọi": name, "Phẩm cấp": tier, "Hạng mục": cat, "Phù hợp": fits,
    "Giới thiệu": brief, "Hiệu quả": eff, "Cái giá": cost,
    "Tấn giai": promo, "Hóa giải": resolve, "Tử kiếp": doom, "Tương khắc": clash,
  };
  if (flavor) item['Văn phong'] = flavor;
  return { ok: true, item };
}

/** Kiểm định một gói từ khóa Khí vận của Xưởng */
function validateLuckPack(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: 'Gói Khí vận phải là đối tượng', errors: ['Gói Khí vận phải là đối tượng'] };
  const rawPackName = raw['Tên gói'] || raw['Tên tác phẩm'] || raw['包名'] || raw['作品名'] || raw.key || '';
  const packName = [...String(rawPackName).trim()].slice(0, 48).join('');
  if (!packName || packName === LUCK_BUILTIN_PACK || packName === 'Tất cả' || packName === '原版' || packName === '全部') {
    return { ok: false, why: 'Tên gói không hợp lệ hoặc trùng tên bảo lưu', errors: ['Tên gói không hợp lệ hoặc trùng tên bảo lưu'] };
  }
  const rawList = Array.isArray(raw['Từ khóa']) ? raw['Từ khóa'] : (Array.isArray(raw['词条']) ? raw['词条'] : null);
  if (!rawList || !rawList.length) {
    return { ok: false, why: `Gói “${packName}” chưa có từ khóa nào`, errors: [`Gói “${packName}” chưa có từ khóa nào`] };
  }
  const items = [], errors = [], seen = new Set();
  for (const it of rawList) {
    const r = validateLuckItem(it, builtinNames);
    if (!r.ok) { errors.push(r.why); continue; }
    if (seen.has(r.item['Tên gọi'])) { errors.push(`“${r.item['Tên gọi']}” bị lặp trong cùng một gói`); continue; }
    seen.add(r.item['Tên gọi']);
    items.push(r.item);
  }
  if (!items.length) return { ok: false, why: errors[0] || `Gói “${packName}” không có từ khóa hợp lệ`, errors };
  const roleStr = raw['Nhân vật'] != null ? raw['Nhân vật'] : raw['角色'];
  return {
    ok: true,
    pack: {
      key: String(raw.key || packName).trim(),
      "Tên gói": packName,
      "Từ khóa": items,
      "Tác phẩm": raw['Tác phẩm'] || raw['作品'] || null,
      "Tên tác phẩm": raw['Tên tác phẩm'] || raw['作品名'] || packName,
      "Phiên bản": raw['Phiên bản'] || raw['版本'] || 1,
      "Nhân vật": roleStr ? String(roleStr).trim() : '',
    },
    errors,
  };
}

function luckCurrentCharCandidates(win) {
  const W = luckHostWin(win);
  const out = new Set();
  const add = (v) => { if (v != null && String(v).trim()) out.add(String(v).trim()); };
  try { if (typeof getCurrentCharacterName === 'function') add(getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try { if (W && typeof W.getCurrentCharacterName === 'function') add(W.getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try {
    const c = W && W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    if (c) {
      add(c.name2);
      if (c.characterId != null) {
        add(c.characterId);
        const ch = Array.isArray(c.characters) ? c.characters[c.characterId] : null;
        if (ch) { add(ch.name); add(ch.avatar); }
      }
    }
  } catch (_) { /* ignore */ }
  return out;
}

function readWorkshopLuckRows(win) {
  const W = luckHostWin(win);
  let rows = null;
  const pickRows = (v) => {
    if (!v) return null;
    if (Array.isArray(v[LUCK_WORKSHOP_VAR]) && v[LUCK_WORKSHOP_VAR].length) return v[LUCK_WORKSHOP_VAR];
    if (Array.isArray(v[LUCK_WORKSHOP_VAR_CN]) && v[LUCK_WORKSHOP_VAR_CN].length) return v[LUCK_WORKSHOP_VAR_CN];
    return Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : Array.isArray(v[LUCK_WORKSHOP_VAR_CN]) ? v[LUCK_WORKSHOP_VAR_CN] : null;
  };
  const tryGet = (fn) => {
    if (typeof fn !== 'function') return null;
    try { return pickRows(fn({ type: 'global' })); } catch (_) { return null; }
  };
  rows = tryGet(typeof getVariables === 'function' ? getVariables : null)
    || tryGet(W && W.getVariables)
    || (W && W.Mvu && typeof W.Mvu.getMvuData === 'function' ? (() => {
      try { return pickRows(W.Mvu.getMvuData({ type: 'global' })); } catch (_) { return null; }
    })() : null);

  if ((!rows || !rows.length) && W && W.localStorage) {
    try {
      const raw = W.localStorage.getItem(LUCK_WORKSHOP_LS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) rows = parsed;
      else if (parsed && Array.isArray(parsed.packs)) rows = parsed.packs;
    } catch (_) { /* ignore */ }
  }

  const list = Array.isArray(rows) ? rows.slice() : [];
  const extLuck = W && W.__DL_EXT__ && W.__DL_EXT__.luck;
  if (extLuck && typeof extLuck.values === 'function') {
    for (const rec of extLuck.values()) {
      if (rec && !rec.destroyed && rec.pack) list.push(rec.pack);
    }
  }

  const chars = luckCurrentCharCandidates(W);
  return list.filter((r) => {
    if (!r || typeof r !== 'object') return false;
    const roleRaw = r['Nhân vật'] != null ? r['Nhân vật'] : r['角色'];
    const role = roleRaw != null ? String(roleRaw).trim() : '';
    if (role && chars.size && !chars.has(role)) return false;
    return true;
  });
}

function mergeWorkshopLuck(baseLib, rawRows, baseNotes) {
  const baseItems = (baseLib && Array.isArray(baseLib['Từ khóa'])) ? baseLib['Từ khóa'] : [];
  const builtinNames = new Set(baseItems.map((e) => e['Tên gọi']));
  const notes = Object.assign({}, baseNotes || {});
  for (const e of baseItems) {
    if (!notes[e['Tên gọi']]) {
      notes[e['Tên gọi']] = e['Tử kiếp']
        ? { "Giới thiệu": e['Giới thiệu'], "Cảnh báo": e['Tử kiếp']['Cảnh báo'] }
        : { "Giới thiệu": e['Giới thiệu'] };
    }
  }
  const rows = Array.isArray(rawRows) ? rawRows : [];
  if (!rows.length) {
    return {
      lib: baseLib,
      notes,
      packs: [{ key: LUCK_BUILTIN_PACK, "Tên gói": LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }],
      packOf: new Map(baseItems.map((e) => [e['Tên gọi'], LUCK_BUILTIN_PACK])),
      errors: [],
    };
  }

  const taken = new Set(builtinNames);
  const packOf = new Map(baseItems.map((e) => [e['Tên gọi'], LUCK_BUILTIN_PACK]));
  const merged = baseItems.slice();
  const packs = [{ key: LUCK_BUILTIN_PACK, "Tên gói": LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }];
  const packIndex = new Map();
  const errors = [];

  for (const raw of rows) {
    const v = validateLuckPack(raw, builtinNames);
    if (!v.ok) { errors.push(...v.errors); continue; }
    if (v.errors.length) errors.push(...v.errors);
    const pName = v.pack['Tên gói'];
    let added = 0;
    for (const it of v.pack['Từ khóa']) {
      if (taken.has(it['Tên gọi'])) { errors.push(`“${it['Tên gọi']}” trùng tên với gói khác, đã bỏ qua`); continue; }
      taken.add(it['Tên gọi']);
      const copy = { ...it };
      Object.defineProperty(copy, '_pack', { value: pName, enumerable: false });
      merged.push(copy);
      packOf.set(it['Tên gọi'], pName);
      notes[it['Tên gọi']] = it['Tử kiếp']
        ? { "Giới thiệu": it['Giới thiệu'], "Cảnh báo": it['Tử kiếp']['Cảnh báo'], "Tên gói": pName }
        : { "Giới thiệu": it['Giới thiệu'], "Tên gói": pName };
      added += 1;
    }
    if (added > 0) {
      if (packIndex.has(pName)) {
        packs[packIndex.get(pName)].count += added;
      } else {
        packIndex.set(pName, packs.length);
        packs.push({ key: v.pack.key || pName, "Tên gói": pName, count: added, builtin: false });
      }
    }
  }

  if (merged.length === baseItems.length) {
    return { lib: baseLib, notes, packs, packOf, errors };
  }
  const lib = { ...baseLib, "Từ khóa": merged };
  Object.defineProperty(lib, '_packOf', { value: packOf, enumerable: false });
  Object.defineProperty(lib, '_packs', { value: packs, enumerable: false });
  return { lib, notes, packs, packOf, errors };
}

function luckPackOf(lib, name) {
  if (lib && lib._packOf && typeof lib._packOf.get === 'function') return lib._packOf.get(name) || LUCK_BUILTIN_PACK;
  return LUCK_BUILTIN_PACK;
}

function getLuckLib(baseLib, win) {
  const W = luckHostWin(win);
  if (!baseLib) {
    return W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.lib === 'function' ? W.__DL_LUCK__.lib() : null;
  }
  if (W && W.__DL_LUCK__ && W.__DL_LUCK__._base === baseLib && typeof W.__DL_LUCK__.lib === 'function') {
    return W.__DL_LUCK__.lib();
  }
  const rows = readWorkshopLuckRows(W);
  if (!rows.length) return baseLib;
  return mergeWorkshopLuck(baseLib, rows).lib;
}

function installLuckRuntime(win, baseLib, baseNotes) {
  const W = luckHostWin(win);
  if (!W || !baseLib) return null;
  if (W.__DL_LUCK__ && typeof W.__DL_LUCK__.detach === 'function') {
    try { W.__DL_LUCK__.detach(); } catch (_) { /* ignore */ }
  }
  let state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
  function rebuild(opts) {
    state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
    if (!opts || opts.emit !== false) {
      try {
        const Ev = W.CustomEvent || W.Event;
        if (typeof W.dispatchEvent === 'function' && typeof Ev === 'function') {
          W.dispatchEvent(new Ev('dl-luck-changed'));
        }
      } catch (_) { /* ignore */ }
    }
    return state.lib;
  }
  const onWs = () => rebuild({ emit: true });
  try { if (typeof W.addEventListener === 'function') W.addEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
  const api = {
    _base: baseLib,
    rebuild,
    lib: () => state.lib,
    notes: () => state.notes,
    packs: () => state.packs,
    packOf: (name) => state.packOf.get(name) || LUCK_BUILTIN_PACK,
    errors: () => state.errors.slice(),
    validateItem: validateLuckItem,
    validatePack: validateLuckPack,
    detach() {
      try { if (typeof W.removeEventListener === 'function') W.removeEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
    },
  };
  W.__DL_LUCK__ = api;
  W.DLLuckRebuild = rebuild;
  return api;
}

const LUCK_MAPS = new WeakMap();
function luckIndex(lib) {
  let m = LUCK_MAPS.get(lib);
  if (!m) { m = new Map(lib['Từ khóa'].map((e) => [e['Tên gọi'], e])); LUCK_MAPS.set(lib, m); }
  return m;
}
function luckClash(lib, names, e) {
  const by = luckIndex(lib);
  return names.find((n) => n !== e['Tên gọi'] && ((e['Tương khắc'] || []).includes(n) || ((by.get(n) || {})['Tương khắc'] || []).includes(e['Tên gọi']))) || null;
}

// ── Cấu trúc ngoại gắn Bàn tay vàng ──
const gfIsPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
function gfDropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(gfDropHoles);
  if (gfIsPlainObj(x)) {
    const o = {};
    for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = gfDropHoles(v);
    return o;
  }
  return x;
}

function gfRootSchema(z, gfType, gfSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = gfIsPlainObj(now) ? now : {};
    const g = gfIsPlainObj(input) && gfIsPlainObj(input['Bàn tay vàng']) ? input['Bàn tay vàng'] : null;
    if (!g || normGfId(g['Loại hình']) !== gfType) return { ...base };
    if (gfIsPlainObj(now) && JSON.stringify(g) === JSON.stringify(now['Bàn tay vàng'])) return { ...base };
    const r = gfSchema.safeParse(g);
    return r.success ? { ...base, "Bàn tay vàng": r.data } : { ...base };
  });
}

function guardGf(gfType, gfSchema, after, before) {
  const was = gfIsPlainObj(before) && gfIsPlainObj(before['Bàn tay vàng']) && normGfId(before['Bàn tay vàng']['Loại hình']) === gfType;
  const cur = gfIsPlainObj(after) && gfIsPlainObj(after['Bàn tay vàng']) ? after['Bàn tay vàng'] : null;
  const is = !!cur && normGfId(cur['Loại hình']) === gfType;
  if (was && !is) {
    return {
      value: JSON.parse(JSON.stringify(before['Bàn tay vàng'])),
      note: cur ? `Bàn tay vàng.Loại hình bị đổi thành “${cur['Loại hình']}”, đã thu hồi` : 'Bàn tay vàng bị xóa, đã thu hồi',
    };
  }
  if (!is) return null;
  const clean = gfDropHoles(cur);
  const r = gfSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before['Bàn tay vàng'])), note: 'Bàn tay vàng bị viết hỏng, đã khôi phục về trước lượt này' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

function gfKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  const clipStr = (s, max) => (max && [...s].length > max ? [...s].slice(0, max).join('') : s);
  const int = (def, lo = 0, hi = 99999) => pre((v) => { const n = toNum(v); return Number.isFinite(n) ? clamp(Math.round(n), lo, hi) : def; }, z.number());
  const num = (def, lo = 0, hi = 100, dec = 2) => pre((v) => {
    const n = toNum(v);
    if (!Number.isFinite(n)) return def;
    const f = Math.pow(10, dec);
    return Math.round(clamp(n, lo, hi) * f) / f;
  }, z.number());
  const bool = (def = false) => pre((v) => (v === true || v === 'true' ? true : v === false || v === 'false' ? false : def), z.boolean());
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string()).catch(def);
  const strNull = (def = null, max = 0) => pre((v) => {
    if (v == null || v === '' || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string().nullable()).catch(def);
  const pick = (list, def, aliasMap) => pre((v) => {
    if (v == null || v === '') return def;
    const s = String(v).trim();
    return (aliasMap && aliasMap[s]) || s;
  }, z.enum(list)).catch(def);
  const pickNull = (list, def = null, aliasMap) => pre((v) => {
    if (v == null || v === '') return def;
    const raw = String(v).trim();
    const s = (aliasMap && aliasMap[raw]) || raw;
    return list.includes(s) ? s : def;
  }, z.enum(list).nullable()).catch(def);
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(-max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const headList = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(0, max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const strList = (max, itemMax = 48) => pre((v) => {
    const a = Array.isArray(v) ? v : [];
    const seen = new Set();
    const out = [];
    for (const x of a) {
      if (x == null || typeof x === 'object') continue;
      const s = clipStr(String(x).trim(), itemMax);
      if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    }
    return out.slice(0, max);
  }, z.array(z.string()));
  const derived = () => pre(() => null, z.any());
  return { pre, int, num, bool, str, strNull, pick, pickNull, list, headList, strList, derived, clipStr };
}

function gfRewardSchema(z, K) {
  const promoShape = z.object({
    "Điều kiện": K.str('', 240),
    "Tiến độ": K.str('', 100),
    "Tên sau tấn giai": K.strNull(null, 45),
    "Hiệu quả sau tấn giai": K.str('', 450),
  }).nullable().catch(null);
  const fixShape = z.object({ "Điều kiện": K.str('', 240) }).nullable().catch(null);
  const doomShape = z.object({
    "Điều kiện": K.str('', 240),
    "Triệu chứng": K.pick(['Chưa hiện', 'Sắp tới', 'Giáng lâm'], 'Chưa hiện', ALIAS['Triệu chứng']),
    "Thời hạn": K.strNull(null, 60),
  }).nullable().catch(null);
  const luckObj = z.object({
    "Phẩm cấp": K.pick(LUCK_TIERS, 'Tím', ALIAS['Phẩm cấp khí vận']),
    "Hạng mục": K.pick(LUCK_CATS, 'Cơ duyên', ALIAS['Hạng mục từ khóa']),
    "Hiệu quả": K.str('', 450),
    "Cái giá": K.strNull(null, 320),
    "Trạng thái": K.pick(['Đang hiệu lực', 'Áp chế'], 'Đang hiệu lực', ALIAS['Trạng thái từ khóa']),
    "Tấn giai": promoShape,
    "Hóa giải": fixShape,
    "Tử kiếp": doomShape,
  });
  return z.object({
    "Tên gọi": K.str('Phần thưởng chưa rõ', 80),
    "Phẩm cấp": K.pickNull(GF_REWARD_TIERS, null, ALIAS['Phẩm cấp khí vận']),
    "Nguồn gốc": K.pick(GF_REWARD_SOURCES, 'Nhiệm vụ', GF_SOURCE_ALIAS),
    "Xuất xứ": K.str('DxD', 40),
    "Giải thích": K.str('', 320),
    "Giới hạn": K.pre((v) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, 200) : undefined), z.string().optional()).catch(undefined),
    "Điểm ưu đãi": K.pre((v) => { const n = Number(v); return Number.isFinite(n) && Math.round(n) >= 0 ? Math.round(n) : undefined; }, z.number().optional()).catch(undefined),
    "Điểm rơi": K.pick(GF_DROP_TARGETS, 'Khác', GF_DROP_ALIAS),
    "Ngày tháng": K.str('', 60),
    "Trạng thái": K.pick(['Chờ nhập sổ', 'Đã nhập sổ'], 'Chờ nhập sổ', { '待入账': 'Chờ nhập sổ', '已入账': 'Đã nhập sổ' }),
    "Số lượng": K.int(1, 1, 9999).optional(),
    "Hạng mục": K.str('', 40).optional(),
    "Từ khóa": K.pre((v) => (gfIsPlainObj(v) ? normalizeLuckRaw(v) : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    const o = { ...r };
    if (!o['Từ khóa']) delete o['Từ khóa'];
    if (!o['Số lượng'] || o['Số lượng'] <= 1) delete o['Số lượng'];
    if (!o['Hạng mục']) delete o['Hạng mục'];
    if (!o['Giới hạn']) delete o['Giới hạn'];
    if (o['Điểm ưu đãi'] == null) delete o['Điểm ưu đãi'];
    return o;
  });
}

function gfCommonShape(z, K, gfType, tones, opts) {
  const win = opts && opts.win;
  const defTone = gfDefaultTone(gfType, tones, win);
  const seesLuck = opts && typeof opts['Khí vận tri tình'] === 'boolean' ? opts['Khí vận tri tình'] : gfSeesLuck(gfType, null, win);
  const toneSchema = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
    "Tên gọi": K.str(defTone['Tên gọi'], 40),
    "Xưng hô": K.str(defTone['Xưng hô'], 40),
    "Thiết lập": K.strNull(null, 40),
    "Mô tả": K.str(defTone['Mô tả'], 300),
  }));
  const taskSchema = z.object({
    "Tiêu đề": K.str('Nhiệm vụ chưa đặt tên', 60),
    "Hạng mục": K.pick(GF_TASK_CATS, 'Thường nhật', GF_TASK_CAT_ALIAS),
    "Nội dung": K.str('', 240),
    "Thời hạn": K.str('Không hạn', 60),
    "Phần thưởng": K.str('', 160),
    "Thất bại": K.str('Không', 160),
    "Trạng thái": K.pick(GF_TASK_STATES, 'Đang tiến hành', GF_TASK_STATE_ALIAS),
  });
  const logSchema = z.object({
    "Tên gọi": K.str('', 80),
    "Điểm rơi": K.pick(GF_DROP_TARGETS, 'Khác', GF_DROP_ALIAS),
    "Ngày tháng": K.str('', 60),
  });
  return {
    "Loại hình": z.literal(gfType).catch(gfType),
    "Khí vận tri tình": K.bool(seesLuck),
    "Nhắc nhở": K.str('', 320),
    "Khẩu vị": toneSchema,
    "Nhiệm vụ": K.list(taskSchema, 8),
    "Chờ nhập sổ": K.list(gfRewardSchema(z, K), 999),
    "Nhật ký nhập sổ": K.headList(logSchema, 50),
    "Tóm tắt nhập thẳng": K.strList(120, 96),
  };
}

function gfBlockSchema(z, gfType, extraShape, finish, tones, opts) {
  const K = gfKit(z);
  const base = K.pre(
    (v) => (gfIsPlainObj(v) ? v : {}),
    z.object({ ...gfCommonShape(z, K, gfType, tones, opts), ...extraShape }),
  );
  return typeof finish === 'function' ? base.transform(finish) : base;
}

function gfHeroEq(stat) {
  const h = stat && stat['Nhân vật chính'];
  if (!h || typeof h !== 'object') return 1;
  if (h['Chiến lực'] && typeof h['Chiến lực'] === 'object' && Number.isFinite(h['Chiến lực']['Thường thái']) && typeof realmLvOfPower === 'function') {
    return Math.max(1, Math.round(realmLvOfPower(h['Chiến lực']['Thường thái'])));
  }
  return Number.isFinite(h['Cấp bậc Ma lực']) ? Math.max(1, h['Cấp bậc Ma lực']) : 1;
}

function gfHeroType(stat) {
  const h = stat && stat['Nhân vật chính'];
  if (!h || typeof h !== 'object') return 'Dị năng giả';
  if (h['Xuất thân'] === 'Sinh vật thần thoại') return 'Sinh vật thần thoại';
  if ((h['Thần đồ'] && h['Thần đồ']['Thần vị']) || h['Thần giai'] || (Number(h['Cấp bậc Ma lực']) >= 100)) return 'Thần minh';
  return 'Dị năng giả';
}

function gfFixDropTarget(target, part) {
  if (target === 'Ví tiền' && part === 'DxD Sau') return 'Hành trang';
  return target;
}

const GF_AI_PENDING_CAP = 12;

function gfPushPending(G, reward, part) {
  const drop = gfFixDropTarget(reward['Điểm rơi'] || 'Khác', part);
  const item = { ...reward, "Điểm rơi": drop, "Trạng thái": 'Chờ nhập sổ' };
  const qty = Math.max(1, Math.round(Number(item['Số lượng']) || 1));
  const list = Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'].slice() : [];
  if ((drop === 'Hành trang' || drop === 'Ví tiền') && !item['Từ khóa']) {
    const idx = list.findIndex((x) => x && x['Trạng thái'] === 'Chờ nhập sổ' && x['Tên gọi'] === item['Tên gọi'] && x['Điểm rơi'] === drop && !x['Từ khóa']);
    if (idx >= 0) {
      const prev = list[idx];
      list[idx] = { ...prev, "Số lượng": Math.min(9999, Math.max(1, Math.round(Number(prev['Số lượng']) || 1) + qty)) };
      G['Chờ nhập sổ'] = list.slice(-999);
      return list[idx];
    }
  }
  if (qty > 1) item['Số lượng'] = qty;
  else delete item['Số lượng'];
  list.push(item);
  G['Chờ nhập sổ'] = list.slice(-999);
  return item;
}

const GF_WALLET_TIER_VAL = Object.freeze({ 'Trắng': 100, 'Vàng': 500, 'Tím': 2500, 'Đỏ': 12000, 'Kim': 60000, 'Thải': 300000 });

function gfParseViMoneyVal(rawText, tier, coin) {
  const clean = String(rawText || '').replace(/(?<=\d)\.(?=\d{3}(?:\D|$))/g, '');
  const coinPat = coin === 'Yên Nhật' ? 'Liên\\s*Bang\\s*Tệ' : '(?:Kim\\s*Hồn\\s*Tệ|Đấu\\s*La\\s*Tệ|Tinh\\s*La\\s*Tệ)';
  const unitMul = (u) => {
    const s = String(u || '').toLowerCase();
    if (s === 'tỷ') return 1e9;
    if (s === 'triệu') return 1e6;
    if (s === 'vạn') return 1e4;
    if (s === 'nghìn' || s === 'ngàn') return 1e3;
    return 1;
  };
  const mDig = new RegExp('(\\d+)\\s*(nghìn|ngàn|vạn|triệu|tỷ)?\\s*' + coinPat, 'iu').exec(clean);
  if (mDig) return Number(mDig[1]) * unitMul(mDig[2]);
  const wordNum = { không: 0, linh: 0, lẻ: 0, một: 1, mốt: 1, hai: 2, ba: 3, bốn: 4, tư: 4, năm: 5, lăm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9 };
  const parseGroup = (toks) => {
    let val = 0, cur = 0, used = false;
    for (let i = 0; i < toks.length; i += 1) {
      const w = toks[i];
      if (w === 'trăm') { val += (cur || 1) * 100; cur = 0; used = true; }
      else if (w === 'mươi') { val += (cur || 1) * 10; cur = 0; used = true; }
      else if (w === 'mười') { val += 10; cur = 0; used = true; }
      else if (Object.prototype.hasOwnProperty.call(wordNum, w)) { cur = wordNum[w]; used = true; }
    }
    return used ? val + cur : 0;
  };
  const mTxt = new RegExp('([a-zà-ỹ\\s]{2,60}?)\\s*(?:đồng\\s+)?' + coinPat, 'iu').exec(clean.toLowerCase());
  if (mTxt) {
    const toks = mTxt[1].trim().split(/\s+/u);
    let total = 0, buf = [];
    for (const tk of toks) {
      if (tk === 'tỷ' || tk === 'triệu' || tk === 'vạn' || tk === 'nghìn' || tk === 'ngàn') {
        const g = parseGroup(buf) || 1;
        total += g * unitMul(tk);
        buf = [];
      } else if (tk === 'trăm' || tk === 'mươi' || tk === 'mười' || Object.prototype.hasOwnProperty.call(wordNum, tk)) {
        buf.push(tk);
      } else {
        buf = []; total = 0;
      }
    }
    if (buf.length) total += parseGroup(buf);
    if (total > 0) return total;
  }
  const mult = coin === 'Yên Nhật' ? 50 : 1;
  return (GF_WALLET_TIER_VAL[tier] || 200) * mult;
}

/** Khi số mục Chờ nhập sổ vượt ngưỡng (12 mục), các mục thường quy xác định sẵn
 *  (Hành trang / Ví tiền / Khí vận kèm Từ khóa) được kịch bản tự động nhập thẳng vào biến chính,
 *  giữ <= 12 mục bậc cao/phức tạp cho AI đối chiếu, đảm bảo quay nhiều không bao giờ mất đồ. */
function gfAutoSettleBulk(stat, cap = GF_AI_PENDING_CAP) {
  const G = stat && stat['Bàn tay vàng'];
  if (!G || !Array.isArray(G['Chờ nhập sổ'])) return [];
  const pend = G['Chờ nhập sổ'].filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ');
  if (pend.length <= cap) return [];
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || 'Tiền Truyện';
  const today = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const tierRank = (t) => { const i = GF_TIER_UP.indexOf(t); return i < 0 ? -1 : i; };

  const canAuto = (r) => {
    const drop = gfFixDropTarget(r['Điểm rơi'] || 'Khác', part);
    if (drop === 'Hành trang' || drop === 'Ví tiền') return true;
    if (drop === 'Khí vận' && gfIsPlainObj(r['Từ khóa'])) {
      const hero = stat['Nhân vật chính'] || (stat['Nhân vật chính'] = {});
      const luck = hero['Khí vận'] && gfIsPlainObj(hero['Khí vận']) ? hero['Khí vận'] : (hero['Khí vận'] = { "Từ khóa": {}, "Kết cục": null });
      const bag = gfIsPlainObj(luck['Từ khóa']) ? luck['Từ khóa'] : (luck['Từ khóa'] = {});
      if (bag[r['Tên gọi']] || Object.keys(bag).length >= 9) return false;
      if (r['Phẩm cấp'] === 'Thải' && Object.values(bag).filter((x) => x && x['Phẩm cấp'] === 'Thải').length >= 2) return false;
      return true;
    }
    return false;
  };

  const indexed = G['Chờ nhập sổ'].map((r, idx) => ({ r, idx }));
  const autoCands = indexed
    .filter(({ r }) => r && r['Trạng thái'] === 'Chờ nhập sổ' && canAuto(r))
    .sort((a, b) => tierRank(a.r['Phẩm cấp']) - tierRank(b.r['Phẩm cấp']) || a.idx - b.idx);

  let needSettle = pend.length - cap;
  const settledIdx = new Set();
  const summaries = Array.isArray(G['Tóm tắt nhập thẳng']) ? G['Tóm tắt nhập thẳng'].slice() : [];
  const log = Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'].slice() : [];

  for (const { r, idx } of autoCands) {
    if (needSettle <= 0) break;
    const drop = gfFixDropTarget(r['Điểm rơi'] || 'Khác', part);
    const qty = Math.max(1, Math.round(Number(r['Số lượng']) || 1));
    if (drop === 'Hành trang') {
      if (!gfIsPlainObj(stat['Hành trang'])) stat['Hành trang'] = {};
      const ex = gfIsPlainObj(stat['Hành trang'][r['Tên gọi']]) ? stat['Hành trang'][r['Tên gọi']] : null;
      if (ex) {
        ex['Số lượng'] = Math.min(1e9, Math.max(1, Number(ex['Số lượng']) || 1) + qty);
      } else {
        stat['Hành trang'][r['Tên gọi']] = {
          "Hạng mục": r['Hạng mục'] || 'Kỳ trân',
          "Số lượng": qty,
          "Giải thích": r['Giải thích'] || `${r['Xuất xứ'] && r['Xuất xứ'] !== 'DxD' ? `Xuyên giới (${r['Xuất xứ']}) · ` : ''}Phần thưởng bậc ${r['Phẩm cấp'] || ''}`,
          ...(r['Phẩm cấp'] ? { "Phẩm cấp": `Bậc ${r['Phẩm cấp']}` } : {}),
        };
      }
    } else if (drop === 'Ví tiền') {
      if (!gfIsPlainObj(stat['Ví tiền'])) stat['Ví tiền'] = {};
      const coin = part === 'Shin DxD' ? 'Yên Nhật' : 'Ma Kim';
      const unitVal = gfParseViMoneyVal(String(r['Giải thích'] || '') + ' ' + String(r['Tên gọi'] || ''), r['Phẩm cấp'], coin);
      stat['Ví tiền'][coin] = Math.max(0, Number(stat['Ví tiền'][coin]) || 0) + unitVal * qty;
    } else if (drop === 'Khí vận' && gfIsPlainObj(r['Từ khóa'])) {
      const bag = stat['Nhân vật chính']['Khí vận']['Từ khóa'];
      if (bag[r['Tên gọi']] || Object.keys(bag).length >= 9) continue;
      if (r['Phẩm cấp'] === 'Thải' && Object.values(bag).filter((x) => x && x['Phẩm cấp'] === 'Thải').length >= 2) continue;
      bag[r['Tên gọi']] = { ...JSON.parse(JSON.stringify(r['Từ khóa'])), "Nguồn gốc": r['Nguồn gốc'] || 'Quay thưởng', "Ngày nhận": r['Ngày tháng'] || today };
    } else {
      continue;
    }
    settledIdx.add(idx);
    needSettle -= 1;
    const label = qty > 1 ? `${r['Tên gọi']}×${qty}` : r['Tên gọi'];
    log.unshift({ "Tên gọi": String(label).slice(0, 76), "Điểm rơi": drop, "Ngày tháng": r['Ngày tháng'] || today });
    summaries.push(`${label} (${r['Phẩm cấp'] ? 'Bậc ' + r['Phẩm cấp'] + '→' : '→'}${drop})`.slice(0, 92));
  }

  if (!settledIdx.size) return [];
  G['Chờ nhập sổ'] = G['Chờ nhập sổ'].filter((_, i) => !settledIdx.has(i));
  G['Nhật ký nhập sổ'] = log.slice(0, 50);
  G['Tóm tắt nhập thẳng'] = [...new Set(summaries)].slice(-120);
  return [...settledIdx];
}

function gfOnUpdatedCommon(gfType, after, before) {
  const G = after && after['Bàn tay vàng'];
  if (!G || normGfId(G['Loại hình']) !== gfType) return;
  const prevG = before && gfIsPlainObj(before['Bàn tay vàng']) && normGfId(before['Bàn tay vàng']['Loại hình']) === gfType ? before['Bàn tay vàng'] : null;
  const part = (after['Thời không'] && after['Thời không']['Phần hiện tại']) || null;
  const todayStr = (after['Thời không'] && after['Thời không']['Ngày giới ngoại']) || '';
  const todayKey = dateKey(todayStr);

  if (prevG && gfIsPlainObj(prevG['Khẩu vị'])) G['Khẩu vị'] = JSON.parse(JSON.stringify(prevG['Khẩu vị']));
  if (prevG && typeof prevG['Khí vận tri tình'] === 'boolean') G['Khí vận tri tình'] = prevG['Khí vận tri tình'];
  const log = prevG && Array.isArray(prevG['Nhật ký nhập sổ']) ? JSON.parse(JSON.stringify(prevG['Nhật ký nhập sổ'])) : (Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'].slice() : []);

  const prevActive = new Set((prevG && Array.isArray(prevG['Nhiệm vụ']) ? prevG['Nhiệm vụ'] : []).filter((t) => t['Trạng thái'] === 'Đang tiến hành').map((t) => t['Tiêu đề']));
  const rawTasks = Array.isArray(G['Nhiệm vụ']) ? G['Nhiệm vụ'] : [];
  let activeCount = 0;
  const keepFlags = rawTasks.map((t) => {
    if (t['Trạng thái'] !== 'Đang tiến hành') return true;
    if (prevActive.has(t['Tiêu đề'])) { activeCount += 1; return activeCount <= 3; }
    return null;
  });
  const tasks = [];
  for (let i = 0; i < rawTasks.length; i += 1) {
    let keep = keepFlags[i];
    if (keep === null) {
      if (activeCount < 3) { activeCount += 1; keep = true; }
      else keep = false;
    }
    if (!keep) continue;
    const t = { ...rawTasks[i] };
    if (t['Trạng thái'] === 'Đang tiến hành' && t['Thời hạn'] && t['Thời hạn'] !== 'Không hạn' && t['Thời hạn'] !== '不限' && todayKey != null) {
      const dueKey = dateKey(t['Thời hạn']);
      if (dueKey != null && todayKey > dueKey) t['Trạng thái'] = 'Đã thất bại';
    }
    tasks.push(t);
  }
  G['Nhiệm vụ'] = tasks.slice(-8);

  const pending = [];
  for (const r of (Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [])) {
    const fixed = { ...r, "Điểm rơi": gfFixDropTarget(r['Điểm rơi'], part) };
    if (fixed['Trạng thái'] === 'Đã nhập sổ') {
      const q = Math.max(1, Math.round(Number(fixed['Số lượng']) || 1));
      const nm = q > 1 ? `${fixed['Tên gọi']}×${q}` : fixed['Tên gọi'];
      log.unshift({ "Tên gọi": String(nm).slice(0, 76), "Điểm rơi": fixed['Điểm rơi'], "Ngày tháng": fixed['Ngày tháng'] || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G['Chờ nhập sổ'] = pending.slice(-999);
  G['Nhật ký nhập sổ'] = log.slice(0, 50);
  G['Tóm tắt nhập thẳng'] = [];
}

function gfPickLuckReward(lib, stat, tier, source, today, rand = Math.random) {
  if (!lib || !Array.isArray(lib['Từ khóa'])) return null;
  const ownedObj = (stat && stat['Nhân vật chính'] && stat['Nhân vật chính']['Khí vận'] && stat['Nhân vật chính']['Khí vận']['Từ khóa']) || {};
  const pendingLuck = ((stat && stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Chờ nhập sổ']) || [])
    .filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Khí vận' && r['Từ khóa']);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r['Tên gọi'])))];
  if (ownedNames.length >= 9) return null;
  if (tier === 'Thải') {
    const rb = Object.values(ownedObj).filter((x) => x && x['Phẩm cấp'] === 'Thải').length
      + pendingLuck.filter((r) => r['Phẩm cấp'] === 'Thải').length;
    if (rb >= 2) return null;
  }
  const heroType = gfHeroType(stat);
  const cand = lib['Từ khóa'].filter((e) => e['Phẩm cấp'] === tier && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e['Tên gọi']) && !luckClash(lib, ownedNames, e));
  if (!cand.length) return null;
  const e = cand[Math.floor(rand() * cand.length)];
  const entry = {
    "Phẩm cấp": e['Phẩm cấp'],
    "Hạng mục": e['Hạng mục'],
    "Hiệu quả": e['Hiệu quả'],
    "Cái giá": e['Cái giá'] || null,
    "Trạng thái": 'Đang hiệu lực',
    "Tấn giai": e['Phẩm cấp'] !== 'Thải' && e['Tấn giai'] ? {
      "Điều kiện": e['Tấn giai']['Điều kiện'],
      "Tiến độ": '',
      "Tên sau tấn giai": e['Tấn giai']['Tên sau tấn giai'] || null,
      "Hiệu quả sau tấn giai": e['Tấn giai']['Hiệu quả sau tấn giai'],
    } : null,
    "Hóa giải": null,
    "Tử kiếp": null,
  };
  return {
    "Tên gọi": e['Tên gọi'],
    "Phẩm cấp": e['Phẩm cấp'],
    "Nguồn gốc": source,
    "Xuất xứ": 'DxD',
    "Giải thích": e['Giới thiệu'],
    "Điểm rơi": 'Khí vận',
    "Ngày tháng": today || '',
    "Trạng thái": 'Chờ nhập sổ',
    "Từ khóa": entry,
  };
}

function gfPrizeCategory(x) {
  if (!x) return 'Khác';
  if (x['Điểm rơi'] === 'Bí pháp') return 'Bí pháp';
  if (x['Loại hình'] || x['Hạng mục']) return x['Loại hình'] || x['Hạng mục'];
  const n = String(x['Tên gọi'] || '') + ' ' + String(x['Giải thích'] || '');
  if (/ký ức|tâm đắc|thủ trác|thể ngộ|chiến ức|cảm ngộ/iu.test(n)) return 'Ký ức tu hành';
  if (/đan|thang|hoàn|tán|dịch|lộ|tửu|mì|quả|thảo|chi|liên|sâm|hoa/iu.test(n)) return 'Đan dược linh thực';
  if (/công|quyết|kinh|pháp|thuật|kiếm ý|hô hấp|bộ|đồng/iu.test(n)) return 'Bí pháp';
  if (/tinh huyết|huyết mạch|cốt|tủy|ấn thức tỉnh|thú hồn/iu.test(n) || x['Điểm rơi'] === 'Quân Cờ Ác Quỷ' || x['Điểm rơi'] === 'Ấn thức tỉnh') return 'Huyết mạch cốt hoàn';
  if (/đồ|phương|quyển|phổ|trận/iu.test(n)) return 'Bí quyển đồ phổ';
  if (/kiếm|đao|thương|chùy|thuẫn|giáp|châm|pháo|kính|tháp|đỉnh|chung|ấn|xích|nhận/iu.test(n)) return 'Pháp bảo khí vật';
  return x['Điểm rơi'] || 'Kỳ vật';
}

const GF_ART_BASE_WEIGHT = 0.40;
const GF_ART_TARGET_SHARE = 0.048;

function gfOwnedArtNames(stat) {
  const out = new Set();
  const arts = stat && stat['Nhân vật chính'] && stat['Nhân vật chính']['Bí pháp'];
  if (arts && typeof arts === 'object' && !Array.isArray(arts)) {
    for (const k of Object.keys(arts)) if (k && k.trim()) out.add(k.trim());
  }
  const pend = (stat && stat['Bàn tay vàng'] && Array.isArray(stat['Bàn tay vàng']['Chờ nhập sổ'])) ? stat['Bàn tay vàng']['Chờ nhập sổ'] : [];
  for (const r of pend) {
    if (r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Bí pháp' && r['Tên gọi']) out.add(String(r['Tên gọi']).trim());
  }
  return out;
}

const _gfPoolIndexCache = typeof WeakMap === 'function' ? new WeakMap() : null;
function gfPoolIndex(rawList) {
  if (!Array.isArray(rawList)) return null;
  if (_gfPoolIndexCache) {
    const cached = _gfPoolIndexCache.get(rawList);
    if (cached && cached.len === rawList.length) return cached;
  }
  const byName = new Map();
  const byTierAll = new Map();
  const byTierNoBoard = new Map();
  for (let i = 0; i < rawList.length; i += 1) {
    const x = rawList[i];
    if (!x) continue;
    if (x['Tên gọi'] && !byName.has(x['Tên gọi'])) byName.set(x['Tên gọi'], x);
    if (x['名称'] && !byName.has(x['名称'])) byName.set(x['名称'], x);
    const t = x['Phẩm cấp'];
    if (t) {
      let arrAll = byTierAll.get(t);
      if (!arrAll) { arrAll = []; byTierAll.set(t, arrAll); }
      arrAll.push(x);
      if (x['Điểm rơi'] !== 'Bảng') {
        let arrNb = byTierNoBoard.get(t);
        if (!arrNb) { arrNb = []; byTierNoBoard.set(t, arrNb); }
        arrNb.push(x);
      }
    }
  }
  const entry = { len: rawList.length, byName, byTierAll, byTierNoBoard };
  if (_gfPoolIndexCache) _gfPoolIndexCache.set(rawList, entry);
  return entry;
}

function gfRollPoolReward({ pool, luckLib: lib, stat, gfType, tier, source, rand = Math.random, luckChance = 0.1, seen = null, batch = null, ownedArts: optsOwnedArts = null }) {
  const part = (stat && stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
  const today = (stat && stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const band = gfStrengthBand(gfHeroEq(stat));
  const rawList = Array.isArray(pool) ? pool : (pool && (pool['Phần thưởng'] || pool['奖品'])) || [];
  const pIdx = gfPoolIndex(rawList);
  const items = pIdx
    ? ((gfType !== 'Thâm Lam Cộng Điểm' ? pIdx.byTierNoBoard.get(tier) : pIdx.byTierAll.get(tier)) || [])
    : rawList.filter((x) => x && x['Phẩm cấp'] === tier && !(gfType !== 'Thâm Lam Cộng Điểm' && x['Điểm rơi'] === 'Bảng'));
  let cand = items.filter((x) => !Array.isArray(x['Khoảng cường độ']) || !x['Khoảng cường độ'].length || x['Khoảng cường độ'].includes(band));
  if (!cand.length && items.length) {
    let bestDist = Infinity;
    for (const x of items) {
      const segs = Array.isArray(x['Khoảng cường độ']) && x['Khoảng cường độ'].length ? x['Khoảng cường độ'] : [band];
      const dist = Math.min(...segs.map((s) => Math.abs(s - band)));
      if (dist < bestDist) { bestDist = dist; cand = [x]; }
      else if (dist === bestDist) cand.push(x);
    }
  }

  const ownedArts = optsOwnedArts || gfOwnedArtNames(stat);
  if (ownedArts.size && cand.length > 1) {
    const filtered = cand.filter((x) => !(x['Điểm rơi'] === 'Bí pháp' && ownedArts.has(String(x['Tên gọi'] || '').trim())));
    if (filtered.length) cand = filtered;
  }

  let picked = null;
  if (cand.length === 1) {
    picked = cand[0];
  } else if (cand.length > 1) {
    if (batch && !batch.drops) batch.drops = new Map();
    const seenSet = seen && typeof seen.has === 'function' ? seen : null;
    const hasArt = cand.some((x) => x['Điểm rơi'] === 'Bí pháp');
    const hasCustomWeight = hasArt || !!(seenSet && seenSet.size) || !!batch;
    if (!hasCustomWeight) {
      picked = cand[Math.floor(rand() * cand.length)];
    } else {
      const artCntInCand = hasArt ? cand.reduce((n, x) => n + (x['Điểm rơi'] === 'Bí pháp' ? 1 : 0), 0) : 0;
      const nonArtCntInCand = cand.length - artCntInCand;
      const artNormWeight = (artCntInCand > 0 && nonArtCntInCand > 0)
        ? Math.min(GF_ART_BASE_WEIGHT, (GF_ART_TARGET_SHARE * nonArtCntInCand) / ((1 - GF_ART_TARGET_SHARE) * artCntInCand))
        : GF_ART_BASE_WEIGHT;
      let totalW = 0;
      const weights = cand.map((x) => {
        let w = 1;
        if (x['Điểm rơi'] === 'Bí pháp') {
          w *= artNormWeight;
          if (batch && batch.drops) {
            const artCnt = batch.drops.get('Bí pháp') || 0;
            if (artCnt >= 2) w *= 0.06;
            else if (artCnt >= 1) w *= 0.22;
          }
        }
        if (batch && batch.names && batch.names.has(x['Tên gọi'])) w *= 0.001;
        else if (seenSet && seenSet.has(x['Tên gọi'])) w *= 0.05;
        if (batch && batch.sources) {
          const src = x['Xuất xứ'] || 'DxD';
          const cnt = batch.sources.get(src) || 0;
          const lim = src === 'DxD' ? 2 : 1;
          if (cnt >= lim) w *= 0.15;
        }
        if (batch && batch.cats) {
          const cat = gfPrizeCategory(x);
          if ((batch.cats.get(cat) || 0) >= 2) w *= 0.25;
        }
        totalW += w;
        return w;
      });
      if (!(totalW > 0)) {
        picked = cand[Math.floor(rand() * cand.length)];
      } else {
        let roll = rand() * totalW;
        picked = cand[cand.length - 1];
        for (let i = 0; i < cand.length; i += 1) {
          roll -= weights[i];
          if (roll < 0) { picked = cand[i]; break; }
        }
      }
    }
    if (picked && picked['Điểm rơi'] === 'Bí pháp' && ownedArts.has(String(picked['Tên gọi'] || '').trim())) {
      const nonArts = cand.filter((x) => x['Điểm rơi'] !== 'Bí pháp');
      if (nonArts.length) picked = nonArts[Math.floor(rand() * nonArts.length)];
    }
  }

  const highTier = GF_TIER_UP.indexOf(tier) >= GF_TIER_UP.indexOf('Tím');
  if (highTier && (!picked || picked['Điểm rơi'] !== 'Khí vận') && rand() < luckChance) {
    const lr = gfPickLuckReward(lib, stat, tier, source, today, rand);
    if (lr) {
      if (batch) {
        if (batch.names) batch.names.add(lr['Tên gọi']);
        if (batch.cats) batch.cats.set('Khí vận', (batch.cats.get('Khí vận') || 0) + 1);
        if (batch.drops) batch.drops.set('Khí vận', (batch.drops.get('Khí vận') || 0) + 1);
      }
      return lr;
    }
  }
  if (!picked) {
    return {
      "Tên gọi": `Kỳ trân bậc ${tier}`,
      "Phẩm cấp": tier,
      "Nguồn gốc": source,
      "Xuất xứ": 'DxD',
      "Giải thích": 'Một phần cơ duyên tiếp tế phù hợp tu vi hiện tại.',
      "Điểm rơi": 'Hành trang',
      "Ngày tháng": today,
      "Trạng thái": 'Chờ nhập sổ',
    };
  }
  if (batch) {
    const src = picked['Xuất xứ'] || 'DxD';
    const cat = gfPrizeCategory(picked);
    const drop = picked['Điểm rơi'] || 'Hành trang';
    if (batch.names) batch.names.add(picked['Tên gọi']);
    if (batch.sources) batch.sources.set(src, (batch.sources.get(src) || 0) + 1);
    if (batch.cats) batch.cats.set(cat, (batch.cats.get(cat) || 0) + 1);
    if (batch.drops) batch.drops.set(drop, (batch.drops.get(drop) || 0) + 1);
  }
  const out = {
    "Tên gọi": picked['Tên gọi'],
    "Phẩm cấp": picked['Phẩm cấp'],
    "Nguồn gốc": source,
    "Xuất xứ": picked['Xuất xứ'] || 'DxD',
    "Giải thích": picked['Giải thích'] || '',
    "Điểm rơi": gfFixDropTarget(picked['Điểm rơi'] || 'Hành trang', part),
    "Ngày tháng": today,
    "Trạng thái": 'Chờ nhập sổ',
  };
  if (picked['Hạng mục'] || picked['Loại']) out['Hạng mục'] = picked['Hạng mục'] || picked['Loại'];
  if (picked['Giới hạn']) out['Giới hạn'] = picked['Giới hạn'];
  if (picked['Phục sinh']) out['Phục sinh'] = true;
  if (picked['Điểm rơi'] === 'Tiền tệ' && picked['Số lượng']) out['Số lượng'] = picked['Số lượng'];
  return out;
}

function gfDeleteTask(G, payload = {}) {
  if (!G || !Array.isArray(G['Nhiệm vụ'])) return { ok: false, why: 'Không tìm thấy danh sách nhiệm vụ' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantTitle = typeof payload['Tiêu đề'] === 'string' ? payload['Tiêu đề'].trim() : (typeof payload['标题'] === 'string' ? payload['标题'].trim() : '');
  let hit = -1;
  if (idx >= 0 && idx < G['Nhiệm vụ'].length) {
    const t = G['Nhiệm vụ'][idx];
    if (t && (!wantTitle || t['Tiêu đề'] === wantTitle)) hit = idx;
  }
  if (hit < 0 && wantTitle) {
    hit = G['Nhiệm vụ'].findIndex((t) => t && t['Tiêu đề'] === wantTitle);
  }
  if (hit < 0) return { ok: false, why: 'Danh sách nhiệm vụ đã thay đổi, vui lòng thử lại' };
  const [removed] = G['Nhiệm vụ'].splice(hit, 1);
  return { ok: true, "Tiêu đề": (removed && removed['Tiêu đề']) || wantTitle || 'Nhiệm vụ' };
}

function gfApplyTone(G, gfType, payload, win) {
  if (!G || !payload || typeof payload !== 'object') return { ok: false, why: 'Nội dung khẩu vị chưa đầy đủ' };
  const clip = (s, max) => { const t = String(s == null ? '' : s).trim(); return max && [...t].length > max ? [...t].slice(0, max).join('') : t; };
  const info = gfInfoOf(gfType, win) || {};
  const oldTone = G['Khẩu vị'] || {};
  const name = clip(payload['Tên gọi'] || payload['名字'], 40) || oldTone['Tên gọi'] || info['Tên mặc định'] || 'Hệ thống';
  const call = clip(payload['Xưng hô'] || payload['称呼'], 40) || oldTone['Xưng hô'] || info['Xưng hô mặc định'] || 'Ký chủ';
  const preset = clip(payload['Thiết lập'] || payload['预设'], 40) || null;
  const desc = clip(payload['Mô tả'] || payload['描述'], 300);
  G['Khẩu vị'] = { "Tên gọi": name, "Xưng hô": call, "Thiết lập": preset, "Mô tả": desc };
  return { ok: true, "Khẩu vị": G['Khẩu vị'] };
}

function gfDiscardPending(G, payload = {}) {
  if (!G || !Array.isArray(G['Chờ nhập sổ'])) return { ok: false, why: 'Không tìm thấy danh sách chờ nhập sổ' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantName = typeof payload['Tên gọi'] === 'string' ? payload['Tên gọi'].trim() : (typeof payload['名称'] === 'string' ? payload['名称'].trim() : '');
  let hit = -1;
  if (idx >= 0 && idx < G['Chờ nhập sổ'].length) {
    const item = G['Chờ nhập sổ'][idx];
    if (item && item['Trạng thái'] === 'Chờ nhập sổ' && (!wantName || item['Tên gọi'] === wantName)) hit = idx;
  }
  if (hit < 0 && wantName) {
    for (let i = G['Chờ nhập sổ'].length - 1; i >= 0; i -= 1) {
      const item = G['Chờ nhập sổ'][i];
      if (item && item['Trạng thái'] === 'Chờ nhập sổ' && item['Tên gọi'] === wantName) { hit = i; break; }
    }
  }
  if (hit < 0) return { ok: false, why: 'Mục chờ nhập sổ này đã không còn trong danh sách' };
  const [removed] = G['Chờ nhập sổ'].splice(hit, 1);
  return { ok: true, "Tên gọi": removed['Tên gọi'], "Điểm rơi": removed['Điểm rơi'] || 'Khác' };
}

function gfRecentProse(env, maxMsgs = 4, maxChars = 1800) {
  const list = env && typeof env.chat === 'function' ? (env.chat() || []) : [];
  if (!Array.isArray(list) || !list.length) return '(Chưa có chính văn)';
  const tail = list.filter((m) => m && !m.is_hidden && !m.is_system).slice(-maxMsgs);
  const cleaned = tail.map((m) => {
    const raw = String(m.mes != null ? m.mes : (m.message != null ? m.message : ''));
    return raw
      .replace(/<(UpdateVariable|update|thinking|think|core_review|thẩm_tra_cốt_lõi|核心审查|status|StatusPlaceHolderImpl)[^>]*>[\s\S]*?<\/\1>/giu, '')
      .replace(/```[\s\S]*?```/gu, '')
      .replace(/<[^>]+>/gu, '')
      .replace(/\n{2,}/gu, '\n')
      .trim();
  }).filter(Boolean).join('\n…\n');
  if (!cleaned) return '(Chưa có chính văn)';
  return cleaned.length > maxChars ? cleaned.slice(-maxChars) : cleaned;
}

function gfPromptContext(stat, env) {
  const h = (stat && stat['Nhân vật chính']) || {};
  const t = (stat && stat['Thời không']) || {};
  const G = (stat && stat['Bàn tay vàng']) || {};
  const pw = h['Chiến lực'] && typeof h['Chiến lực'] === 'object' ? (h['Chiến lực']['Văn bản thực chiến'] || fmtPower(h['Chiến lực']['Thực chiến'] || h['Chiến lực']['Thường thái'])) : null;
  const souls = h['Thần Khí'] && typeof h['Thần Khí'] === 'object' ? Object.keys(h['Thần Khí']).join(', ') : '';
  const present = stat && stat['Nhân vật'] && typeof stat['Nhân vật'] === 'object'
    ? Object.entries(stat['Nhân vật']).filter(([, p]) => p && p['Có mặt']).map(([k]) => k)
    : [];
  const heroBits = [
    h['Họ tên'] ? `Họ tên: ${h['Họ tên']}` : '',
    t['Phần hiện tại'] ? `Phần: ${t['Phần hiện tại']}` : '',
    t['Ngày giới ngoại'] ? `Ngày giới ngoại: ${t['Ngày giới ngoại']}` : '',
    t['Địa điểm'] ? `Địa điểm: ${t['Địa điểm']}` : '',
    h['Xuất thân'] ? `Xuất thân: ${h['Xuất thân']}` : '',
    pw ? `Chiến lực thực chiến: ${pw}` : '',
    h['Cấp bậc Ma lực'] != null ? `Ma lực: cấp ${h['Cấp bậc Ma lực']}` : '',
    souls ? `Thần Khí: ${souls}` : '',
    h['Thương thế'] && String(h['Thương thế']) !== 'Không' ? `Thương thế: ${h['Thương thế']}` : '',
    present.length ? `Có mặt: ${present.join(', ')}` : '',
  ].filter(Boolean);

  const g0 = stat && stat['Chỉ dẫn nguyên tác'];
  const guideBits = [];
  if (t['Màn hiện tại']) guideBits.push(`Màn hiện tại: ${t['Màn hiện tại']}`);
  if (g0 && typeof g0 === 'object') {
    if (g0['Sự kiện hiện tại']) guideBits.push(`Sự kiện hiện tại: ${g0['Sự kiện hiện tại']}`);
  } else if (typeof g0 === 'string' && g0.trim()) {
    guideBits.push(g0.trim());
  }

  const nc = stat && stat['Cốt lõi tự sự'];
  const coreText = nc && typeof nc === 'object' && nc['Cốt lõi']
    ? `${nc['Cốt lõi']}${nc['Giai đoạn'] ? ` (Giai đoạn: ${nc['Giai đoạn']})` : ''}`
    : 'Không có';

  const luckMap = (h['Khí vận'] && h['Khí vận']['Từ khóa'] && typeof h['Khí vận']['Từ khóa'] === 'object') ? h['Khí vận']['Từ khóa'] : {};
  const luckList = Object.entries(luckMap).map(([nm, e]) => {
    if (!e || typeof e !== 'object') return nm;
    const dj = e['Tử kiếp'] && e['Tử kiếp']['Triệu chứng'] && e['Tử kiếp']['Triệu chứng'] !== 'Chưa hiện'
      ? ` [Tử kiếp: ${e['Tử kiếp']['Triệu chứng']}${e['Tử kiếp']['Thời hạn'] ? ', hạn ' + e['Tử kiếp']['Thời hạn'] : ''}]`
      : '';
    return `${nm} (${e['Phẩm cấp'] || ''} · ${e['Trạng thái'] || 'Đang hiệu lực'}): ${e['Hiệu quả'] || ''}${dj}`;
  });

  const tone = (G['Khẩu vị'] && typeof G['Khẩu vị'] === 'object') ? G['Khẩu vị'] : {};
  const toneText = `Tên gọi: ${tone['Tên gọi'] || 'Hệ thống'}; Xưng hô: ${tone['Xưng hô'] || 'Ký chủ'}${tone['Thiết lập'] ? `; Thiết lập: ${tone['Thiết lập']}` : ''}${tone['Mô tả'] ? `; Phong cách: ${tone['Mô tả']}` : ''}`;

  return {
    "Tóm tắt nhân vật chính": heroBits.join('; ') || '(Không)',
    "Chính văn gần đây": gfRecentProse(env),
    "Chỉ dẫn nguyên tác": guideBits.join('; ') || '(Không có mốc nguyên tác cụ thể)',
    "Cốt lõi tự sự": coreText,
    "Khí vận": luckList.length ? luckList.join('; ') : 'Không có',
    "Khẩu vị": toneText,
  };
}

function gfParseJsonObject(raw) {
  let s = String(raw == null ? '' : raw).replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/giu, '').trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/iu.exec(s);
  if (fenced) s = fenced[1].trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const obj = JSON.parse(s.slice(a, b + 1));
    return gfIsPlainObj(obj) ? obj : null;
  } catch (_) { return null; }
}

function gfRollTable(table, rand = Math.random) {
  const total = table.reduce((s, [, w]) => s + Math.max(0, w), 0);
  if (!(total > 0)) return table[table.length - 1][0];
  let r = rand() * total;
  for (const [k, w] of table) {
    r -= Math.max(0, w);
    if (r < 0) return k;
  }
  return table[table.length - 1][0];
}

function gfFillTemplate(tpl, map) {
  return String(tpl || '').replace(/\{\{([^{}]+)\}\}/gu, (m, k) => (Object.prototype.hasOwnProperty.call(map, k) ? String(map[k] == null ? '' : map[k]) : m));
}


/* Bàn tay vàng · Quay Thưởng (cấu trúc, chốt chặn mỗi lượt, quay đơn / quay 10)
 * Xác suất: Trắng 38%, Vàng 28%, Tím 20%, Đỏ 9.5%, Kim 4%, Thải 0.5%
 * Bảo hiểm: 20 lượt bảo đảm Đỏ trở lên, 60 lượt bảo đảm Kim trở lên, chưa ra Thải đủ 120 lượt trở đi mỗi lượt tăng tỷ lệ Thải +0.5%
 */
const GACHA_BASE_ODDS = Object.freeze([
  ['Trắng', 38], ['Vàng', 28], ['Tím', 20], ['Đỏ', 9.5], ['Kim', 4], ['Thải', 0.5],
]);

function _wishHost() {
  try {
    if (typeof window !== 'undefined') {
      return (window.parent && window.parent !== window && window.parent.document) ? window.parent : window;
    }
  } catch (_) {}
  return typeof globalThis !== 'undefined' ? globalThis : null;
}

try {
  const _wh = _wishHost();
  if (_wh && typeof GF_POOL !== 'undefined' && Array.isArray(GF_POOL)) {
    _wh.__DL_GACHA_WISH_POOL__ = GF_POOL
      .filter((x) => x && (x['Phẩm cấp'] === 'Thải' || x['Phẩm cấp'] === 'Kim' || x['Phẩm cấp'] === 'Đỏ' || x['Phẩm cấp'] === 'Tím'))
      .map((x) => ({
        "Tên gọi": x['Tên gọi'],
        "Phẩm cấp": x['Phẩm cấp'],
        "Xuất xứ": x['Xuất xứ'] || 'DxD',
        "Điểm rơi": x['Điểm rơi'] || 'Hành trang',
        "Giải thích": x['Giải thích'] || '',
        "Giới hạn": x['Giới hạn'] || '',
      }));
  }
} catch (_) {}

function readGachaWish() {
  const w = _wishHost();
  const cfg = w && w.__DL_GACHA_WISH__;
  return (cfg && typeof cfg === 'object') ? cfg : null;
}

function consumeGachaWish(tier, itemName) {
  const w = _wishHost();
  const cfg = w && w.__DL_GACHA_WISH__;
  const slot = cfg && cfg[tier];
  if (!slot || typeof slot !== 'object' || !slot.enabled) return;
  if (slot.autoReset !== false) {
    slot.enabled = false;
    slot.rate = null;
    slot.target = null;
  }
  try {
    if (typeof w.__DL_GACHA_WISH_ON_HIT__ === 'function') w.__DL_GACHA_WISH_ON_HIT__({ tier, name: itemName });
  } catch (_) {}
}

function gachaOddsTable(noRainbowCount) {
  const bonus = noRainbowCount >= 120 ? (noRainbowCount - 119) * 0.5 : 0;
  const stockRb = Math.min(100, Number((0.5 + bonus).toFixed(4)));
  let cut = Number((stockRb - 0.5).toFixed(4));
  // Phần tăng của Thải trừ lần lượt từ Trắng → Vàng → Tím → Đỏ → Kim để tổng luôn bằng 100
  const base = [['Trắng', 38], ['Vàng', 28], ['Tím', 20], ['Đỏ', 9.5], ['Kim', 4]];
  for (let i = 0; i < base.length && cut > 0; i += 1) {
    const take = Math.min(base[i][1], cut);
    base[i][1] = Number((base[i][1] - take).toFixed(4));
    cut = Number((cut - take).toFixed(4));
  }
  const wish = readGachaWish();
  const wishTiers = ['Thải', 'Kim', 'Đỏ', 'Tím'];
  const wishRates = {};
  let hasOverride = false;
  for (const t of wishTiers) {
    const sl = wish && wish[t];
    if (sl && sl.enabled && typeof sl.rate === 'number' && Number.isFinite(sl.rate)) {
      wishRates[t] = sl.rate;
      hasOverride = true;
    }
  }
  if (!hasOverride) return [['Thải', stockRb], ...base.reverse()];

  const clampPct = (v, hi) => Math.min(hi, Math.max(0, Number(Number(v).toFixed(4))));
  const stockMap = {
    'Thải': stockRb,
    'Kim': base[4][1],
    'Đỏ': base[3][1],
    'Tím': base[2][1],
    'Vàng': base[1][1],
    'Trắng': base[0][1],
  };
  const finalMap = {};
  let remaining = 100;
  for (const t of wishTiers) {
    if (t in wishRates) {
      const val = clampPct(wishRates[t], remaining);
      finalMap[t] = val;
      remaining = Math.max(0, Number((remaining - val).toFixed(4)));
    }
  }
  const lowToHigh = ['Trắng', 'Vàng', 'Tím', 'Đỏ', 'Kim', 'Thải'].filter((t) => !(t in finalMap));
  for (const t of lowToHigh) finalMap[t] = stockMap[t];
  const freeSum = Number(lowToHigh.reduce((a, t) => a + finalMap[t], 0).toFixed(4));
  let diff = Number((freeSum - remaining).toFixed(4));
  if (diff > 0) {
    for (let i = 0; i < lowToHigh.length && diff > 0; i += 1) {
      const t = lowToHigh[i];
      const take = Math.min(finalMap[t], diff);
      finalMap[t] = Number((finalMap[t] - take).toFixed(4));
      diff = Number((diff - take).toFixed(4));
    }
  } else if (diff < 0 && lowToHigh.length > 0) {
    finalMap[lowToHigh[0]] = Number((finalMap[lowToHigh[0]] - diff).toFixed(4));
  }
  return ['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng'].map((t) => [t, finalMap[t]]);
}

const GACHA_EGG_NAME = 'Ánh Nhìn Của Tác Giả';
const GACHA_EGG_GREET = 'Lại đang cày thẻ à? Có ăn uống nghỉ ngơi đàng hoàng chưa đó? Đừng có thức khuya cày DxD suốt nhé — tác giả lén lướt qua màn hình nhìn ngươi một cái, tiện tay nhét cho một món quà nhỏ phạm quy nè, bốn món bên dưới chỉ được chọn một thôi nha!';

const GACHA_SHOP_RATES = Object.freeze({ 'Trắng': 1, 'Vàng': 3, 'Tím': 10, 'Đỏ': 30, 'Kim': 100, 'Thải': 300 });
const GACHA_SHOP_TIER_ALIAS = Object.freeze({ '白': 'Trắng', '黄': 'Vàng', '紫': 'Tím', '红': 'Đỏ', '金': 'Kim', '彩': 'Thải' });
const GACHA_SHOP_MULT = 5;
const GACHA_EXT_BOOK = 'Kho Quà Mở Rộng Vạn Giới DxD';
const GACHA_EXT_MARKER = 'douluo-crossover-pool/v1';

function gachaSouvenirs() {
  return typeof GF_SHOP_SOUVENIRS !== 'undefined' && Array.isArray(GF_SHOP_SOUVENIRS) ? GF_SHOP_SOUVENIRS : [];
}
function gachaIsSouvenir(name, item) {
  if (item && (item['Kỷ niệm'] === true || Number(item['Điểm ưu đãi']) === 1 || item['Loại'] === 'Trứng phục sinh' || item['种类'] === '彩蛋' || Number(item['特价点数']) === 1)) return true;
  const n = String(name || (item && (item['Tên gọi'] || item['名称'])) || '').trim();
  return gachaSouvenirs().some((x) => x && (x['Tên gọi'] === n || x['名称'] === n));
}
function gachaItemGrade(name, item, poolList) {
  for (const raw of [item && item['Phẩm cấp'], item && item['Phẩm bậc'], item && item['品阶'], item && item['品级']]) {
    const t0 = String(raw || '').trim().replace(/^(?:bậc|cấp)\s+/iu, '').replace(/阶$/u, '');
    const t = GACHA_SHOP_TIER_ALIAS[t0] || t0;
    if (Object.prototype.hasOwnProperty.call(GACHA_SHOP_RATES, t)) return t;
  }
  const n = String(name || '').trim();
  if (!n) return '';
  if (gachaSouvenirs().some((x) => x && (x['Tên gọi'] === n || x['名称'] === n))) return 'Thải';
  const src = Array.isArray(poolList) ? poolList : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  const pIdx = gfPoolIndex(src);
  const hit = pIdx ? pIdx.byName.get(n) : src.find((x) => x && (x['Tên gọi'] === n || x['名称'] === n));
  if (!hit) return '';
  const hg = hit['Phẩm cấp'] || hit['品阶'] || '';
  return GACHA_SHOP_TIER_ALIAS[hg] || hg;
}
function gachaSellPointsOf(name, item, poolList) {
  if (gachaIsSouvenir(name, item)) return 1;
  const g = gachaItemGrade(name, item, poolList);
  return GACHA_SHOP_RATES[g] || 0;
}
function gachaBuyPriceOf(product) {
  if (!product) return 0;
  if (gachaIsSouvenir(product['Tên gọi'] || product['名称'], product)) return 1;
  const g0 = product['Phẩm cấp'] || product['品阶'] || 'Trắng';
  const g = GACHA_SHOP_TIER_ALIAS[g0] || g0;
  return (GACHA_SHOP_RATES[g] || 1) * GACHA_SHOP_MULT;
}

let _extPoolCache = null;
function gachaInvalidateExtPool() { _extPoolCache = null; }
function gachaParseExtEntries(book) {
  const entries = (Array.isArray(book) ? book : Object.values((book && book.entries) || {}))
    .filter(Boolean)
    .map((e) => ({ name: String(e.name || e.comment || '').trim(), content: String(e.content || '') }));
  const tagged = entries.some((e) => e.name.startsWith(`【${GACHA_EXT_BOOK}】`) || e.content.includes(GACHA_EXT_MARKER));
  if (!tagged) return null;
  const out = [];
  for (const g of GF_TIER_UP) {
    const titles = [`Phần thưởng bậc ${g}`, `${g}阶奖品`];
    const hits = entries.filter((e) => titles.some((t) => e.name === `【${GACHA_EXT_BOOK}】${t}` || e.name === t));
    for (const h of hits) {
      let arr = null;
      try { arr = JSON.parse(h.content); } catch (_) { arr = null; }
      if (!Array.isArray(arr)) continue;
      for (const it of arr) {
        const tier0 = it && (it['Phẩm cấp'] || it['品阶']);
        const tier = GACHA_SHOP_TIER_ALIAS[tier0] || tier0;
        const nm = it && (it['Tên gọi'] || it['名称']);
        if (!it || tier !== g || typeof nm !== 'string' || !nm.trim()) continue;
        const lim = typeof (it['Giới hạn'] || it['限制']) === 'string' ? String(it['Giới hạn'] || it['限制']).trim() : '';
        const end = !lim || /[.!?。！？]$/u.test(lim) ? '' : '.';
        const desc = typeof (it['Giải thích'] || it['说明']) === 'string' ? String(it['Giải thích'] || it['说明']).trim() : '';
        out.push({
          ...it,
          "Tên gọi": nm.trim(),
          "Phẩm cấp": tier,
          "Giải thích gốc": desc,
          "Giới hạn": lim ? lim + end : '',
          "Giải thích": lim && !desc.includes(lim) ? `${desc}${desc && !/[.!?。！？]$/u.test(desc) ? '. ' : ' '}Giới hạn: ${lim}${end}` : desc,
        });
      }
    }
  }
  return out.length ? out : null;
}
async function gachaLoadMergedPool(ctxFn) {
  const base = typeof GF_POOL !== 'undefined' && Array.isArray(GF_POOL) ? GF_POOL : [];
  if (typeof getWorldbook !== 'function' || typeof getWorldbookNames !== 'function') return base;
  let names = [];
  try { names = getWorldbookNames() || []; } catch (_) { return base; }
  let charBooks = null, chatBook = null, globalBooks = null;
  try { if (typeof getCharWorldbookNames === 'function') charBooks = getCharWorldbookNames('current'); } catch (_) { /* ignore */ }
  try { if (typeof getChatWorldbookName === 'function') chatBook = getChatWorldbookName('current'); } catch (_) { /* ignore */ }
  try { if (typeof getGlobalWorldbookNames === 'function') globalBooks = getGlobalWorldbookNames(); } catch (_) { /* ignore */ }
  const bound = [chatBook, charBooks && charBooks.primary, ...((charBooks && charBooks.additional) || []), ...(globalBooks || [])].filter(Boolean);
  const matching = names.filter((n) => {
    const clean = String(n || '').normalize('NFKC').trim().replace(/\.json$/iu, '');
    return clean.startsWith(GACHA_EXT_BOOK) || clean.startsWith('斗罗万界扩展奖池');
  });
  const candidates = [...new Set([...matching, ...bound.filter((n) => names.includes(n))])];
  const c = typeof ctxFn === 'function' ? ctxFn() : null;
  const key = JSON.stringify([c && c.characterId, candidates]);
  if (_extPoolCache && _extPoolCache.key === key) return _extPoolCache.promise;
  const promise = (async () => {
    const known = new Set(base.map((x) => x['Tên gọi']).concat(gachaSouvenirs().map((x) => x['Tên gọi'])));
    const extra = [];
    for (const nm of candidates) {
      try {
        const parsed = gachaParseExtEntries(await getWorldbook(nm));
        if (!parsed) continue;
        for (const it of parsed) {
          if (it['种类'] === '彩蛋' || known.has(it['Tên gọi'])) continue;
          known.add(it['Tên gọi']);
          extra.push(it);
        }
      } catch (_) { /* ignore unreadable worldbook */ }
    }
    return extra.length ? base.concat(extra) : base;
  })();
  _extPoolCache = { key, promise };
  return promise;
}
function gachaShopCatalog(drawPool) {
  const src = Array.isArray(drawPool) ? drawPool : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  return src.filter((x) => x && x['Điểm rơi'] !== 'Bảng').concat(gachaSouvenirs());
}


function gachaRainbowCandidates(luckLib, stat) {
  if (!luckLib || !Array.isArray(luckLib['Từ khóa'])) return [];
  const ownedObj = (stat && stat['Nhân vật chính'] && stat['Nhân vật chính']['Khí vận'] && stat['Nhân vật chính']['Khí vận']['Từ khóa']) || {};
  const pendingLuck = ((stat && stat['Bàn tay vàng'] && stat['Bàn tay vàng']['Chờ nhập sổ']) || [])
    .filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Khí vận' && r['Từ khóa']);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r['Tên gọi'])))];
  const heroType = gfHeroType(stat);
  return luckLib['Từ khóa'].filter((e) => e && e['Phẩm cấp'] === 'Thải' && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e['Tên gọi']) && !luckClash(luckLib, ownedNames, e));
}

function gachaDraw(stat, n, rand = Math.random, opts = {}) {
  const count = Math.round(Number(n));
  if (count !== 1 && count !== 10 && count !== 50) return { ok: false, why: 'Chỉ hỗ trợ quay đơn (1), quay 10 lần (10) hoặc quay 50 lần (50)' };
  const G = stat && stat['Bàn tay vàng'];
  const C = G && G['Quay thưởng'];
  if (!C || typeof C !== 'object') return { ok: false, why: 'Không tìm thấy dữ liệu Quay Thưởng' };
  if (C['Vé'] < count) return { ok: false, why: `Không đủ vé quay (còn ${C['Vé']} vé)` };
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
  const today = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const up = (t) => GF_TIER_UP.indexOf(t);

  C['Vé'] -= count;
  const out = [];
  const pool = Array.isArray(opts && opts.pool) ? opts.pool : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  const luckLib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;

  const seenList = Array.isArray(C['Đã ra']) ? C['Đã ra'].slice() : [];
  const seen = new Set(seenList);
  for (const r of (Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [])) if (r && r['Tên gọi']) seen.add(r['Tên gọi']);
  for (const r of (Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'] : [])) if (r && r['Tên gọi']) seen.add(String(r['Tên gọi']).replace(/×\d+$/u, ''));
  const batch = count > 1 ? { names: new Set(), sources: new Map(), cats: new Map() } : null;
  const poolIdx = gfPoolIndex(pool);
  const ownedArts = gfOwnedArtNames(stat);

  let triggeredEgg = false;
  for (let i = 0; i < count; i += 1) {
    // Độc lập 0.15% mỗi lượt (khoảng [0.512, 0.5135)) kích hoạt trứng phục sinh duy nhất mỗi ván
    if (!C['Đã ra trứng phục sinh'] && !C['Chờ chọn trứng phục sinh']) {
      const eggRoll = rand();
      if (eggRoll >= 0.512 && eggRoll < 0.5135) {
        C['Đã ra trứng phục sinh'] = true;
        C['Chờ chọn trứng phục sinh'] = true;
        C['Tích lũy'] += 1;
        triggeredEgg = true;
        const eggCard = {
          "Tên gọi": GACHA_EGG_NAME,
          "Phẩm cấp": 'Thải',
          "Nguồn gốc": 'Quay thưởng',
          "Xuất xứ": 'Tác giả',
          "Giải thích": 'Lại đang cày thẻ à? Có ăn uống nghỉ ngơi đàng hoàng chưa đó? Mau lên bảng trứng phục sinh phía trên chọn 1 trong 4 món nhé!',
          "Điểm rơi": 'Khác',
          "Ngày tháng": today,
          "Trạng thái": 'Chờ chọn',
          "Trứng phục sinh": true,
        };
        C['Gần đây'] = [{ "Tên gọi": GACHA_EGG_NAME, "Phẩm cấp": 'Thải', "Ngày tháng": today }, ...(Array.isArray(C['Gần đây']) ? C['Gần đây'] : [])].slice(0, 50);
        out.push(eggCard);
        continue;
      }
    }

    let tier = gfRollTable(gachaOddsTable(C['Chưa ra Thải']), rand);
    if (C['Còn đến bảo hiểm Kim'] <= 1 && up(tier) < up('Kim')) tier = 'Kim';
    else if (C['Còn đến bảo hiểm Đỏ'] <= 1 && up(tier) < up('Đỏ')) tier = 'Đỏ';

    C['Còn đến bảo hiểm Đỏ'] = up(tier) >= up('Đỏ') ? 20 : Math.max(1, C['Còn đến bảo hiểm Đỏ'] - 1);
    C['Còn đến bảo hiểm Kim'] = up(tier) >= up('Kim') ? 60 : Math.max(1, C['Còn đến bảo hiểm Kim'] - 1);
    C['Chưa ra Thải'] = tier === 'Thải' ? 0 : C['Chưa ra Thải'] + 1;
    C['Tích lũy'] += 1;

    const wishCfg = readGachaWish();
    const wSlot = wishCfg && (tier === 'Thải' || tier === 'Kim' || tier === 'Đỏ' || tier === 'Tím') && wishCfg[tier] && wishCfg[tier].enabled ? wishCfg[tier] : null;
    let reward = null;
    if (wSlot && wSlot.target) {
      const hitWish = poolIdx ? poolIdx.byName.get(wSlot.target) : pool.find((x) => x && x['Phẩm cấp'] === tier && x['Tên gọi'] === wSlot.target);
      const picked = (hitWish && hitWish['Phẩm cấp'] === tier) ? hitWish : null;
      if (picked) {
        if (batch) {
          const bSrc = picked['Xuất xứ'] || 'DxD';
          const bCat = gfPrizeCategory(picked);
          if (batch.names) batch.names.add(picked['Tên gọi']);
          if (batch.sources) batch.sources.set(bSrc, (batch.sources.get(bSrc) || 0) + 1);
          if (batch.cats) batch.cats.set(bCat, (batch.cats.get(bCat) || 0) + 1);
        }
        reward = {
          "Tên gọi": picked['Tên gọi'],
          "Phẩm cấp": picked['Phẩm cấp'],
          "Nguồn gốc": 'Quay thưởng',
          "Xuất xứ": picked['Xuất xứ'] || 'DxD',
          "Giải thích": picked['Giải thích'] || '',
          "Điểm rơi": gfFixDropTarget(picked['Điểm rơi'] || 'Hành trang', part),
          "Ngày tháng": today,
          "Trạng thái": 'Chờ nhập sổ',
        };
      }
    }
    if (!reward) {
      reward = gfRollPoolReward({ pool, luckLib, stat, gfType: 'Quay Thưởng', tier, source: 'Quay thưởng', rand, luckChance: wSlot ? 0 : 0.1, seen, batch, ownedArts });
    }
    if (wSlot) consumeGachaWish(tier, reward && reward['Tên gọi']);
    gfPushPending(G, reward, part);
    if (reward && reward['Tên gọi'] && !seen.has(reward['Tên gọi'])) {
      seen.add(reward['Tên gọi']);
      seenList.push(reward['Tên gọi']);
    }
    C['Gần đây'] = [{ "Tên gọi": reward['Tên gọi'], "Phẩm cấp": tier, "Ngày tháng": today }, ...(Array.isArray(C['Gần đây']) ? C['Gần đây'] : [])].slice(0, 50);
    out.push(reward);
  }
  C['Đã ra'] = seenList.slice(-4000);
  const autoSettled = (opts && opts.deferBulk) ? [] : gfAutoSettleBulk(stat);
  return { ok: true, out, egg: triggeredEgg, autoSettledCount: autoSettled.length };
}

function gachaPickEgg(stat, payload = {}) {
  const G = stat && stat['Bàn tay vàng'];
  const C = G && G['Quay thưởng'];
  if (!C || typeof C !== 'object') return { ok: false, why: 'Không tìm thấy dữ liệu Quay Thưởng' };
  if (!C['Chờ chọn trứng phục sinh']) return { ok: false, why: 'Hiện không có trứng phục sinh «Ánh Nhìn Của Tác Giả» đang chờ nhận' };
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
  const today = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const choice = String(payload['Lựa chọn'] || payload['选项'] || '').trim();
  const targetArg = String(payload['Mục tiêu'] || payload['目标'] || '').trim();
  const luckLib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;

  let reward = null;
  if (choice === 'Siêu Thần Thần Khí') {
    const hero = stat['Nhân vật chính'];
    const souls = hero && gfIsPlainObj(hero['Thần Khí']) ? hero['Thần Khí'] : null;
    const soulNames = souls ? Object.keys(souls) : [];
    const target = (targetArg && souls && souls[targetArg]) ? targetArg : (soulNames[0] || '');
    if (target && souls && gfIsPlainObj(souls[target])) {
      const w = souls[target];
      w['Phẩm chất'] = 'Siêu Thần cấp';
      const prevObt = gfIsPlainObj(w['Nhận được']) ? w['Nhận được'] : {};
      w['Nhận được'] = {
        ...prevObt,
        "Phương thức": 'Hậu thiên tiến hóa·Trứng phục sinh tác giả ban phước',
        "Ngày tháng": today || prevObt['Ngày tháng'] || null,
      };
      if (!w['Tiến hóa']) w['Tiến hóa'] = { "Từ": target };
      reward = {
        "Tên gọi": 'Thánh Ân · Siêu Thần Thần Khí',
        "Phẩm cấp": 'Thải',
        "Nguồn gốc": 'Quay thưởng',
        "Xuất xứ": 'Tác giả',
        "Giải thích": `Trứng phục sinh «${GACHA_EGG_NAME}»: Thần Khí «${target}» đã trực tiếp thăng hoa lên phẩm chất Siêu Thần cấp (giữ nguyên Ấn thức tỉnh vốn có và thăng hoa bản nguyên, miễn trừ giới hạn ngoài cuộc).`,
        "Điểm rơi": 'Thần Khí',
        "Ngày tháng": today,
      };
    } else {
      reward = {
        "Tên gọi": 'Thánh Ân · Bản Nguyên Siêu Thần',
        "Phẩm cấp": 'Thải',
        "Nguồn gốc": 'Quay thưởng',
        "Xuất xứ": 'Tác giả',
        "Giải thích": `Trứng phục sinh «${GACHA_EGG_NAME}»: Giúp Thần Khí chủ đạo hoặc huyết mạch cốt lõi Sinh vật thần thoại trực tiếp lột xác lên phẩm chất Siêu Thần cấp (miễn trừ hợp pháp ngoài cuộc).`,
        "Điểm rơi": 'Thần Khí',
        "Ngày tháng": today,
      };
    }
  } else if (choice === 'Ấn thức tỉnh Cổ Long Vương 100 vạn năm') {
    reward = {
      "Tên gọi": 'Bí Tàng · Ấn Thức Tỉnh Cổ Long Vương 100 Vạn Năm',
      "Phẩm cấp": 'Thải',
      "Nguồn gốc": 'Quay thưởng',
      "Xuất xứ": 'Tác giả',
      "Giải thích": `Trứng phục sinh «${GACHA_EGG_NAME}»: Bỏ qua giới hạn chịu đựng nhận thẳng Ấn thức tỉnh Cổ Long Vương cam kim 100 vạn năm (kèm bốn Thức kỹ; nếu chưa thiếu hoàn thì nâng hoàn cao nhất hiện tại lên Cổ Long Vương trăm vạn năm hoặc cất thành tinh thể chờ dung hợp).`,
      "Điểm rơi": 'Ấn thức tỉnh',
      "Ngày tháng": today,
    };
  } else if (choice === 'Quân Cờ Ác Quỷ Cổ Long Vương 100 vạn năm') {
    reward = {
      "Tên gọi": 'Bí Tàng · Quân Cờ Ác Quỷ Cổ Long Vương 100 Vạn Năm',
      "Phẩm cấp": 'Thải',
      "Nguồn gốc": 'Quay thưởng',
      "Xuất xứ": 'Tác giả',
      "Giải thích": `Trứng phục sinh «${GACHA_EGG_NAME}»: Dung hợp vô tổn một khối Quân Cờ Đột Biến Ngoại Phụ Cổ Long Vương 100 vạn năm (nếu đã có Ngoại Phụ thì hóa thành Quân Cờ Ác Quỷ Cổ Long Vương trăm vạn năm tại vị trí còn trống, kèm hai kỹ năng Cổ Long Vương).`,
      "Điểm rơi": 'Quân Cờ Ác Quỷ',
      "Ngày tháng": today,
    };
  } else if (choice === 'Tự chọn Khí vận bậc Thải') {
    const ownedObj = (stat['Nhân vật chính'] && stat['Nhân vật chính']['Khí vận'] && stat['Nhân vật chính']['Khí vận']['Từ khóa']) || {};
    const pendingLuck = (G['Chờ nhập sổ'] || []).filter((r) => r && r['Trạng thái'] === 'Chờ nhập sổ' && r['Điểm rơi'] === 'Khí vận' && r['Từ khóa']);
    const totalOwned = new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r['Tên gọi']))).size;
    const rbOwned = Object.values(ownedObj).filter((x) => x && x['Phẩm cấp'] === 'Thải').length + pendingLuck.filter((r) => r['Phẩm cấp'] === 'Thải').length;
    if (totalOwned >= 9) return { ok: false, why: 'Từ khóa Khí vận đã đạt tối đa 9 mục, hãy đổi sang Thần Khí, Ấn thức tỉnh hoặc Quân Cờ Ác Quỷ 100 vạn năm' };
    if (rbOwned >= 2) return { ok: false, why: 'Từ khóa bậc Thải đã đạt tối đa 2 mục, hãy đổi sang Thần Khí, Ấn thức tỉnh hoặc Quân Cờ Ác Quỷ 100 vạn năm' };
    const cands = gachaRainbowCandidates(luckLib, stat);
    if (!cands.length) return { ok: false, why: 'Hiện không còn từ khóa bậc Thải khả dụng, hãy chọn 3 đại lễ còn lại' };
    const picked = (targetArg && cands.find((x) => x['Tên gọi'] === targetArg)) || cands[0];
    reward = {
      "Tên gọi": picked['Tên gọi'],
      "Phẩm cấp": 'Thải',
      "Nguồn gốc": 'Quay thưởng',
      "Xuất xứ": 'Tác giả',
      "Giải thích": `Trứng phục sinh «${GACHA_EGG_NAME}» ban tặng Khí vận bậc Thải: ${picked['Giới thiệu']}`,
      "Điểm rơi": 'Khí vận',
      "Ngày tháng": today,
      "Từ khóa": {
        "Phẩm cấp": 'Thải',
        "Hạng mục": picked['Hạng mục'],
        "Hiệu quả": picked['Hiệu quả'],
        "Cái giá": picked['Cái giá'] || null,
        "Trạng thái": 'Đang hiệu lực',
        "Tấn giai": null,
        "Hóa giải": null,
        "Tử kiếp": null,
      },
    };
  } else {
    return { ok: false, why: 'Vui lòng chọn 1 trong 4 phần quà trứng phục sinh' };
  }

  C['Chờ chọn trứng phục sinh'] = false;
  const pushed = gfPushPending(G, reward, part);
  C['Gần đây'] = [{ "Tên gọi": pushed['Tên gọi'], "Phẩm cấp": 'Thải', "Ngày tháng": today }, ...(Array.isArray(C['Gần đây']) ? C['Gần đây'] : [])].slice(0, 50);
  return { ok: true, "Phần thưởng": pushed, "Lựa chọn": choice };
}


function gachaShopChoices(G) {
  const list = Array.isArray(G && G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [];
  return list.flatMap((item, index) => {
    if (!item || item['Trạng thái'] !== 'Chờ nhập sổ') return [];
    const unitPts = gachaSellPointsOf(item['Tên gọi'], item);
    if (!(unitPts > 0)) return [];
    const qty = Math.max(1, Math.round(Number(item['Số lượng']) || 1));
    return [{
      index,
      name: item['Tên gọi'],
      grade: gachaItemGrade(item['Tên gọi'], item) || item['Phẩm cấp'] || 'Trắng',
      drop: item['Điểm rơi'] || 'Khác',
      qty,
      unitPts,
      souvenir: gachaIsSouvenir(item['Tên gọi'], item),
    }];
  });
}

let _convertedThisFloor = new Set();

function gachaShopConvert(stat, payload = {}) {
  const G = stat && stat['Bàn tay vàng'];
  const C = G && G['Quay thưởng'];
  if (!C || typeof C !== 'object') return { ok: false, why: 'Không tìm thấy dữ liệu Quay Thưởng' };
  const list = Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [];
  const req = Array.isArray(payload.amounts) ? payload.amounts : [];
  if (!req.length) return { ok: false, why: 'Vui lòng chọn phần thưởng chờ nhập sổ muốn quy đổi' };
  const takeMap = new Map();
  let totalPts = 0, totalCnt = 0;
  const convertedNames = [];
  for (const entry of req) {
    const idx = Array.isArray(entry) ? Number(entry[0]) : Number(entry && entry.idx);
    const qty = Array.isArray(entry) ? Number(entry[1]) : Number(entry && entry.qty);
    const wantName = !Array.isArray(entry) && entry && (entry['Tên gọi'] || entry['名称']) ? String(entry['Tên gọi'] || entry['名称']).trim() : '';
    if (!Number.isInteger(idx) || idx < 0 || idx >= list.length || takeMap.has(idx)) {
      return { ok: false, why: 'Danh sách chờ nhập sổ đã thay đổi, vui lòng chọn lại' };
    }
    const row = list[idx];
    if (!row || row['Trạng thái'] !== 'Chờ nhập sổ' || (wantName && row['Tên gọi'] !== wantName)) {
      return { ok: false, why: 'Danh sách chờ nhập sổ đã thay đổi, vui lòng chọn lại' };
    }
    const have = Math.max(1, Math.round(Number(row['Số lượng']) || 1));
    const take = Math.round(qty);
    if (!Number.isInteger(take) || take < 1 || take > have) {
      return { ok: false, why: `Số lượng «${row['Tên gọi']}» đã thay đổi, vui lòng chọn lại` };
    }
    const unitPts = gachaSellPointsOf(row['Tên gọi'], row);
    if (!(unitPts > 0)) return { ok: false, why: `«${row['Tên gọi']}» không thể quy đổi thành Điểm Vạn Giới` };
    takeMap.set(idx, take);
    totalCnt += take;
    totalPts += unitPts * take;
    convertedNames.push(row['Tên gọi']);
  }
  const curPts = Math.max(0, Math.round(Number(C['Điểm Vạn Giới']) || 0));
  if (!Number.isSafeInteger(curPts + totalPts)) return { ok: false, why: 'Điểm Vạn Giới vượt quá giới hạn an toàn' };
  G['Chờ nhập sổ'] = list.flatMap((row, idx) => {
    if (!takeMap.has(idx)) return [row];
    const have = Math.max(1, Math.round(Number(row['Số lượng']) || 1));
    const rem = have - takeMap.get(idx);
    if (rem <= 0) return [];
    const nextRow = { ...row };
    if (rem > 1) nextRow['Số lượng'] = rem; else delete nextRow['Số lượng'];
    return [nextRow];
  });
  C['Điểm Vạn Giới'] = curPts + totalPts;
  for (const nm of convertedNames) _convertedThisFloor.add(nm);
  return {
    ok: true,
    count: totalCnt,
    points: totalPts,
    "Điểm Vạn Giới": C['Điểm Vạn Giới'],
    converted: convertedNames,
    message: `Đã quy đổi ${totalCnt} phần thưởng, nhận ngay +${totalPts} Điểm Vạn Giới (hiện có ${C['Điểm Vạn Giới']} điểm)`,
  };
}

function gachaShopBuy(stat, payload = {}, catalog = null) {
  const G = stat && stat['Bàn tay vàng'];
  const C = G && G['Quay thưởng'];
  if (!C || typeof C !== 'object') return { ok: false, why: 'Không tìm thấy dữ liệu Quay Thưởng' };
  const wantName = String((payload && (payload.name || payload['Tên gọi'] || payload['名称'])) || '').trim();
  if (!wantName) return { ok: false, why: 'Chưa chỉ định vật phẩm muốn đổi' };
  const items = Array.isArray(catalog) ? catalog : gachaShopCatalog();
  const product = items.find((x) => x && (x['Tên gọi'] === wantName || x['名称'] === wantName));
  if (!product) return { ok: false, why: `Không tìm thấy «${wantName}» trong Cửa Hàng Vạn Giới` };
  const price = gachaBuyPriceOf(product);
  const curPts = Math.max(0, Math.round(Number(C['Điểm Vạn Giới']) || 0));
  if (curPts < price) return { ok: false, why: `Không đủ Điểm Vạn Giới (cần ${price} điểm, hiện có ${curPts} điểm)` };
  if ((G['Chờ nhập sổ'] || []).length >= 999) return { ok: false, why: 'Danh sách chờ nhập sổ đã đầy, vui lòng tất toán hoặc quy đổi bớt' };
  const part = (stat['Thời không'] && stat['Thời không']['Phần hiện tại']) || null;
  const today = (stat['Thời không'] && stat['Thời không']['Ngày giới ngoại']) || '';
  const rawDrop = product['Điểm rơi'] === 'Bảng' ? 'Khác' : (product['Điểm rơi'] || 'Hành trang');
  const drop = gfFixDropTarget(rawDrop, part);
  const reward = {
    "Tên gọi": product['Tên gọi'],
    "Phẩm cấp": product['Phẩm cấp'] || 'Trắng',
    "Xuất xứ": product['Xuất xứ'] || 'DxD',
    "Nguồn gốc": 'Cửa hàng',
    "Giải thích": product['Giải thích'] || '',
    "Điểm rơi": drop,
    "Ngày tháng": today,
  };
  if (product['Hạng mục'] || product['Loại']) reward['Hạng mục'] = product['Hạng mục'] || product['Loại'];
  if (product['Giới hạn']) reward['Giới hạn'] = product['Giới hạn'];
  if (gachaIsSouvenir(product['Tên gọi'], product)) reward['Điểm ưu đãi'] = 1;
  const pushed = gfPushPending(G, reward, part);
  C['Điểm Vạn Giới'] = curPts - price;
  return {
    ok: true,
    "Vật phẩm": pushed,
    cost: price,
    "Điểm Vạn Giới": C['Điểm Vạn Giới'],
    message: `Đã đổi «${product['Tên gọi']}» (-${price} điểm, đã đưa vào Chờ nhập sổ, còn ${C['Điểm Vạn Giới']} điểm)`,
  };
}

function gachaStampBagGrades(after, before) {
  if (!after || !gfIsPlainObj(after['Hành trang']) || !before || !before['Bàn tay vàng'] || !Array.isArray(before['Bàn tay vàng']['Chờ nhập sổ'])) return;
  for (const rw of before['Bàn tay vàng']['Chờ nhập sổ']) {
    if (!rw || rw['Điểm rơi'] !== 'Hành trang') continue;
    const g = gachaItemGrade(rw['Tên gọi'], rw);
    if (!g) continue;
    const item = after['Hành trang'][rw['Tên gọi']];
    if (!gfIsPlainObj(item)) continue;
    const prevQty = before['Hành trang'] && gfIsPlainObj(before['Hành trang'][rw['Tên gọi']]) ? Math.max(1, Number(before['Hành trang'][rw['Tên gọi']]['Số lượng']) || 1) : 0;
    const curQty = Math.max(1, Number(item['Số lượng']) || 1);
    if (curQty > prevQty && !gachaItemGrade('', item, [])) {
      item['Phẩm bậc'] = `Bậc ${g}`;
    }
  }
}

const GF_DEF = (() => {
  const TIER_ALIAS = { '白': 'Trắng', '黄': 'Vàng', '紫': 'Tím', '红': 'Đỏ', '金': 'Kim', '彩': 'Thải' };

  function schema(z, K, tones) {
    const recShape = {
      "Tên gọi": K.str('', 80),
      "Phẩm cấp": K.pick(GF_REWARD_TIERS, 'Trắng', TIER_ALIAS),
      "Ngày tháng": K.str('', 60),
    };
    const gachaShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      "Vé": K.int(1, 0, 999),
      "Điểm Vạn Giới": K.int(0, 0, Number.MAX_SAFE_INTEGER),
      "Lần miễn phí trước": K.strNull(null, 60),
      "Tích lũy": K.int(0, 0, 999999),
      "Còn đến bảo hiểm Đỏ": K.int(20, 0, 20),
      "Còn đến bảo hiểm Kim": K.int(60, 0, 60),
      "Chưa ra Thải": K.int(0, 0, 999999),
      "Đã ra trứng phục sinh": K.bool(false),
      "Chờ chọn trứng phục sinh": K.bool(false),
      "Đã ra": K.strList(4000, 80),
      "Gần đây": K.headList(recShape, 50),
    }));
    return gfBlockSchema(z, 'Quay Thưởng', { "Quay thưởng": gachaShape }, null, tones);
  }

  function onUpdated(after, before) {
    const G = after && after['Bàn tay vàng'];
    if (!G || normGfId(G['Loại hình']) !== 'Quay Thưởng' || !G['Quay thưởng']) return;
    gachaStampBagGrades(after, before);
    const prevC = before && gfIsPlainObj(before['Bàn tay vàng']) && normGfId(before['Bàn tay vàng']['Loại hình']) === 'Quay Thưởng' && gfIsPlainObj(before['Bàn tay vàng']['Quay thưởng'])
      ? before['Bàn tay vàng']['Quay thưởng'] : null;
    // Chống AI sửa bậy trường do kịch bản quản lý (Vé cho phép AI cộng trừ theo thưởng/phạt nhiệm vụ)
    if (prevC) {
      G['Quay thưởng']['Điểm Vạn Giới'] = Math.max(0, Math.round(Number(prevC['Điểm Vạn Giới']) || 0));
      G['Quay thưởng']['Lần miễn phí trước'] = prevC['Lần miễn phí trước'];
      G['Quay thưởng']['Tích lũy'] = prevC['Tích lũy'];
      G['Quay thưởng']['Còn đến bảo hiểm Đỏ'] = prevC['Còn đến bảo hiểm Đỏ'];
      G['Quay thưởng']['Còn đến bảo hiểm Kim'] = prevC['Còn đến bảo hiểm Kim'];
      G['Quay thưởng']['Chưa ra Thải'] = prevC['Chưa ra Thải'];
      G['Quay thưởng']['Đã ra trứng phục sinh'] = !!prevC['Đã ra trứng phục sinh'];
      G['Quay thưởng']['Chờ chọn trứng phục sinh'] = !!prevC['Chờ chọn trứng phục sinh'];
      G['Quay thưởng']['Đã ra'] = JSON.parse(JSON.stringify(prevC['Đã ra'] || []));
      G['Quay thưởng']['Gần đây'] = JSON.parse(JSON.stringify(prevC['Gần đây'] || []));
    }
    const today = (after['Thời không'] && after['Thời không']['Ngày giới ngoại']) || '';
    const todayKey = dateKey(today);
    if (todayKey == null) return;
    const lastKey = dateKey(G['Quay thưởng']['Lần miễn phí trước']);
    if (lastKey == null) {
      G['Quay thưởng']['Lần miễn phí trước'] = today;
    } else {
      const days = dayNo(todayKey) - dayNo(lastKey);
      if (days > 0) {
        G['Quay thưởng']['Vé'] = Math.min(999, G['Quay thưởng']['Vé'] + days);
        G['Quay thưởng']['Lần miễn phí trước'] = today;
      }
    }
  }

  async function act(action, payload, stat, env) {
    if (action === 'Quay thưởng' || action === '抽奖') {
      const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
      return gachaDraw(stat, payload && payload.n, payload && typeof payload.rand === 'function' ? payload.rand : Math.random, { pool, deferBulk: true });
    }
    if (action === 'Chọn trứng phục sinh' || action === '选彩蛋') {
      return gachaPickEgg(stat, payload || {});
    }
    if (action === 'Quy đổi thưởng' || action === '奖品转化') {
      return gachaShopConvert(stat, payload || {});
    }
    if (action === 'Mua cửa hàng' || action === '商店购买') {
      const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
      return gachaShopBuy(stat, payload || {}, gachaShopCatalog(pool));
    }
    return { ok: false, why: `Quay Thưởng không hỗ trợ thao tác: ${action}` };
  }
  async function beforeGeneration(env) {
    if (!env || typeof env.settleBeforeSend !== 'function') return;
    await env.settleBeforeSend((stat) => gfAutoSettleBulk(stat));
    if (_convertedThisFloor.size && typeof injectPrompts === 'function') {
      const names = [..._convertedThisFloor].slice(0, 20).join(', ');
      _convertedThisFloor.clear();
      try {
        injectPrompts([{
          id: 'dl-shop-conversion', position: 'in_chat', depth: 0, role: 'system', should_scan: false,
          content: `Người chơi đã quy đổi các phần thưởng «${names}» trong Cửa Hàng Vạn Giới sang Điểm Vạn Giới. Tuyệt đối chỉ tất toán những mục hiện còn trong Bàn tay vàng.Chờ nhập sổ, nghiêm cấm viết ngược lại những món đã quy đổi vào Nhân vật chính.`,
        }], { once: true });
      } catch (_) { /* ignore */ }
    }
  }
  function onWorldbookUpdated() { gachaInvalidateExtPool(); }
  function ensureShopApi(env) {
    if (env && env.W && !env.W.__DL_WANJIE_SHOP__) {
      env.W.__DL_WANJIE_SHOP__ = {
        rates: GACHA_SHOP_RATES,
        multiplier: GACHA_SHOP_MULT,
        isSouvenir: gachaIsSouvenir,
        gradeOf: (name, item) => gachaItemGrade(name, item),
        sellPointsOf: (name, item) => gachaSellPointsOf(name, item),
      };
    }
  }
  function onSync(_stat, env) { ensureShopApi(env); }
  function onDestroy(env) {
    _convertedThisFloor.clear();
    gachaInvalidateExtPool();
    if (env && env.W && env.W.__DL_WANJIE_SHOP__) { try { delete env.W.__DL_WANJIE_SHOP__; } catch (_) { /* ignore */ } }
  }
  function bridge(env) {
    ensureShopApi(env);
    return {
      rates: GACHA_SHOP_RATES,
      multiplier: GACHA_SHOP_MULT,
      choices: gachaShopChoices,
      priceOf: gachaBuyPriceOf,
      sellPointsOf: (name, item) => gachaSellPointsOf(name, item),
      isSouvenir: gachaIsSouvenir,
      async catalog() {
        const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
        return gachaShopCatalog(pool);
      },
    };
  }

  function pageData() {
    return {
      eggName: GACHA_EGG_NAME,
      eggGreet: GACHA_EGG_GREET,
      rainbowTraits: (stat) => {
        const lib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;
        return gachaRainbowCandidates(lib, stat).map((e) => ({
          "Tên gọi": e['Tên gọi'],
          "Hạng mục": e['Hạng mục'],
          "Giới thiệu": e['Giới thiệu'],
          "Hiệu quả": e['Hiệu quả'],
        }));
      },
    };
  }

  return { schema, onUpdated, act, beforeGeneration, onWorldbookUpdated, onSync, onDestroy, bridge, pageData };
})();


const GF_PAGE = "function DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['Thải', 'Kim', 'Đỏ', 'Tím', 'Vàng', 'Trắng'];\n  const TIER_CN_MAP = { '彩': 'Thải', '金': 'Kim', '红': 'Đỏ', '紫': 'Tím', '黄': 'Vàng', '白': 'Trắng' };\n  const SYS_KEY = {\n    'Mô Phỏng Tương Lai': 'sim', 'Thâm Lam Cộng Điểm': 'pts', 'Chư Thiên Đánh Thuê': 'hero',\n    'Điểm Danh Check-in': 'sign', 'Quay Thưởng': 'gacha', 'Nhóm Chat Xuyên Thời Đại': 'chat',\n  };\n  const GF_CN_ALIAS = {\n    '未来模拟器': 'Mô Phỏng Tương Lai',\n    '深蓝加点': 'Thâm Lam Cộng Điểm',\n    '诸天代打': 'Chư Thiên Đánh Thuê',\n    '签到打卡': 'Điểm Danh Check-in',\n    '抽奖': 'Quay Thưởng',\n    '跨时代聊天群': 'Nhóm Chat Xuyên Thời Đại',\n    '无金手指': 'Không có Bàn tay vàng',\n  };\n  const normGfId = (g) => {\n    if (typeof g !== 'string') return '';\n    const t = g.trim();\n    return GF_CN_ALIAS[t] || t;\n  };\n  function parseViDate(text) {\n    const raw = String(text == null ? '' : text).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).trim();\n    const mCn = raw.replace(/\\s+/g, '').replace(/^斗罗历/u, '').match(/^(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日$/u);\n    if (mCn) return { bc: !!mCn[1], y: +mCn[2], m: +mCn[3], d: +mCn[4] };\n    const s = raw.replace(/\\s+/g, ' ').toLowerCase();\n    if (!/^(?:kỷ nguyên dxd\\s*|lịch dxd\\s*|công nguyên\\s*|đấu la lịch\\s*)?(?:trước|ngày|tháng|năm|\\d)/u.test(s)) return null;\n    const bc = /trước/u.test(s);\n    let m;\n    if ((m = s.match(/ngày\\s*(\\d{1,2})\\s*tháng\\s*(\\d{1,2})\\s*năm\\s*(\\d{1,9})/u))) return { bc, y: +m[3], m: +m[2], d: +m[1] };\n    if ((m = s.match(/tháng\\s*(\\d{1,2})\\s*năm\\s*(\\d{1,9})/u))) return { bc, y: +m[2], m: +m[1], d: null };\n    if ((m = s.match(/năm\\s*(\\d{1,9})\\s*tháng\\s*(\\d{1,2})\\s*ngày\\s*(\\d{1,2})/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };\n    if ((m = s.match(/năm\\s*(\\d{1,9})\\s*ngày\\s*(\\d{1,2})\\s*tháng\\s*(\\d{1,2})/u))) return { bc, y: +m[1], m: +m[3], d: +m[2] };\n    if ((m = s.match(/(\\d{1,9})\\s*năm\\s*(\\d{1,2})\\s*tháng\\s*(\\d{1,2})\\s*ngày/u))) return { bc, y: +m[1], m: +m[2], d: +m[3] };\n    if ((m = s.match(/(\\d{1,9})\\s*năm\\s*(\\d{1,2})\\s*tháng/u))) return { bc, y: +m[1], m: +m[2], d: null };\n    if ((m = s.match(/(\\d{1,9})\\s*năm/u))) return { bc, y: +m[1], m: null, d: null };\n    if ((m = s.match(/năm\\s*(\\d{1,9})/u))) return { bc, y: +m[1], m: null, d: null };\n    return null;\n  }\n  function dateKey(text) {\n    if (typeof text === 'number' && Number.isFinite(text)) return Math.trunc(text);\n    if (typeof text !== 'string') return null;\n    const p = parseViDate(text);\n    if (!p) return null;\n    const y = (p.bc ? -1 : 1) * p.y, mo = p.m || 1, d = p.d || 1;\n    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;\n    return y * 10000 + mo * 100 + d;\n  }\n  function splitKey(k) {\n    const y = Math.floor(k / 10000), md = k - y * 10000;\n    return [y, Math.floor(md / 100), md % 100];\n  }\n  function dayNo(k) {\n    const [y0, m, d] = splitKey(k);\n    const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  function normalizeGfToneList(list, info) {\n    if (!Array.isArray(list)) return [];\n    const defName = (info && (info['Tên mặc định'] || info['默认名'])) || 'Hệ thống';\n    const defCall = (info && (info['Xưng hô mặc định'] || info['默认称呼'])) || 'Ký chủ';\n    return list\n      .filter((p) => p && typeof p === 'object')\n      .map((p) => {\n        const preset = String(p['Thiết lập'] || p['预设'] || p['Tên gọi'] || p['名称'] || p['名'] || '').trim();\n        if (!preset) return null;\n        const selfName = String(p['Tự xưng'] || p['自称'] || p['Tên gọi'] || p['名字'] || defName).trim();\n        const callName = String(p['Xưng hô'] || p['称呼'] || defCall).trim();\n        const desc = String(p['Mô tả'] || p['描述'] || p['述'] || '').trim();\n        return { ...p, \"Thiết lập\": preset, \"Tự xưng\": selfName, \"Tên gọi\": selfName, \"Xưng hô\": callName, \"Mô tả\": desc };\n      })\n      .filter(Boolean);\n  }\n  const gfOf = (st) => (st && st['Bàn tay vàng'] && typeof st['Bàn tay vàng'] === 'object' ? st['Bàn tay vàng'] : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && normGfId(g['Loại hình']) === GF; };\n\n  function dayNoText(s) {\n    const k = dateKey(s);\n    return k == null ? null : dayNo(k);\n  }\n  const daysTo = (from, to) => { const a = dayNoText(from), b = dayNoText(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const k = dateKey(s); if (k == null) return '—'; const [, m, d] = splitKey(k); return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`; };\n  const year = (s) => { const k = dateKey(s); if (k == null) return '—'; const [y] = splitKey(k); return y < 0 ? 'Tr.' + -y : String(y); };\n  const tierIn = (text) => {\n    const m = /(?:bậc|phẩm)\\s+(Thải|Kim|Đỏ|Tím|Vàng|Trắng)\\b|(Thải|Kim|Đỏ|Tím|Vàng|Trắng)\\s*(?:giai|bậc)|([彩金红紫黄白])阶/iu.exec(String(text || ''));\n    if (!m) return null;\n    const raw = m[1] || m[2] || m[3];\n    if (TIER_CN_MAP[raw]) return TIER_CN_MAP[raw];\n    return TIER.find((t) => t.toLowerCase() === raw.toLowerCase()) || raw;\n  };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (typeof document !== 'undefined' && document.documentElement && document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: 'Cầu ghi Bàn tay vàng chưa sẵn sàng' }));\n  const syncBar = (opts) => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(opts); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || 'Thao tác trên bảng sẽ ghi vào tầng AI mới nhất; khi tạo lại hoặc lướt sang phương án khác ở tầng đó, các thao tác điểm danh, quay thưởng, cộng điểm đã làm ở tầng này sẽ hoàn tác cùng lúc.';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  function head(G, o, kit) {\n    const tone = (G && G['Khẩu vị']) || {};\n    const lock = disabled(kit);\n    const nameStr = tone['Tên gọi'] || o['Tên gọi'] || INFO['Tên mặc định'] || 'Hệ thống';\n    const presetStr = tone['Thiết lập'] ? ' · ' + esc(tone['Thiết lập']) : ' · Tự đặt khẩu vị';\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(nameStr)}</b><span>${esc(G['Loại hình'])}${presetStr}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>Đổi khẩu vị</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    let curG = G;\n    root._syncSharedG = (nextG) => { if (nextG) curG = nextG; };\n    const notifyStat = (stat, action, extra) => {\n      if (stat && stat['Bàn tay vàng']) curG = stat['Bàn tay vàng'];\n      if (typeof root._dlSetStat === 'function') root._dlSetStat(stat);\n      if (typeof root._onStatUpdate === 'function') root._onStatUpdate(stat, { action, ...(extra || {}) });\n      try {\n        if (typeof CustomEvent === 'function' && root.dispatchEvent) {\n          root.dispatchEvent(new CustomEvent('dl-gf-stat', { detail: { action, stat, ...(extra || {}) } }));\n        }\n      } catch (_) { /* ignore */ }\n    };\n    if (root && root.classList && root.classList.contains('jp-in')) {\n      const kids = root.children ? root.children.length : 0;\n      const waitMs = still(kit) ? 0 : (560 + Math.max(0, kids - 1) * 60);\n      if (waitMs <= 0) root.classList.remove('jp-in');\n      else setTimeout(() => { if (root && root.classList) root.classList.remove('jp-in'); }, waitMs);\n    }\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (btn && box) {\n      const customPresets = INFO && (INFO['Khẩu vị thiết lập'] || INFO['口吻预设']);\n      const isChat = (curG && (curG['Loại hình'] === 'Nhóm Chat Xuyên Thời Đại' || curG['Loại hình'] === 'Nhóm Chat Chư Thiên')) || customPresets === 'Bot Quản Nhóm' || customPresets === '群主机器人';\n      const rawPresets = Array.isArray(customPresets)\n        ? customPresets\n        : ((BRIDGE && BRIDGE.tones && (isChat ? (BRIDGE.tones['Bot Quản Nhóm'] || BRIDGE.tones['群主机器人']) : (BRIDGE.tones['Hệ thống'] || BRIDGE.tones['系统']))) || []);\n      const presets = normalizeGfToneList(rawPresets, INFO);\n      let open = false;\n      function renderBox() {\n        if (!open) { box.hidden = true; box.replaceChildren(); return; }\n        const tone = (curG && curG['Khẩu vị']) || {};\n        box.hidden = false;\n        box.innerHTML = `<div class=\"jp-tone-in\">\n          <div class=\"jp-tone-row\">\n            <label><span>${isChat ? 'Tên bot' : 'Tên hệ thống'}</span><input type=\"text\" data-tk=\"Tên gọi\" maxlength=\"40\" value=\"${esc(tone['Tên gọi'] || '')}\"></label>\n            <label><span>Xưng hô ${isChat ? 'bạn nhóm' : 'với bạn'}</span><input type=\"text\" data-tk=\"Xưng hô\" maxlength=\"40\" value=\"${esc(tone['Xưng hô'] || '')}\"></label>\n          </div>\n          ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone['Thiết lập'] === p['Thiết lập'])}\">${esc(p['Thiết lập'])}</button>`).join('')}</div>` : ''}\n          <label class=\"jp-tone-desc\"><span>Tính cách & giọng điệu</span><textarea data-tk=\"Mô tả\" maxlength=\"300\" rows=\"2\">${esc(tone['Mô tả'] || '')}</textarea></label>\n          <div class=\"jp-tone-acts\">\n            <button type=\"button\" class=\"jp-btn\" data-tone-cancel>Hủy</button>\n            <button type=\"button\" class=\"jp-btn pri\" data-tone-save>Lưu khẩu vị</button>\n          </div>\n        </div>`;\n        let curPreset = tone['Thiết lập'] || null;\n        const nmIn = box.querySelector('[data-tk=\"Tên gọi\"]');\n        const callIn = box.querySelector('[data-tk=\"Xưng hô\"]');\n        const descIn = box.querySelector('[data-tk=\"Mô tả\"]');\n        box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n          const p = presets[Number(b.dataset.tp)];\n          if (!p) return;\n          curPreset = p['Thiết lập'];\n          nmIn.value = (isChat ? p['Tên gọi'] : (p['Tự xưng'] || p['Tên gọi'])) || nmIn.value;\n          callIn.value = p['Xưng hô'] || callIn.value;\n          descIn.value = p['Mô tả'] || '';\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n        }));\n        descIn.addEventListener('input', () => {\n          curPreset = null;\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n        });\n        box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n        box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n          const r = await act('Đổi khẩu vị', { \"Tên gọi\": nmIn.value, \"Xưng hô\": callIn.value, \"Thiết lập\": curPreset, \"Mô tả\": descIn.value }, { deferRefresh: true });\n          if (!r.ok) { toast(root, r.why || 'Chưa lưu được'); return; }\n          if (r.stat && r.stat['Bàn tay vàng']) {\n            curG = r.stat['Bàn tay vàng'];\n            const t2 = curG['Khẩu vị'] || {};\n            const nmEl = root.querySelector('.jp-nm b');\n            const subEl = root.querySelector('.jp-nm span');\n            if (nmEl) nmEl.textContent = t2['Tên gọi'] || INFO['Tên mặc định'] || 'Hệ thống';\n            if (subEl) subEl.textContent = `${curG['Loại hình']}${t2['Thiết lập'] ? ' · ' + t2['Thiết lập'] : ' · Tự đặt khẩu vị'}`;\n            notifyStat(r.stat, 'Đổi khẩu vị');\n          }\n          open = false;\n          renderBox();\n          toast(root, 'Đã cập nhật khẩu vị, có hiệu lực từ lượt chính văn tiếp theo');\n        });\n      }\n      btn.addEventListener('click', () => {\n        if (btn.disabled) return;\n        open = !open;\n        renderBox();\n      });\n    }\n    if (!root.__dlLedgerBound) {\n      root.__dlLedgerBound = true;\n      root.addEventListener('click', async (e) => {\n        const tkDel = e.target && e.target.closest ? e.target.closest('[data-tk-del]') : null;\n        if (tkDel && !tkDel.disabled) {\n          const lock = disabled(kit);\n          if (lock) { toast(root, lock); return; }\n          const wrap = tkDel.closest('[data-tk-ctrl]');\n          if (!wrap) return;\n          const step = tkDel.dataset.tkDel;\n          if (step === 'arm') {\n            root.querySelectorAll('[data-tk-confirm]:not([hidden])').forEach((c) => {\n              c.hidden = true;\n              const arm = c.parentElement && c.parentElement.querySelector('[data-tk-del=\"arm\"]');\n              if (arm) arm.hidden = false;\n            });\n            tkDel.hidden = true;\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = false;\n            return;\n          }\n          if (step === 'cancel') {\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = true;\n            const arm = wrap.querySelector('[data-tk-del=\"arm\"]');\n            if (arm) arm.hidden = false;\n            return;\n          }\n          if (step === 'ok') {\n            tkDel.disabled = true;\n            const idx = Number(wrap.dataset.tkIdx);\n            const title = wrap.dataset.tkTitle || '';\n            const r = await act('Xóa nhiệm vụ', { idx: Number.isInteger(idx) ? idx : -1, \"Tiêu đề\": title }, { deferRefresh: true });\n            if (!r.ok) {\n              tkDel.disabled = false;\n              toast(root, r.why || 'Xóa nhiệm vụ thất bại');\n              return;\n            }\n            toast(root, `Đã xóa nhiệm vụ «${r['Tiêu đề'] || title}»`);\n            if (r.stat && r.stat['Bàn tay vàng']) {\n              swap(root, 'tasks', tasks(r.stat['Bàn tay vàng'], r.stat, kit));\n              notifyStat(r.stat, 'Xóa nhiệm vụ', { idx: Number.isInteger(idx) ? idx : -1, \"Tiêu đề\": r['Tiêu đề'] || title });\n            }\n          }\n          return;\n        }\n        const dropBtn = e.target && e.target.closest ? e.target.closest('[data-drop-pending]') : null;\n        if (!dropBtn || dropBtn.disabled) return;\n        const lock = disabled(kit);\n        if (lock) { toast(root, lock); return; }\n        const rawIdx = Number(dropBtn.dataset.dropIdx);\n        const name = dropBtn.dataset.dropName || '';\n        dropBtn.disabled = true;\n        const r = await act('Bỏ qua chờ nhập sổ', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, \"Tên gọi\": name }, { deferRefresh: true });\n        if (!r.ok) {\n          dropBtn.disabled = false;\n          toast(root, r.why || 'Bỏ qua thất bại');\n          return;\n        }\n        toast(root, `Đã bỏ qua 「${r['Tên gọi'] || name}」`);\n        if (r.stat && r.stat['Bàn tay vàng']) {\n          const lim = root._dlLedgerLimit != null ? root._dlLedgerLimit : 30;\n          swap(root, 'ledger', ledger(r.stat['Bàn tay vàng'], 0, lim));\n          notifyStat(r.stat, 'Bỏ qua chờ nhập sổ', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, \"Tên gọi\": r['Tên gọi'] || name });\n        }\n      });\n    }\n  }\n\n  function tasks(G, S, kit) {\n    const list = Array.isArray(G['Nhiệm vụ']) ? G['Nhiệm vụ'] : [];\n    const on = list.filter((t) => t['Trạng thái'] === 'Đang tiến hành').length;\n    const today = S && S['Thời không'] && S['Thời không']['Ngày giới ngoại'];\n    const sysName = (G['Khẩu vị'] && G['Khẩu vị']['Tên gọi']) || 'Hệ thống';\n    const lock = disabled(kit);\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">Nhiệm vụ<em>Đang tiến hành ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t, idx) => {\n        const isUnlimited = !t['Thời hạn'] || t['Thời hạn'] === 'Không hạn' || t['Thời hạn'] === '不限';\n        const d = isUnlimited ? null : daysTo(today, t['Thời hạn']);\n        const due = isUnlimited ? 'Không hạn' : d == null ? short(t['Thời hạn']) : d < 0 ? 'Đã quá hạn' : d === 0 ? 'Hết hạn hôm nay' : `Còn ${d} ngày`;\n        const tier = tierIn(t['Phần thưởng']);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t['Hạng mục'])}\" data-s=\"${esc(t['Trạng thái'])}\">\n          <span class=\"jp-tk-k\">${esc(t['Hạng mục'])}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t['Tiêu đề'])}</b>${t['Trạng thái'] === 'Đang tiến hành' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t['Nội dung'])}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\"` : ''}>${esc(t['Phần thưởng'])}</span>${t['Thất bại'] && t['Thất bại'] !== 'Không' && t['Thất bại'] !== '无' ? `<span class=\"l\">${esc(t['Thất bại'])}</span>` : ''}<span class=\"jp-tk-del\" data-tk-ctrl data-tk-idx=\"${idx}\" data-tk-title=\"${esc(t['Tiêu đề'])}\"><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"arm\" ${lock ? 'disabled' : ''}>Xóa</button><span data-tk-confirm hidden><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"ok\" ${lock ? 'disabled' : ''}>Xác nhận xóa</button><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"cancel\">Hủy</button></span></span></div>\n          </div>\n          ${t['Trạng thái'] !== 'Đang tiến hành' ? `<span class=\"jp-tk-stamp\">${t['Trạng thái'] === 'Đã hoàn thành' ? 'Xong' : 'Hỏng'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc(sysName)} chưa giao nhiệm vụ.</p>`}\n    </section>`;\n  }\n\n  function rewardCard(r, cls = '', opts = null) {\n    const cross = r['Xuất xứ'] && r['Xuất xứ'] !== 'DxD';\n    const canDrop = !!(opts && opts.canDrop && r['Trạng thái'] === 'Chờ nhập sổ');\n    const dropLabel = r['Điểm rơi'] === 'Bí pháp' ? 'Không học / Bỏ qua' : 'Bỏ qua';\n    return `<article class=\"jp-rw ${cls}\"${r['Phẩm cấp'] ? ` data-tier=\"${esc(r['Phẩm cấp'])}\"` : ''}>\n      <div class=\"jp-rw-h\">${r['Phẩm cấp'] ? `<span class=\"jp-rw-t\">${esc(r['Phẩm cấp'])}</span>` : ''}<b>${esc(r['Tên gọi'])}</b>${cross ? `<span class=\"jp-rw-x\">${r['Phục sinh'] ? 'Phục sinh · ' : 'Xuyên giới · '}${esc(r['Xuất xứ'])}</span>` : ''}</div>\n      ${r['Giải thích'] ? `<p>${esc(r['Giải thích'])}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(r['Điểm rơi'] || 'Khác')}</span><span>${esc(r['Nguồn gốc'] || '')} · ${short(r['Ngày tháng'])}</span>${r['Trạng thái'] === 'Chờ nhập sổ' ? '<span class=\"wait\">Chờ nhập sổ chính văn</span>' : ''}${canDrop ? `<button type=\"button\" class=\"jp-rw-drop\" data-drop-pending=\"1\" data-drop-idx=\"${opts.rawIdx}\" data-drop-name=\"${esc(r['Tên gọi'])}\" title=\"Xóa trực tiếp khỏi danh sách chờ nhập sổ (không hoàn phiếu, không quy đổi tiền)\">${dropLabel}</button>` : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0, limit = 30) {\n    const raw = Array.isArray(G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [];\n    const list = [];\n    for (let i = raw.length - 1; i >= 0; i -= 1) {\n      if (raw[i] && raw[i]['Trạng thái'] === 'Chờ nhập sổ') list.push({ r: raw[i], rawIdx: i });\n    }\n    const shown = limit > 0 ? list.slice(0, limit) : list;\n    const animCap = Math.min(freshCount || 0, 10);\n    const log = Array.isArray(G['Nhật ký nhập sổ']) ? G['Nhật ký nhập sổ'] : [];\n    const autoList = Array.isArray(G['Tóm tắt nhập thẳng']) ? G['Tóm tắt nhập thẳng'] : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">Chờ nhập sổ<em>${list.length} mục chờ xử lý${autoList.length ? ` · Tầng này đã nhập thẳng ${autoList.length} mục` : ' · Sẽ vào sổ ở lượt chính văn tiếp theo'}</em></h5>\n      ${autoList.length ? `<p class=\"jp-none\" style=\"margin-bottom:8px;color:var(--ok)\">Đã tự động vào túi (đã hiệu lực ở Hành trang / Ví tiền / Khí vận, lượt chính văn kế tiếp lướt qua): ${esc(autoList.slice(-12).join(', '))}${autoList.length > 12 ? ` và ${autoList.length - 12} mục khác` : ''}</p>` : ''}\n      ${shown.length ? `<div class=\"jp-lg\">${shown.map((it, i) => rewardCard(it.r, i < animCap ? 'new' : '', { canDrop: true, rawIdx: it.rawIdx })).join('')}</div>` : '<p class=\"jp-none\">Không có phần thưởng đang chờ nhập sổ.</p>'}\n      ${list.length > shown.length ? `<div class=\"ga-sh-more\" style=\"margin-top:8px\"><span>Đang hiện ${shown.length}/${list.length} mục chờ nhập sổ</span><span style=\"display:flex;gap:6px\"><button type=\"button\" class=\"jp-tone-btn\" data-ledger-more>Xem thêm (+30)</button><button type=\"button\" class=\"jp-tone-btn\" data-ledger-all>Hiện tất cả</button></span></div>` : ''}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 8).map((x) => `<li><b>${esc(x['Tên gọi'])}</b><span>→ ${esc(x['Điểm rơi'])}</span><time>${short(x['Ngày tháng'])}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (nu && typeof nu.setAttribute === 'function') nu.setAttribute('data-swapped', '1');\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${iconPath}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  const BLOCK_META_ALIASES = new Map([\n    ['hạng mục', 'Hạng mục'], ['loại', 'Hạng mục'], ['loại hình', 'Hạng mục'], ['phân loại', 'Hạng mục'], ['mục', 'Hạng mục'], ['类别', 'Hạng mục'], ['类型', 'Hạng mục'],\n    ['tiêu đề', 'Tiêu đề'], ['chủ đề', 'Tiêu đề'], ['tên', 'Tiêu đề'], ['标题', 'Tiêu đề'],\n    ['nhân vật', 'Nhân vật'], ['tên nhân vật', 'Nhân vật'], ['人物', 'Nhân vật'],\n    ['xuất xứ', 'Xuất xứ'], ['nguồn', 'Xuất xứ'], ['nguồn gốc', 'Xuất xứ'], ['出处', 'Xuất xứ'],\n    ['giai đoạn', 'Giai đoạn'], ['màn', 'Giai đoạn'], ['阶段', 'Giai đoạn'],\n  ]);\n  const BLOCK_META_KEYS = new Set(['Hạng mục', 'Tiêu đề', 'Nhân vật', 'Xuất xứ', 'Giai đoạn', '类别', '类型', '标题', '人物', '出处', '阶段']);\n  function normBlockMetaKey(raw) {\n    const clean = String(raw || '').replace(/^[\\s*_【\\[]+|[\\s*_】\\]]+$/gu, '').trim().toLowerCase();\n    return BLOCK_META_ALIASES.get(clean) || '';\n  }\n  function stripMetaValWrap(v) {\n    let s = String(v || '').trim();\n    if (/^\\*{2}[^*]+\\*{2}$/u.test(s)) s = s.slice(2, -2).trim();\n    return s;\n  }\n  const SYS_CAT_CANON = new Map([\n    ['giao nhiệm vụ', 'Giao nhiệm vụ'],\n    ['hoàn thành nhiệm vụ', 'Hoàn thành nhiệm vụ'],\n    ['nhiệm vụ thất bại', 'Nhiệm vụ thất bại'],\n    ['nhập sổ phần thưởng', 'Nhập sổ phần thưởng'],\n    ['cảnh báo', 'Cảnh báo'],\n    ['nhắc nhở', 'Nhắc nhở'],\n  ]);\n  function canonSysCat(v) {\n    const k = String(v || '').replace(/^[\\s*_【\\[「『]+|[\\s*_】\\]」』]+$/gu, '').trim().toLowerCase();\n    return SYS_CAT_CANON.get(k) || '';\n  }\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner)\n      .replace(/^\\n+|\\n+$/gu, '')\n      .split('\\n')\n      .flatMap((ln) => {\n        const t = ln.trim();\n        if (!t) return [ln];\n        const parts = t.split(/[ \\t]*[｜|][ \\t]*(?=(?:\\*{2}|【|\\[)?(?:Hạng\\s+mục|Tiêu\\s+đề|Nhân\\s+vật|Xuất\\s+xứ|Giai\\s+đoạn|Loại(?:\\s+hình)?|Phân\\s+loại|Chủ\\s+đề|标题|人物|出处|阶段)(?:\\*{2}|】|\\])?(?:[ \\t]*[｜|：:]|[ \\t]+))/iu);\n        return parts.length > 1 && /^(?:[-•*]+\\s+)?(?:\\*{2}|【|\\[)?(?:Hạng\\s+mục|Loại(?:\\s+hình)?|Phân\\s+loại|Tiêu\\s+đề|Chủ\\s+đề|Nhân\\s+vật|Xuất\\s+xứ|Giai\\s+đoạn|类别|类型|标题|人物|出处|阶段)/iu.test(parts[0]) ? parts : [ln];\n      });\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const rawLine = lines[i].trim();\n      if (!rawLine) continue;\n      let line = rawLine.replace(/^[-•*]+\\s+/u, '').trim();\n      if (/^\\*{2}[\\s\\S]+\\*{2}$/u.test(line)) line = line.slice(2, -2).trim();\n      let mk = '', mv = '';\n      const mSep = /^([^｜|:\\r\\n]{1,32}?)[\\t ]*[｜|：:][\\t ]*(?![/\\\\])(.*)$/u.exec(line);\n      if (mSep) {\n        mk = normBlockMetaKey(mSep[1]);\n        mv = mSep[2];\n      } else {\n        const mBr = /^(?:【([^】\\r\\n]{1,32})】|\\[([^\\]\\r\\n]{1,32})\\])[\\t ]*(?:[:：]\\s*)?(.*)$/u.exec(line);\n        if (mBr) {\n          mk = normBlockMetaKey(mBr[1] || mBr[2]);\n          mv = mBr[3];\n        } else {\n          const mSp = /^(\\*{2})?(Hạng\\s+mục|Tiêu\\s+đề|Xuất\\s+xứ|Giai\\s+đoạn|Loại(?:\\s+hình)?|Phân\\s+loại|Chủ\\s+đề|类别|类型|标题|出处|阶段)(?:\\*{2})?[\\t ]+(.+)$/iu.exec(line);\n          if (mSp) {\n            const cand = normBlockMetaKey(mSp[2]);\n            if (cand && !(cand in meta)) { mk = cand; mv = mSp[3]; }\n          } else if (!Object.keys(meta).length) {\n            const bareCat = canonSysCat(line);\n            if (bareCat) { mk = 'Hạng mục'; mv = bareCat; }\n          }\n        }\n      }\n      if (!mk) break;\n      meta[mk] = stripMetaValWrap(mv);\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const attrsIn = (seg && seg.attrs) || {};\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st['Bàn tay vàng']) || { \"Loại hình\": GF, \"Khẩu vị\": { \"Tên gọi\": INFO['Tên mặc định'] } };\n      const key = (INFO && INFO.key) || SYS_KEY[normGfId(G['Loại hình'])] || 'sim';\n      const tone = G['Khẩu vị'] || {};\n      const cat = meta['Hạng mục'] || meta['类别'] || attrsIn['hạng mục'] || attrsIn.cat || attrsIn.type || attrsIn.category || 'Nhắc nhở';\n      const title = meta['Tiêu đề'] || meta['标题'] || attrsIn['tiêu đề'] || attrsIn.title || '';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? 'Thông báo nhóm' : 'Đinh' }),\n          kit.h('span', { class: 'sx-nm', text: tone['Tên gọi'] || G['Loại hình'] || 'Hệ thống' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        title ? kit.h('h5', { class: 'qt-sx-t', text: title }) : null,\n        lines.map((l) => kit.h('div', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  const extraSysColor = INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO['Màu'])\n    ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO['Màu'][0] || '#5FE3F0'};--s2:${INFO['Màu'][1] || '#04141c'};--sg:color-mix(in srgb,${INFO['Màu'][0] || '#5FE3F0'} 45%,transparent);--s3:${INFO['Màu'][2] || '#FFD36B'}}`\n    : '';\n\n  const CSS = `\n@keyframes qyShine{0%{transform:translateX(-140%) skewX(-20deg)}45%,100%{transform:translateX(360%) skewX(-20deg)}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-10px)}100%{opacity:1;transform:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${extraSysColor}\n\n#dl-root .jp :is([data-tier=\"Trắng\"],[data-tier=\"白\"]){--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp :is([data-tier=\"Vàng\"],[data-tier=\"黄\"]){--c1:#FFF066;--c2:#C9A818;--cg:rgba(255,240,102,.38)}\n#dl-root .jp :is([data-tier=\"Tím\"],[data-tier=\"紫\"]){--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp :is([data-tier=\"Đỏ\"],[data-tier=\"红\"]){--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp :is([data-tier=\"Kim\"],[data-tier=\"金\"]){--c1:#FFAE34;--c2:#9E5608;--cg:rgba(255,174,52,.55)}\n#dl-root .jp :is([data-tier=\"Thải\"],[data-tier=\"彩\"]){--c1:#7CE8FF;--c2:#C97BFF;--cg:rgba(124,232,255,.48);--rb:linear-gradient(98deg,#FF6B8B 0%,#FFB84D 24%,#5CE6A0 50%,#4DC9FF 76%,#C97BFF 100%);--rb-tx:linear-gradient(95deg,#FF85A1 0%,#FFD166 26%,#6FF2B3 52%,#66D9FF 78%,#D896FF 100%)}\n#dl-root .jp :is([data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){--c1:#FF8AD8;--c2:#9B5DE5;--cg:rgba(255,138,216,.42);--rb:linear-gradient(98deg,#FF7EB3 0%,#FFB86C 52%,#C98BFF 100%);--rb-tx:linear-gradient(95deg,#FF94C2 0%,#FFD08A 52%,#D8A6FF 100%)}\n#dl-root .jp :is([data-tier=\"Ách\"],[data-tier=\"厄\"]){--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp :is([data-tier=\"Tuyệt\"],[data-tier=\"绝\"]){--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Playfair Display\",\"Noto Serif\",Georgia,serif;--sans:\"Be Vietnam Pro\",\"Inter\",system-ui,-apple-system,sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp.jp-in>:not([data-swapped]){animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.08em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.12em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"\\u201c\" \"\\u201d\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.12em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.18em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.08em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.12em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.1em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n#dl-root .jp-chip:is([data-tier=\"Thải\"],[data-tier=\"彩\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.15),rgba(255,184,77,.12) 25%,rgba(92,230,160,.12) 50%,rgba(77,201,255,.15) 75%,rgba(201,123,255,.17));color:#8BE9FF;font-weight:700}\n#dl-root .jp-chip:is([data-tier=\"Thải\"],[data-tier=\"彩\"])>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n#dl-root .jp-chip:is([data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,126,179,.15),rgba(255,184,108,.12) 52%,rgba(201,139,255,.16));color:#FF94C2;font-weight:700}\n#dl-root .jp-chip:is([data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"])>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:28px minmax(0,1fr);min-height:76px;background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk:is([data-c=\"Chính tuyến\"],[data-c=\"主线\"]){--kc:var(--s1)}\n#dl-root .jp-tk:is([data-c=\"Đột xuất\"],[data-c=\"突发\"]){--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 9px/1 var(--serif);letter-spacing:.02em;white-space:nowrap;padding:4px 2px;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk:is([data-c=\"Thường nhật\"],[data-c=\"日常\"]) .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk:is([data-c=\"Đột xuất\"],[data-c=\"突发\"]) .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.04em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g[data-tier]{color:var(--c1)}#dl-root .jp-tk-f .g:is([data-tier=\"Thải\"],[data-tier=\"彩\"]){display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}#dl-root .jp-tk-f .g::before{content:\"Thưởng \";color:var(--kc);-webkit-text-fill-color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"Phạt \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk-del{margin-left:auto;display:inline-flex;align-items:center;gap:4px}\n#dl-root .jp-tk:is([data-s=\"Đã hoàn thành\"],[data-s=\"已完成\"],[data-s=\"Đã thất bại\"],[data-s=\"已失败\"]){opacity:.55}\n#dl-root .jp-tk:is([data-s=\"Đã hoàn thành\"],[data-s=\"已完成\"]) .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk:is([data-s=\"Đã thất bại\"],[data-s=\"已失败\"]) .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.15em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk:is([data-s=\"Đã hoàn thành\"],[data-s=\"已完成\"]) .jp-tk-stamp{color:var(--ok)}\n#dl-root .jp-tk:is([data-s=\"Đã thất bại\"],[data-s=\"已失败\"]) .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px}\n#dl-root .jp-sec{contain:layout style}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden;content-visibility:auto;contain-intrinsic-size:auto 76px;contain:layout style paint}\n#dl-root .jp-rw:is([data-tier=\"Thải\"],[data-tier=\"彩\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 42%,rgba(201,123,255,.11) 70%,transparent 88%),rgba(0,0,0,.28)}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw:is([data-tier=\"Thải\"],[data-tier=\"彩\"])::before{background:linear-gradient(180deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 10px rgba(124,232,255,.55)}\n#dl-root .jp-rw:is([data-tier=\"Kim\"],[data-tier=\"金\"])::after,#dl-root .jp-rw:is([data-tier=\"Thải\"],[data-tier=\"彩\"])::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,240,190,.16),transparent);will-change:transform;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff;flex:1 1 8em;min-width:0;overflow-wrap:anywhere}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root :is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]) .jp-rw-t,#dl-root .jp-rw-t:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){background:var(--rb);color:#0b0c10}\n#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.06em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.05em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw-drop{margin-left:4px;padding:2px 8px;border:1px solid rgba(255,110,120,.42);border-radius:999px;background:rgba(255,90,95,.1);color:#ff9aa2;font:600 10.5px/1.35 var(--mono);cursor:pointer;transition:background .15s,border-color .15s,color .15s}\n#dl-root .jp-rw-drop:hover:not([disabled]){background:rgba(255,90,95,.24);border-color:rgba(255,110,120,.78);color:#ffd6da}\n#dl-root .jp-rw-drop[disabled]{opacity:.45;cursor:not-allowed}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:4px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2);min-width:0;overflow-wrap:anywhere}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono);white-space:nowrap;flex:none}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.04em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n[data-dlp-theme] .sx{position:relative;max-width:640px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.18em;color:var(--s1);white-space:nowrap;flex:none}\n[data-dlp-theme] .sx-nm{font:700 13px/1.3 var(--dlp-serif,serif);letter-spacing:.12em;color:#fff;min-width:0;overflow-wrap:anywhere}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.12em;color:var(--s2);background:var(--s1);white-space:nowrap;flex:none}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.06em;color:#fff}\n[data-dlp-theme] .qt-sx:is([data-cat=\"Cảnh báo\"],[data-cat=\"警告\"]) .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx:is([data-cat=\"Nhiệm vụ thất bại\"],[data-cat=\"任务失败\"]) .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:5px 0 0;min-height:1.5em}[data-dlp-theme] .sx-line > p{margin:0}[data-dlp-theme] .sx-line > p.dlp-lead::first-letter{font-family:inherit;font-size:inherit;font-weight:inherit;line-height:inherit;color:inherit;padding-right:0}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.08em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"KÝ\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 20px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,#FF6B8B 83.3%,#FFB84D 87.5%,#5CE6A0 91.6%,#4DC9FF 95.8%,#C97BFF 100%)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.08em}\n\n\n#dl-root .ga-sh-bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}\n#dl-root .ga-sh-bal{margin-left:auto;font:600 11.5px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-bal b{font-size:16px;color:var(--s1);margin:0 2px;font-variant-numeric:tabular-nums}\n#dl-root .ga-sh-buy,#dl-root .ga-sh-sell{margin-top:12px;display:flex;flex-direction:column;gap:10px}\n#dl-root .ga-sh-tiers{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n#dl-root .ga-sh-tiers .jp-chip{cursor:pointer;transition:background .18s,border-color .18s,color .18s}\n#dl-root .ga-sh-tiers .jp-chip.on{color:#0b0c10;background:var(--c1,var(--s1));border-color:var(--c1,var(--s1));font-weight:800}\n#dl-root .ga-sh-tiers .jp-chip.on:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){background:var(--rb);border-image:none;border-color:transparent;color:#0b0c10;box-shadow:0 0 14px var(--cg)}\n#dl-root .ga-sh-tiers .jp-chip.on:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"])>span{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#0b0c10;-webkit-text-fill-color:#0b0c10}\n#dl-root .ga-sh-flt{display:grid;grid-template-columns:140px 180px minmax(0,1fr);gap:8px}\n#dl-root .ga-sh-flt select,#dl-root .ga-sh-flt input{width:100%;padding:6px 10px;font:12.5px/1.4 var(--sans);color:var(--tx);background:#07060d;border:1px solid var(--ln2);border-radius:0;outline:none}\n#dl-root .ga-sh-flt select:focus,#dl-root .ga-sh-flt input:focus{border-color:var(--s1)}\n#dl-root .ga-sh-dtl{padding:12px 14px;border:1px solid color-mix(in srgb,var(--c1,var(--s1)) 55%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,var(--s1)) 14%,transparent),rgba(0,0,0,.45))}\n#dl-root .ga-sh-dtl:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.13),rgba(77,201,255,.11) 46%,rgba(201,123,255,.12) 78%,rgba(0,0,0,.48))}\n#dl-root .ga-sh-dtl-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px}\n#dl-root .ga-sh-dtl-h b{font:800 15px/1.35 var(--serif);color:#fff}\n#dl-root .ga-sh-dtl-h em{font:600 11px/1.4 var(--mono);font-style:normal;color:var(--tx2)}\n#dl-root .ga-sh-dtl-h button{margin-left:auto}\n#dl-root .ga-sh-dtl p{margin-top:6px;font-size:12.5px;line-height:1.65;color:var(--tx)}\n#dl-root .ga-sh-dtl p.lim{color:var(--warn);font-size:12px}\n#dl-root .ga-sh-dtl-f{margin-top:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-dtl-f b{color:var(--s1);font-size:15px}\n#dl-root .ga-sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px;max-height:460px;overflow-y:auto;padding-right:2px}\n#dl-root .ga-sh-it{display:flex;flex-direction:column;gap:5px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--c1,#888) 28%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 10%,transparent),transparent 70%),rgba(0,0,0,.28);cursor:pointer;transition:border-color .18s,background .18s;min-width:0;content-visibility:auto;contain-intrinsic-size:auto 108px;contain:layout style paint}\n#dl-root .ga-sh-it:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(105deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 45%,rgba(201,123,255,.11) 75%,transparent 92%),rgba(0,0,0,.3)}\n#dl-root .ga-sh-it:hover,#dl-root .ga-sh-it.sel{border-color:color-mix(in srgb,var(--c1,var(--s1)) 70%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 18%,transparent),rgba(0,0,0,.38))}\n#dl-root .ga-sh-it:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]):is(:hover,.sel){border-color:transparent;border-image:var(--rb) 1;box-shadow:0 0 14px var(--cg);background:linear-gradient(105deg,rgba(255,107,139,.18),rgba(77,201,255,.16) 48%,rgba(201,123,255,.18) 82%,rgba(0,0,0,.4))}\n#dl-root .ga-sh-it-h{display:flex;align-items:flex-start;gap:6px;min-width:0}\n#dl-root .ga-sh-it-h b{font:700 13.5px/1.32 var(--serif);color:#fff;min-width:0;flex:1;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-sh-it-h .pr{flex:none;font:800 12.5px/1.3 var(--mono);color:var(--s1);white-space:nowrap}\n#dl-root .ga-sh-it-h .pr small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-sh-it-m{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 6px;font:600 10.5px/1.3 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-it p{font-size:12px;line-height:1.5;color:var(--tx2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-sh-it p.lim{color:var(--warn);font-size:11px;-webkit-line-clamp:1}\n#dl-root .ga-sh-it-f{margin-top:auto;padding-top:4px;display:flex;justify-content:flex-end;gap:6px}\n#dl-root .jp .ga-sh-it-f .buy:not([disabled]){color:#140c02;background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-sh-more{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font:500 11.5px/1.4 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-rate{font:500 11.5px/1.5 var(--mono);color:var(--tx2);padding:7px 10px;background:rgba(255,179,65,.06);border-left:2px solid var(--s1)}\n#dl-root .ga-cv-list{display:grid;gap:5px;max-height:320px;overflow-y:auto}\n#dl-root .ga-cv-row{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--ln);background:rgba(255,255,255,.02)}\n#dl-root .ga-cv-row.on{border-color:color-mix(in srgb,var(--c1,var(--s1)) 60%,transparent);background:color-mix(in srgb,var(--c1,var(--s1)) 9%,rgba(0,0,0,.25))}\n#dl-root .ga-cv-row.on:is([data-tier=\"Thải\"],[data-tier=\"彩\"],[data-tier=\"Kỷ niệm\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.12),rgba(77,201,255,.10) 50%,rgba(201,123,255,.12)),rgba(0,0,0,.28)}\n#dl-root .ga-cv-chk{width:18px;height:18px;flex:none;display:grid;place-items:center;border:1px solid var(--ln2);font:800 11px/1 var(--mono);color:#120c02;background:transparent}\n#dl-root .ga-cv-row.on .ga-cv-chk{background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-cv-row .nm{flex:1;min-width:0;font:600 13px/1.35 var(--serif);color:#fff;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#dl-root .ga-cv-row .nm small{font-family:var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .to{font:500 11px/1 var(--mono);color:var(--tx3);flex:none}\n#dl-root .ga-cv-qty{display:inline-flex;align-items:center;gap:4px;font:700 11.5px/1 var(--mono)}\n#dl-root .ga-cv-qty button{width:20px;height:20px;border:1px solid var(--ln2);color:var(--s1);display:grid;place-items:center}\n#dl-root .ga-cv-row .pts{flex:none;min-width:52px;text-align:right;font:800 12px/1 var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .pts small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-cv-act{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:6px;border-top:1px solid var(--ln);font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-cv-act b{color:var(--s1)}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:12px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo: dayNoText, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n\nfunction DLGF_PAGE_5(GF, INFO, BRIDGE, U) {\n  const ODDS = [['Trắng', 38], ['Vàng', 28], ['Tím', 20], ['Đỏ', 9.5], ['Kim', 4], ['Thải', 0.5]];\n  const TIER_ALIAS = { '白': 'Trắng', '黄': 'Vàng', '紫': 'Tím', '红': 'Đỏ', '金': 'Kim', '彩': 'Thải' };\n  const TC = { 'Trắng': '#F4F1EA', 'Vàng': '#FFF066', 'Tím': '#C3A2F2', 'Đỏ': '#F0565E', 'Kim': '#FFAE34', 'Thải': '#7CE8FF' };\n  const RANK = ['Trắng', 'Vàng', 'Tím', 'Đỏ', 'Kim', 'Thải'];\n  const normTier = (t) => TIER_ALIAS[t] || t || 'Trắng';\n\n  const iconPath = '<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 3.5V12l6 6\"/><circle cx=\"12\" cy=\"12\" r=\"2\" fill=\"currentColor\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke-width=\"3\">\n    <defs><linearGradient id=\"dl-ga-mk-rb\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FF6B8B\"/><stop offset=\"33%\" stop-color=\"#FFB84D\"/><stop offset=\"66%\" stop-color=\"#5CE6A0\"/><stop offset=\"100%\" stop-color=\"#C97BFF\"/></linearGradient></defs>\n    <g class=\"ga-mk\">${ODDS.map(([t], i) => `<path d=\"M0 -24 A24 24 0 0 1 ${(24 * Math.sin(Math.PI / 3)).toFixed(1)} ${(-24 * Math.cos(Math.PI / 3)).toFixed(1)}\" stroke=\"${t === 'Thải' ? 'url(#dl-ga-mk-rb)' : TC[t]}\" transform=\"rotate(${i * 60})\"/>`).join('')}</g>\n    <path d=\"M0-30v10\" stroke=\"currentColor\" stroke-width=\"2\"/><circle r=\"5\" fill=\"currentColor\"/>\n  </svg>`;\n\n  const P = (r, a) => [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)];\n  function arc(r, a0, a1) {\n    const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1);\n    return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;\n  }\n\n  let lastDraw = null;\n\n  const RATES = (BRIDGE && BRIDGE.extra && BRIDGE.extra.rates) || { 'Trắng': 1, 'Vàng': 3, 'Tím': 10, 'Đỏ': 30, 'Kim': 100, 'Thải': 300 };\n  const MULT = (BRIDGE && BRIDGE.extra && BRIDGE.extra.multiplier) || 5;\n  const shopState = { open: false, tab: 'buy', tier: 'all', kind: 'all', work: 'all', q: '', limit: 48, detail: '', sel: new Map(), cat: null, loading: false, buyScroll: 0, sellScroll: 0 };\n  const isSouvenirItem = (x) => !!(x && (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.isSouvenir === 'function' ? BRIDGE.extra.isSouvenir(x['Tên gọi'] || x['名称'], x) : (x['Kỷ niệm'] === true || Number(x['Điểm ưu đãi']) === 1)));\n  const priceOfItem = (x) => {\n    if (!x) return 0;\n    if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.priceOf === 'function') return BRIDGE.extra.priceOf(x);\n    if (isSouvenirItem(x)) return 1;\n    const t = normTier(x['Phẩm cấp'] || x['品阶']);\n    return (RATES[t] || 1) * MULT;\n  };\n  function shopChoicesOf(G) {\n    if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.choices === 'function') return BRIDGE.extra.choices(G);\n    const list = Array.isArray(G && G['Chờ nhập sổ']) ? G['Chờ nhập sổ'] : [];\n    return list.flatMap((it, index) => {\n      if (!it || it['Trạng thái'] !== 'Chờ nhập sổ') return [];\n      const t = normTier(it['Phẩm cấp'] || it['品阶']);\n      const unitPts = isSouvenirItem(it) ? 1 : (RATES[t] || 0);\n      if (!(unitPts > 0)) return [];\n      return [{ index, name: it['Tên gọi'], grade: t || 'Trắng', drop: it['Điểm rơi'] || 'Khác', qty: Math.max(1, Number(it['Số lượng']) || 1), unitPts, souvenir: isSouvenirItem(it) }];\n    });\n  }\n  function pruneConvertSel(choices) {\n    const valid = new Map(choices.map((c) => [c.index, c]));\n    for (const [idx, qty] of [...shopState.sel.entries()]) {\n      const c = valid.get(idx);\n      if (!c) shopState.sel.delete(idx);\n      else if (qty > c.qty) shopState.sel.set(idx, c.qty);\n    }\n  }\n  function filteredCatalog() {\n    const src = Array.isArray(shopState.cat) ? shopState.cat : [];\n    const q = shopState.q.trim().toLowerCase();\n    return src.filter((x) => {\n      if (!x) return false;\n      const souv = isSouvenirItem(x);\n      const t = normTier(x['Phẩm cấp'] || x['品阶']);\n      if (shopState.tier === 'souvenir') { if (!souv) return false; }\n      else if (shopState.tier !== 'all') { if (souv || t !== shopState.tier) return false; }\n      const kind = x['Hạng mục'] || x['Loại'] || x['Điểm rơi'] || 'Khác';\n      if (shopState.kind !== 'all' && kind !== shopState.kind) return false;\n      const work = x['Xuất xứ'] || 'DxD';\n      if (shopState.work !== 'all' && work !== shopState.work) return false;\n      if (q) {\n        const hay = `${x['Tên gọi'] || ''}\\n${work}\\n${kind}\\n${x['Điểm rơi'] || ''}\\n${x['Giải thích gốc'] || x['Giải thích'] || ''}\\n${x['Giới hạn'] || ''}`.toLowerCase();\n        if (!hay.includes(q)) return false;\n      }\n      return true;\n    });\n  }\n  function shopBuyBodyHtml(C, lock) {\n    if (!Array.isArray(shopState.cat)) {\n      return `<p class=\"jp-none\">${shopState.loading ? 'Đang tải danh mục kỳ trân chư thiên...' : 'Nhấn «Đổi kỳ trân» phía trên để tải danh mục cửa hàng.'}</p>`;\n    }\n    const pts = Math.max(0, Number(C['Điểm Vạn Giới']) || 0);\n    let meta = shopState.meta;\n    if (!meta || meta.cat !== shopState.cat) {\n      const kinds = [...new Set(shopState.cat.map((x) => x && (x['Hạng mục'] || x['Loại'] || x['Điểm rơi'] || 'Khác')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));\n      const workCounts = new Map();\n      const byName = new Map();\n      let hasSouv = false;\n      for (const x of shopState.cat) {\n        if (!x) continue;\n        if (!hasSouv && isSouvenirItem(x)) hasSouv = true;\n        const nm = x['Tên gọi'];\n        if (nm && !byName.has(nm)) byName.set(nm, x);\n        const w = x['Xuất xứ'] || 'DxD';\n        workCounts.set(w, (workCounts.get(w) || 0) + 1);\n      }\n      const works = [...workCounts.entries()].sort((a, b) => (a[0] === 'DxD' ? -1 : b[0] === 'DxD' ? 1 : b[1] - a[1]));\n      meta = { cat: shopState.cat, kinds, works, byName, hasSouv };\n      shopState.meta = meta;\n    }\n    const { kinds, works, hasSouv } = meta;\n    const matched = filteredCatalog();\n    const shown = matched.slice(0, shopState.limit);\n    const detailItem = shopState.detail ? (meta.byName.get(shopState.detail) || null) : null;\n    const tierTabs = [\n      ['all', 'Tất cả'],\n      ...RANK.map((t) => [t, `${t} · ${RATES[t] * MULT}`]),\n      ...(hasSouv ? [['souvenir', 'Kỷ niệm · 1']] : []),\n    ];\n    return `<div class=\"ga-sh-buy\">\n      <div class=\"ga-sh-tiers\">\n        ${tierTabs.map(([k, lb]) => {\n          const dt = k === 'souvenir' ? ' data-tier=\"Kỷ niệm\"' : (RANK.includes(k) ? ` data-tier=\"${k}\"` : '');\n          return `<button type=\"button\" class=\"jp-chip${shopState.tier === k ? ' on' : ''}\"${dt} data-shop-tier=\"${k}\"><span>${U.esc(lb)}</span></button>`;\n        }).join('')}\n      </div>\n      <div class=\"ga-sh-flt\">\n        <select data-shop-kind aria-label=\"Lọc theo phân loại\">\n          <option value=\"all\">Tất cả phân loại</option>\n          ${kinds.map((k) => `<option value=\"${U.esc(k)}\" ${shopState.kind === k ? 'selected' : ''}>${U.esc(k)}</option>`).join('')}\n        </select>\n        <select data-shop-work aria-label=\"Lọc theo xuất xứ\">\n          <option value=\"all\">Tất cả xuất xứ (${works.length} bộ)</option>\n          ${works.map(([w, cnt]) => `<option value=\"${U.esc(w)}\" ${shopState.work === w ? 'selected' : ''}>${U.esc(w)} (${cnt})</option>`).join('')}\n        </select>\n        <input type=\"search\" data-shop-q value=\"${U.esc(shopState.q)}\" placeholder=\"Tìm tên / tác phẩm / hiệu quả / giới hạn...\" aria-label=\"Tìm trong Cửa Hàng Vạn Giới\"/>\n      </div>\n      ${detailItem ? (() => {\n        const dp = priceOfItem(detailItem);\n        const ds = isSouvenirItem(detailItem);\n        const dt = normTier(detailItem['Phẩm cấp'] || detailItem['品阶']);\n        const dk = detailItem['Hạng mục'] || detailItem['Loại'] || detailItem['Điểm rơi'] || 'Kỳ trân';\n        return `<div class=\"ga-sh-dtl\" data-tier=\"${U.esc(ds ? 'Kỷ niệm' : dt)}\">\n          <div class=\"ga-sh-dtl-h\">\n            <span class=\"jp-rw-t\">${U.esc(ds ? 'Kỷ niệm' : 'Bậc ' + dt)}</span>\n            <b>${U.esc(detailItem['Tên gọi'])}</b>\n            <em>${U.esc(detailItem['Xuất xứ'] || 'DxD')} · ${U.esc(dk)} → ${U.esc(detailItem['Điểm rơi'] || 'Hành trang')}</em>\n            <button type=\"button\" class=\"jp-tone-btn\" data-shop-dtl-close>Đóng chi tiết</button>\n          </div>\n          <p>${U.esc(detailItem['Giải thích gốc'] || detailItem['Giải thích'] || 'Chưa có mô tả')}</p>\n          ${detailItem['Giới hạn'] ? `<p class=\"lim\">Giới hạn: ${U.esc(detailItem['Giới hạn'])}</p>` : ''}\n          <div class=\"ga-sh-dtl-f\">\n            <span>Giá đổi: <b>${dp}</b> Điểm Vạn Giới (hiện có ${pts} điểm)</span>\n            <button type=\"button\" class=\"jp-btn pri\" data-shop-buy=\"${U.esc(detailItem['Tên gọi'])}\" ${lock || pts < dp ? 'disabled' : ''}>${pts < dp ? `Thiếu ${dp - pts} điểm` : `Đổi ngay · -${dp} điểm`}</button>\n          </div>\n        </div>`;\n      })() : ''}\n      ${shown.length ? `<div class=\"ga-sh-grid\">\n        ${shown.map((x) => {\n          const p = priceOfItem(x);\n          const souv = isSouvenirItem(x);\n          const xt = normTier(x['Phẩm cấp'] || x['品阶']);\n          const kd = x['Hạng mục'] || x['Loại'] || x['Điểm rơi'] || 'Kỳ trân';\n          const rawDesc = x['Giải thích gốc'] || x['Giải thích'] || '';\n          return `<article class=\"ga-sh-it${shopState.detail === x['Tên gọi'] ? ' sel' : ''}\" data-tier=\"${U.esc(souv ? 'Kỷ niệm' : xt)}\" data-shop-inspect=\"${U.esc(x['Tên gọi'])}\">\n            <div class=\"ga-sh-it-h\">\n              <span class=\"jp-rw-t\">${U.esc(souv ? 'Kỷ niệm' : xt)}</span>\n              <b>${U.esc(x['Tên gọi'])}</b>\n              <span class=\"pr\">${p}<small>đ</small></span>\n            </div>\n            <div class=\"ga-sh-it-m\"><span>${U.esc(x['Xuất xứ'] || 'DxD')}</span><span>${U.esc(kd)} → ${U.esc(x['Điểm rơi'] || 'Hành trang')}</span></div>\n            <p>${U.esc(rawDesc)}</p>\n            ${x['Giới hạn'] ? `<p class=\"lim\">Hạn: ${U.esc(x['Giới hạn'])}</p>` : ''}\n            <div class=\"ga-sh-it-f\">\n              <button type=\"button\" class=\"jp-tone-btn\" data-shop-inspect=\"${U.esc(x['Tên gọi'])}\">Chi tiết</button>\n              <button type=\"button\" class=\"jp-tone-btn buy\" data-shop-buy=\"${U.esc(x['Tên gọi'])}\" ${lock || pts < p ? 'disabled' : ''}>Đổi</button>\n            </div>\n          </article>`;\n        }).join('')}\n      </div>` : '<p class=\"jp-none\">Không có kỳ trân nào khớp điều kiện lọc, thử từ khóa khác xem.</p>'}\n      <div class=\"ga-sh-more\">\n        <span>Khớp ${matched.length} kỳ trân (đang hiện ${shown.length})</span>\n        ${matched.length > shown.length ? `<button type=\"button\" class=\"jp-tone-btn\" data-shop-more>Tải thêm (còn ${matched.length - shown.length})</button>` : ''}\n      </div>\n    </div>`;\n  }\n  function shopSellBodyHtml(G, lock) {\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    let selCnt = 0, selPts = 0;\n    for (const c of choices) {\n      const take = shopState.sel.get(c.index) || 0;\n      if (take > 0) { selCnt += take; selPts += take * c.unitPts; }\n    }\n    const tierStats = RANK.map((t) => {\n      const rows = choices.filter((c) => !c.souvenir && c.grade === t);\n      if (!rows.length) return null;\n      const cnt = rows.reduce((s, c) => s + c.qty, 0);\n      const pts = rows.reduce((s, c) => s + c.qty * c.unitPts, 0);\n      const allOn = rows.every((c) => (shopState.sel.get(c.index) || 0) === c.qty);\n      return { t, cnt, pts, allOn };\n    }).filter(Boolean);\n    return `<div class=\"ga-sh-sell\">\n      <p class=\"ga-sh-rate\">Tỷ giá tức thì: Trắng 1 / Vàng 3 / Tím 10 / Đỏ 30 / Kim 100 / Thải 300 điểm · Quy đổi xong cộng ngay Điểm Vạn Giới không cần chờ sang lượt</p>\n      ${choices.length ? `\n        <div class=\"ga-sh-tiers\">\n          ${tierStats.map((g) => `<button type=\"button\" class=\"jp-chip${g.allOn ? ' on' : ''}\" data-tier=\"${g.t}\" data-cv-tier=\"${g.t}\"><span>${g.t} ×${g.cnt} (+${g.pts})</span></button>`).join('')}\n          <button type=\"button\" class=\"jp-tone-btn\" data-cv-all=\"1\">Chọn hết</button>\n          <button type=\"button\" class=\"jp-tone-btn\" data-cv-all=\"0\">Bỏ chọn</button>\n        </div>\n        <div class=\"ga-cv-list\">\n          ${choices.map((c) => {\n            const take = shopState.sel.get(c.index) || 0;\n            return `<div class=\"ga-cv-row${take > 0 ? ' on' : ''}\" data-cv-row=\"${c.index}\" data-tier=\"${U.esc(c.souvenir ? 'Kỷ niệm' : c.grade)}\">\n              <button type=\"button\" class=\"ga-cv-chk\" data-cv-tog=\"${c.index}\" aria-pressed=\"${String(take > 0)}\" ${lock ? 'disabled' : ''}>${take > 0 ? '✓' : ''}</button>\n              <span class=\"jp-rw-t\">${U.esc(c.souvenir ? 'Kỷ niệm' : c.grade)}</span>\n              <b class=\"nm\" data-cv-tog=\"${c.index}\">${U.esc(c.name)}${c.qty > 1 ? ` <small>×${c.qty}</small>` : ''}</b>\n              <span class=\"to\">→ ${U.esc(c.drop)}</span>\n              ${c.qty > 1 ? `<span class=\"ga-cv-qty\">\n                <button type=\"button\" data-cv-step=\"-1\" data-cv-idx=\"${c.index}\" ${lock || take <= 0 ? 'disabled' : ''}>-</button>\n                <b>${take}</b>\n                <button type=\"button\" data-cv-step=\"1\" data-cv-idx=\"${c.index}\" ${lock || take >= c.qty ? 'disabled' : ''}>+</button>\n              </span>` : ''}\n              <span class=\"pts\">+${(take || c.qty) * c.unitPts}<small>đ</small></span>\n            </div>`;\n          }).join('')}\n        </div>\n        <div class=\"ga-cv-act\">\n          <span data-cv-sum>Đã chọn <b>${selCnt}</b> món · Nhận ngay <b>+${selPts}</b> Điểm Vạn Giới</span>\n          <button type=\"button\" class=\"jp-btn pri\" data-cv-submit ${lock || !selCnt ? 'disabled' : ''}>Quy đổi thành Điểm Vạn Giới</button>\n        </div>\n      ` : '<p class=\"jp-none\">Chờ nhập sổ hiện chưa có phần thưởng nào có thể quy đổi (vật phẩm đã vào Hành trang vẫn có thể bán lấy điểm ở mục Thanh trạng thái → Hành trang → Quản lý hàng loạt).</p>'}\n    </div>`;\n  }\n  function syncSellDomInPlace(el, G, lock) {\n    if (!shopState.open || shopState.tab !== 'sell') return false;\n    const listEl = el.querySelector('.ga-cv-list');\n    if (!listEl) return false;\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    const rowNodes = listEl.querySelectorAll('[data-cv-row]');\n    if (rowNodes.length !== choices.length) return false;\n    let selCnt = 0, selPts = 0, allCnt = 0, allPts = 0;\n    for (const c of choices) {\n      const rowEl = listEl.querySelector(`[data-cv-row=\"${c.index}\"]`);\n      if (!rowEl) return false;\n      const take = shopState.sel.get(c.index) || 0;\n      allCnt += c.qty;\n      allPts += c.qty * c.unitPts;\n      if (take > 0) { selCnt += take; selPts += take * c.unitPts; }\n      rowEl.classList.toggle('on', take > 0);\n      const chk = rowEl.querySelector('.ga-cv-chk');\n      if (chk) {\n        chk.setAttribute('aria-pressed', String(take > 0));\n        chk.textContent = take > 0 ? '✓' : '';\n        chk.disabled = !!lock;\n      }\n      const qtyBox = rowEl.querySelector('.ga-cv-qty');\n      if (qtyBox) {\n        const dec = qtyBox.querySelector('[data-cv-step=\"-1\"]');\n        const inc = qtyBox.querySelector('[data-cv-step=\"1\"]');\n        const num = qtyBox.querySelector('b');\n        if (dec) dec.disabled = !!(lock || take <= 0);\n        if (inc) inc.disabled = !!(lock || take >= c.qty);\n        if (num) num.textContent = String(take);\n      }\n      const ptsEl = rowEl.querySelector('.pts');\n      if (ptsEl) ptsEl.innerHTML = `+${(take || c.qty) * c.unitPts}<small>đ</small>`;\n    }\n    el.querySelectorAll('[data-cv-tier]').forEach((btn) => {\n      const t = btn.dataset.cvTier;\n      const rows = choices.filter((x) => !x.souvenir && x.grade === t);\n      const allOn = rows.length > 0 && rows.every((x) => (shopState.sel.get(x.index) || 0) === x.qty);\n      btn.classList.toggle('on', allOn);\n    });\n    const sellTab = el.querySelector('[data-shop-tab=\"sell\"]');\n    if (sellTab) sellTab.textContent = `Quy đổi chờ nhập sổ${allCnt ? ` (${allCnt} món / +${allPts} đ)` : ''}`;\n    const sumEl = el.querySelector('[data-cv-sum]');\n    if (sumEl) sumEl.innerHTML = `Đã chọn <b>${selCnt}</b> món · Nhận ngay <b>+${selPts}</b> Điểm Vạn Giới`;\n    const subBtn = el.querySelector('[data-cv-submit]');\n    if (subBtn) subBtn.disabled = !!(lock || !selCnt);\n    return true;\n  }\n\n  function shopHtml(G, lock) {\n    const C = G['Quay thưởng'];\n    const pts = Math.max(0, Number(C['Điểm Vạn Giới']) || 0);\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    const allCnt = choices.reduce((s, c) => s + c.qty, 0);\n    const allPts = choices.reduce((s, c) => s + c.qty * c.unitPts, 0);\n    return `<section class=\"jp-sec ga-shop\" data-part=\"shop\">\n      <h5 class=\"jp-st\">Cửa Hàng Vạn Giới<em>Điểm tức thì · Đổi hơn 3.900 kỳ trân chư thiên</em></h5>\n      <div class=\"ga-sh-bar\">\n        <div class=\"jp-seg\">\n          <button type=\"button\" data-shop-tab=\"buy\" aria-pressed=\"${String(shopState.open && shopState.tab === 'buy')}\">Đổi kỳ trân</button>\n          <button type=\"button\" data-shop-tab=\"sell\" aria-pressed=\"${String(shopState.open && shopState.tab === 'sell')}\">Quy đổi chờ nhập sổ${allCnt ? ` (${allCnt} món / +${allPts} đ)` : ''}</button>\n        </div>\n        <span class=\"ga-sh-bal\">Điểm Vạn Giới <b data-k=\"shop-pts\">${pts}</b><small>điểm</small></span>\n        ${shopState.open ? '<button type=\"button\" class=\"jp-tone-btn\" data-shop-close>Thu gọn</button>' : ''}\n      </div>\n      ${shopState.open ? (shopState.tab === 'sell' ? shopSellBodyHtml(G, lock) : shopBuyBodyHtml(C, lock)) : ''}\n    </section>`;\n  }\n  async function ensureShopCatalog(el, stateRef, kit, rerenderShop) {\n    if (Array.isArray(shopState.cat) || shopState.loading) return;\n    shopState.loading = true;\n    if (typeof rerenderShop === 'function') rerenderShop();\n    else U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n    try {\n      const cat = BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.catalog === 'function' ? await BRIDGE.extra.catalog() : [];\n      shopState.cat = Array.isArray(cat) ? cat : [];\n    } catch (_) { shopState.cat = []; }\n    finally {\n      shopState.loading = false;\n      if (el.isConnected) {\n        if (typeof rerenderShop === 'function') rerenderShop();\n        else U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n      }\n    }\n  }\n\n  let eggSel = { choice: 'Siêu Thần Thần Khí', soul: '', luck: '' };\n\n  function altar(C, lock) {\n    let a = 0;\n    const segs = ODDS.map(([t, p]) => {\n      const da = Math.max(p, 1.6) / 100 * Math.PI * 2;\n      const s = `<path class=\"sg\" data-tier=\"${t}\" d=\"${arc(92, a + 0.01, a + da - 0.01)}\" style=\"stroke:${TC[t]}\"/>`;\n      a += da;\n      return s;\n    }).join('');\n    const toRed = Number(C['Còn đến bảo hiểm Đỏ'] != null ? C['Còn đến bảo hiểm Đỏ'] : 20);\n    const toGold = Number(C['Còn đến bảo hiểm Kim'] != null ? C['Còn đến bảo hiểm Kim'] : 60);\n    const noRb = Number(C['Chưa ra Thải'] || 0);\n    const tk = Number(C['Vé'] || 0);\n    const cum = Number(C['Tích lũy'] || 0);\n    const red = Math.max(0, Math.min(1, (20 - toRed) / 20));\n    const gold = Math.max(0, Math.min(1, (60 - toGold) / 60));\n    const ringR = 66, ringG = 76;\n    const bonus = noRb >= 120 ? (noRb - 119) * 0.5 : 0;\n    const rbPct = Math.min(100, 0.5 + bonus).toFixed(2);\n    return `<section class=\"jp-sec ga-top\" data-part=\"altar\">\n      <div class=\"ga-wheel\">\n        <svg viewBox=\"-110 -110 220 220\" aria-hidden=\"true\">\n          <g class=\"ga-seg\">${segs}</g>\n          <circle r=\"${ringG}\" class=\"tr\"/><path class=\"pg gold\" d=\"${arc(ringG, 0, Math.max(0.001, gold) * Math.PI * 2 - 0.0001)}\"/>\n          <circle r=\"${ringR}\" class=\"tr\"/><path class=\"pg red\" d=\"${arc(ringR, 0, Math.max(0.001, red) * Math.PI * 2 - 0.0001)}\"/>\n          <g class=\"ga-tick\">${Array.from({ length: 60 }, (_, i) => `<path d=\"M0-${i % 5 ? 52 : 50}V-55\" transform=\"rotate(${i * 6})\"/>`).join('')}</g>\n        </svg>\n        <div class=\"ga-core\"><b data-k=\"tk\">${tk}</b><span>vé quay</span></div>\n      </div>\n      <div class=\"ga-side\">\n        <div class=\"ga-pity\" data-c=\"red\"><i></i><b>${toRed}</b><span>lượt nữa chắc chắn ra bậc Đỏ</span><em style=\"--p:${(red * 100).toFixed(0)}%\"></em></div>\n        <div class=\"ga-pity\" data-c=\"gold\"><i></i><b>${toGold}</b><span>lượt nữa chắc chắn ra bậc Kim</span><em style=\"--p:${(gold * 100).toFixed(0)}%\"></em></div>\n        <div class=\"ga-pity\" data-c=\"rb\"><i></i><b>${noRb}</b><span>lượt chưa ra Thải · Tỷ lệ Thải ${rbPct}%${noRb < 120 ? ' (tăng từ lượt 120)' : ''}</span></div>\n        <div class=\"ga-go\">\n          <button type=\"button\" class=\"jp-btn\" data-n=\"1\" ${lock || tk < 1 ? 'disabled' : ''}>Quay đơn<small>1 vé</small></button>\n          <button type=\"button\" class=\"jp-btn pri\" data-n=\"10\" ${lock || tk < 10 ? 'disabled' : ''}>Quay 10 lần<small>10 vé</small></button>\n          <button type=\"button\" class=\"jp-btn\" data-n=\"50\" ${lock || tk < 50 ? 'disabled' : ''}>Quay 50 lần<small>50 vé</small></button>\n        </div>\n        <p class=\"ga-free\">Mỗi ngày giới ngoại trôi qua tự bù 1 vé miễn phí (tính đủ cả nhảy thời gian) · Tổng cộng ${cum} lượt${C['Đã ra trứng phục sinh'] ? ' · Đã gặp trứng phục sinh' : ''}</p>\n      </div>\n    </section>`;\n  }\n\n  function eggHtml(S, C, lock) {\n    if (!C || !C['Chờ chọn trứng phục sinh']) return '<section class=\"jp-sec ga-egg\" data-part=\"egg\" hidden></section>';\n    const greet = (BRIDGE && BRIDGE.data && BRIDGE.data.eggGreet) || 'Lại đang cày thẻ à? Có ăn uống nghỉ ngơi đàng hoàng chưa đó? Tác giả lén tặng ngươi món quà nhỏ bốn chọn một nè!';\n    const hero = S && S['Nhân vật chính'];\n    const souls = hero && hero['Thần Khí'] && typeof hero['Thần Khí'] === 'object' ? Object.keys(hero['Thần Khí']) : [];\n    if (!eggSel.soul || !souls.includes(eggSel.soul)) eggSel.soul = souls[0] || '';\n    const rbs = BRIDGE && BRIDGE.data && typeof BRIDGE.data.rainbowTraits === 'function' ? BRIDGE.data.rainbowTraits(S) : [];\n    if (!eggSel.luck || !rbs.some((x) => x['Tên gọi'] === eggSel.luck)) eggSel.luck = (rbs[0] && rbs[0]['Tên gọi']) || '';\n    const curRb = rbs.find((x) => x['Tên gọi'] === eggSel.luck) || null;\n    const opts = [\n      { k: 'Siêu Thần Thần Khí', t: 'Thần Khí thăng thẳng Siêu Thần cấp', d: souls.length ? 'Lột xác trực tiếp Thần Khí chỉ định lên Siêu Thần cấp (giữ nguyên Ấn thức tỉnh)' : 'Ban tặng bản nguyên Siêu Thần cho Thần Khí chủ đạo hoặc huyết mạch cốt lõi' },\n      { k: 'Ấn thức tỉnh Cổ Long Vương 100 vạn năm', t: 'Ấn thức tỉnh Cổ Long Vương 100 vạn năm', d: 'Bỏ qua giới hạn chịu đựng nhận Ấn thức tỉnh Cổ Long Vương cam kim trăm vạn năm (4 Thức kỹ)' },\n      { k: 'Quân Cờ Ác Quỷ Cổ Long Vương 100 vạn năm', t: 'Quân Cờ Ác Quỷ Cổ Long Vương 100 vạn năm', d: 'Dung hợp vô tổn Ngoại Phụ hoặc vị trí trống Quân Cờ Ác Quỷ Cổ Long Vương trăm vạn năm' },\n      { k: 'Tự chọn Khí vận bậc Thải', t: 'Tự chọn từ khóa Khí vận bậc Thải', d: rbs.length ? 'Tùy chọn một mệnh cách bậc Thải từ kho Khí vận nhập thẳng vào mệnh' : 'Hiện đã đủ giới hạn bậc Thải hoặc không còn từ khóa khả dụng' },\n    ];\n    return `<section class=\"jp-sec ga-egg\" data-part=\"egg\">\n      <div class=\"ga-egg-hd\"><span class=\"ga-egg-tag\">Trứng phục sinh · Tác giả giáng lâm</span><h4>Ánh Nhìn Của Tác Giả</h4></div>\n      <p class=\"ga-egg-msg\">\"${U.esc(greet)}\"</p>\n      <div class=\"ga-egg-grid\">\n        ${opts.map((o) => `<button type=\"button\" class=\"ga-egg-opt${eggSel.choice === o.k ? ' on' : ''}\" data-egg-choice=\"${U.esc(o.k)}\" ${lock || (o.k === 'Tự chọn Khí vận bậc Thải' && !rbs.length) ? 'disabled' : ''}>\n          <b>${U.esc(o.t)}</b><span>${U.esc(o.d)}</span>\n        </button>`).join('')}\n      </div>\n      ${eggSel.choice === 'Siêu Thần Thần Khí' && souls.length > 1 ? `<div class=\"ga-egg-sub\"><span>Chọn Thần Khí thăng cấp:</span><div class=\"jp-seg\">${souls.map((sn) => `<button type=\"button\" data-egg-soul=\"${U.esc(sn)}\" aria-pressed=\"${String(eggSel.soul === sn)}\">${U.esc(sn)}</button>`).join('')}</div></div>` : ''}\n      ${eggSel.choice === 'Tự chọn Khí vận bậc Thải' && rbs.length ? `<div class=\"ga-egg-sub\"><span>Chọn từ khóa bậc Thải:</span><select class=\"ga-egg-sel\" data-egg-luck>${rbs.map((x) => `<option value=\"${U.esc(x['Tên gọi'])}\" ${eggSel.luck === x['Tên gọi'] ? 'selected' : ''}>${U.esc(x['Tên gọi'])} (${U.esc(x['Hạng mục'])}) — ${U.esc(x['Giới thiệu'])}</option>`).join('')}</select>${curRb ? `<p class=\"ga-egg-eff\">${U.esc(curRb['Hiệu quả'])}</p>` : ''}</div>` : ''}\n      <div class=\"ga-egg-act\"><button type=\"button\" class=\"jp-btn pri\" data-egg-confirm ${lock ? 'disabled' : ''}>Nhận tấm lòng này của tác giả (4 chọn 1)</button></div>\n    </section>`;\n  }\n\n  function cardsHtml(out, flipped) {\n    return out.map((x, i) => {\n      const tier = normTier(x['Phẩm cấp'] || x['品阶']);\n      const name = x['Tên gọi'] || x['名称'] || '';\n      const src = x['Xuất xứ'] || x['出处'] || 'DxD';\n      const drop = x['Điểm rơi'] || x['落点'] || '';\n      const isEgg = !!x['Trứng phục sinh'];\n      const cross = src && src !== 'DxD' && src !== 'Tác giả' && src !== '斗罗';\n      const isLuck = drop === 'Khí vận' || drop === '气运';\n      return `<div class=\"ga-card${flipped ? ' flip' : ''}${isEgg ? ' egg' : ''}\" data-tier=\"${U.esc(tier)}\" style=\"--i:${i};--tc:${TC[tier] || '#F4F1EA'}\"><div class=\"in\">\n        <div class=\"b\" aria-hidden=\"true\"><i></i></div>\n        <div class=\"f\"><span class=\"t\">${U.esc(isEgg ? 'Trứng' : tier)}</span><b>${U.esc(name)}</b>${isEgg ? '<em>Trứng · Tác giả</em>' : cross ? `<em>${U.esc(src)}</em>` : ''}${isLuck ? '<em class=\"qy\">Từ khóa Khí vận</em>' : ''}</div>\n      </div></div>`;\n    }).join('');\n  }\n\n  function stageHtml(C) {\n    const hit = lastDraw && lastDraw.total === C['Tích lũy'] ? lastDraw : null;\n    if (!hit) {\n      return '<section class=\"jp-sec ga-stage\" data-part=\"stage\" hidden><div class=\"ga-pillars\"></div><div class=\"ga-cards\"></div><p class=\"ga-sum\"></p></section>';\n    }\n    const autoNote = hit.autoCount ? ` (trong đó ${hit.autoCount} vật tư thường quy đã tự nhập thẳng vào túi, phần còn lại vào Chờ nhập sổ)` : ' · Đã đưa hết vào Chờ nhập sổ';\n    return `<section class=\"jp-sec ga-stage done\" data-part=\"stage\" data-best=\"${U.esc(hit.best)}\" data-n=\"${hit.n}\">\n      <div class=\"ga-pillars\"></div>\n      <div class=\"ga-cards\">${cardsHtml(hit.out, true)}</div>\n      <p class=\"ga-sum\">Lần này: ${U.esc(hit.tally)}${U.esc(autoNote)}</p>\n    </section>`;\n  }\n\n  function odds() {\n    return `<section class=\"jp-sec ga-odds\"><details><summary class=\"jp-st\">Xác suất & bảo hiểm<em>Nhấn để mở · 3.919 kỳ trân DxD · Tam Thiếu · Tiên/Kiếm hiệp · Anime · Fantasy & Game</em></summary>\n      <ul class=\"ga-od\">${ODDS.slice().reverse().map(([t, p]) => `<li data-tier=\"${t}\"><i></i><b>Bậc ${t}</b><span>${p}%</span><em style=\"--w:${(Math.max(p, 0.8) / 42 * 100).toFixed(1)}%\"></em></li>`).join('')}</ul>\n      <p class=\"jp-none\">20 lượt chưa ra Đỏ trở lên thì lượt thứ 20 chắc chắn ra Đỏ; 60 lượt chưa ra Kim trở lên thì lượt thứ 60 chắc chắn ra Kim; sau 120 lượt chưa ra Thải mỗi lượt tăng +0.5% tỷ lệ Thải. Kho 3.919 món (561 DxD, 56 Đường Gia Tam Thiếu, 907 Tiên/Kiếm hiệp/Huyền huyễn/Thần thoại, 195 Vô hạn lưu/Quỷ bí/Võng du, 141 Quốc mạn, 1.153 Anime/Manga/LN, 26 Manhwa, 83 Fantasy Tây phương & 797 Game/D&D): món đã rút được giảm trọng số ưu tiên ra đồ mới, quay nhiều tự phân tán xuất xứ & hạng mục, vượt 12 mục vật tư thường quy sẽ tự nhập thẳng 100% không mất đồ. Từ bậc Tím trở lên có 10% chuyển thành Khí vận đồng bậc; có tỷ lệ cực thấp kích hoạt trứng phục sinh «Ánh Nhìn Của Tác Giả» một lần mỗi ván.</p>\n    </details></section>`;\n  }\n\n  function recent(C) {\n    const list = Array.isArray(C['Gần đây']) ? C['Gần đây'] : [];\n    const unlocked = Array.isArray(C['Đã ra']) ? C['Đã ra'].length : 0;\n    return `<section class=\"jp-sec\" data-part=\"recent\"><h5 class=\"jp-st\">Kết quả gần đây<em>Tối đa 50 mục · Đã mở khóa ${unlocked} loại</em></h5>\n      ${list.length ? `<ol class=\"ga-rc\">${list.slice(0, 15).map((r) => {\n        const tier = normTier(r['Phẩm cấp'] || r['品阶']);\n        return `<li data-tier=\"${U.esc(tier)}\"><i></i><b>${U.esc(r['Tên gọi'] || r['名称'])}</b><time>${U.short(r['Ngày tháng'] || r['日期'])}</time></li>`;\n      }).join('')}</ol>` : '<p class=\"jp-none\">Chưa quay lần nào.</p>'}</section>`;\n  }\n\n  function say(G) {\n    const C = G['Quay thưởng'] || {};\n    const c = (G['Khẩu vị'] && G['Khẩu vị']['Xưng hô']) || 'Ký chủ';\n    if (C['Chờ chọn trứng phục sinh']) return `${c}, kích hoạt trứng phục sinh «Ánh Nhìn Của Tác Giả» rồi! Mau chọn một món quà ở bảng phía trên nhé.`;\n    const toRed = Number(C['Còn đến bảo hiểm Đỏ'] != null ? C['Còn đến bảo hiểm Đỏ'] : 20);\n    if (toRed <= 3) return `${c}, còn tối đa ${toRed} lượt nữa chắc chắn ra bậc Đỏ.`;\n    return `${c} hiện có ${C['Vé'] || 0} vé quay thưởng, chọn quay đơn, quay 10 lần hay quay 50 lần?`;\n  }\n\n  let busy = false;\n  async function draw(el, stateRef, kit, n, rerenderShop) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    const prevS = stateRef.cur;\n    const prevList = Array.isArray(prevS && prevS['Bàn tay vàng'] && prevS['Bàn tay vàng']['Chờ nhập sổ']) ? prevS['Bàn tay vàng']['Chờ nhập sổ'].slice() : [];\n    const btns = [...el.querySelectorAll('.ga-go [data-n]')];\n    btns.forEach((b) => { b.disabled = true; });\n    try {\n      const r = await U.act('Quay thưởng', { n }, { deferRefresh: true });\n      if (!r || !r.ok) {\n        U.toast(el, (r && r.why) || 'Quay thưởng thất bại');\n        busy = false;\n        const tkNow = ((U.gfOf(stateRef.cur) || {})['Quay thưởng'] || {})['Vé'] || 0;\n        btns.forEach((b) => { b.disabled = tkNow < Number(b.dataset.n); });\n        return;\n      }\n      const nextS = r.stat || stateRef.cur;\n      stateRef.cur = nextS;\n      const nextG = U.gfOf(nextS);\n      if (typeof el._syncSharedG === 'function') el._syncSharedG(nextG);\n      if (r.autoSettledCount > 0 && shopState.sel.size > 0 && Array.isArray(nextG && nextG['Chờ nhập sổ'])) {\n        const wanted = [...shopState.sel.entries()].map(([k, qty]) => ({ item: prevList[k], qty })).filter((w) => w.item);\n        const nextSel = new Map();\n        const used = new Set();\n        for (const w of wanted) {\n          const wName = w.item['Tên gọi'] || w.item['名称'];\n          const wDrop = w.item['Điểm rơi'] || w.item['落点'] || 'Khác';\n          const wTier = normTier(w.item['Phẩm cấp'] || w.item['品阶']);\n          const hitIdx = nextG['Chờ nhập sổ'].findIndex((it, idx) => !used.has(idx) && it && it['Trạng thái'] === 'Chờ nhập sổ' && (it['Tên gọi'] || it['名称']) === wName && (it['Điểm rơi'] || it['落点'] || 'Khác') === wDrop && normTier(it['Phẩm cấp'] || it['品阶']) === wTier);\n          if (hitIdx >= 0) {\n            used.add(hitIdx);\n            const maxQ = Math.max(1, Number(nextG['Chờ nhập sổ'][hitIdx]['Số lượng']) || 1);\n            nextSel.set(hitIdx, Math.min(w.qty, maxQ));\n          }\n        }\n        shopState.sel = nextSel;\n      }\n      const out = r.out || [];\n      const best = out.reduce((m, x) => {\n        const xt = normTier(x['Phẩm cấp'] || x['品阶']);\n        return RANK.indexOf(xt) > RANK.indexOf(m) ? xt : m;\n      }, 'Trắng');\n      const tally = RANK.slice().reverse()\n        .map((t) => [t, out.filter((x) => normTier(x['Phẩm cấp'] || x['品阶']) === t).length])\n        .filter(([, k]) => k)\n        .map(([t, k]) => `${t}×${k}`).join('  ');\n      lastDraw = { total: nextG['Quay thưởng']['Tích lũy'], n, best, out, tally, autoCount: r.autoSettledCount || 0 };\n\n      const applySummaryDom = () => {\n        if (!el.isConnected) return;\n        const curS2 = stateRef.cur;\n        const curG2 = U.gfOf(curS2);\n        if (!curG2) return;\n        const autoNote = r.autoSettledCount ? ` (trong đó ${r.autoSettledCount} vật tư thường quy đã tự nhập thẳng vào túi, phần còn lại vào Chờ nhập sổ)` : ' · Đã đưa hết vào Chờ nhập sổ';\n        const stEl = el.querySelector('.ga-stage');\n        if (stEl) stEl.querySelector('.ga-sum').textContent = `Lần này: ${tally}${autoNote}`;\n        const lim = el._dlLedgerLimit != null ? el._dlLedgerLimit : 30;\n        U.swap(el, 'altar', altar(curG2['Quay thưởng'], U.disabled(kit)));\n        U.swap(el, 'egg', eggHtml(curS2, curG2['Quay thưởng'], U.disabled(kit)));\n        if (typeof rerenderShop === 'function') rerenderShop();\n        else U.swap(el, 'shop', shopHtml(curG2, U.disabled(kit)));\n        U.swap(el, 'recent', recent(curG2['Quay thưởng']));\n        U.swap(el, 'ledger', U.ledger(curG2, Math.min(out.length, 10), lim));\n        U.roll(el.querySelector('[data-k=\"tk2\"]'), curG2['Quay thưởng']['Vé'] || 0, kit);\n        U.roll(el.querySelector('[data-k=\"wjpt\"]'), curG2['Quay thưởng']['Điểm Vạn Giới'] || 0, kit);\n        const call = (curG2['Khẩu vị'] && curG2['Khẩu vị']['Xưng hô']) || 'Ký chủ';\n        const line = r.egg\n          ? `${call}, trúng trứng phục sinh «Ánh Nhìn Của Tác Giả» rồi! Mau lên bảng phía trên chọn 1 trong 4 món quà nhé!`\n          : RANK.indexOf(best) >= 4\n            ? `${call}, nổ bậc ${best} rồi! Toàn bộ phần thưởng đã thu xếp ổn thỏa.`\n            : RANK.indexOf(best) >= 3\n              ? `Hồng quang lóe sáng, ${call} vận khí rất tốt.`\n              : 'Kết quả đã thu xếp xong xuôi, lượt sau sẽ rực rỡ hơn.';\n        U.typeIn(el.querySelector('.jp-say'), line, kit);\n      };\n\n      if (U.still(kit)) {\n        busy = false;\n        U.swap(el, 'stage', stageHtml(nextG['Quay thưởng']));\n        applySummaryDom();\n        U.syncBar({ keepPage: true, stat: stateRef.cur, floor: r.floor });\n        return;\n      }\n\n      const st = el.querySelector('.ga-stage');\n      st.hidden = false;\n      st.dataset.best = best;\n      st.dataset.n = String(n);\n      st.classList.remove('go', 'done');\n      const pil = st.querySelector('.ga-pillars');\n      const cards = st.querySelector('.ga-cards');\n      pil.innerHTML = out.slice(0, 10).map((x, i) => {\n        const xt = normTier(x['Phẩm cấp'] || x['品阶']);\n        return `<i data-tier=\"${U.esc(xt)}\" style=\"--i:${i};--tc:${TC[xt] || '#F4F1EA'}\"></i>`;\n      }).join('');\n      cards.innerHTML = cardsHtml(out, false);\n      st.querySelector('.ga-sum').textContent = '';\n      if (st.scrollIntoView) st.scrollIntoView({ block: 'nearest' });\n\n      const flashCard = (c, x, sparks) => {\n        if (!el.isConnected || !c || !c.isConnected) return;\n        const xt = normTier(x['Phẩm cấp'] || x['品阶']);\n        const cols = (xt === 'Thải' || x['Trứng phục sinh']) ? ['#FF6B8B', '#FFB84D', '#5CE6A0', '#4DC9FF', '#C97BFF'] : ['#FFAE34', '#FFD98E', '#fff'];\n        const fire = () => {\n          if (!el.isConnected || !c.isConnected) return;\n          const hRect = el.getBoundingClientRect(), bRect = c.getBoundingClientRect();\n          U.burst(el, bRect.left - hRect.left + bRect.width / 2, bRect.top - hRect.top + bRect.height / 2, cols, kit, sparks, 95);\n          el.classList.remove('ga-flash');\n          if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { if (el.isConnected) el.classList.add('ga-flash'); });\n          else el.classList.add('ga-flash');\n        };\n        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(fire);\n        else fire();\n      };\n\n      if (typeof requestAnimationFrame === 'function') {\n        requestAnimationFrame(() => { if (el.isConnected) st.classList.add('go'); });\n      } else {\n        st.classList.add('go');\n      }\n\n      let finishAt = 0;\n      if (n > 10) {\n        const cols = 5;\n        const rows = Math.ceil(out.length / cols);\n        const lead = 220;\n        const rowStep = 65;\n        let hitIdx = out.findIndex((x) => normTier(x['Phẩm cấp'] || x['品阶']) === 'Thải' || x['Trứng phục sinh']);\n        if (hitIdx < 0) hitIdx = out.findIndex((x) => RANK.indexOf(normTier(x['Phẩm cấp'] || x['品阶'])) >= 4);\n        for (let rIdx = 0; rIdx < rows; rIdx += 1) {\n          const start = rIdx * cols;\n          const end = Math.min(out.length, start + cols);\n          setTimeout(() => {\n            if (!el.isConnected) return;\n            for (let k = start; k < end; k += 1) {\n              const c = cards.children[k];\n              if (c) c.classList.add('flip');\n            }\n            if (hitIdx >= start && hitIdx < end) flashCard(cards.children[hitIdx], out[hitIdx], 12);\n          }, lead + rIdx * rowStep);\n        }\n        finishAt = lead + Math.max(0, rows - 1) * rowStep + 340;\n      } else {\n        const lead = n > 1 ? 340 : 220;\n        const step = n > 1 ? 95 : 0;\n        let burstCount = 0;\n        out.forEach((x, i) => setTimeout(() => {\n          if (!el.isConnected) return;\n          const c = cards.children[i];\n          if (!c) return;\n          c.classList.add('flip');\n          const xt = normTier(x['Phẩm cấp'] || x['品阶']);\n          if ((RANK.indexOf(xt) >= 4 || x['Trứng phục sinh']) && burstCount < 2) {\n            burstCount += 1;\n            flashCard(c, x, 20);\n          }\n        }, lead + i * step));\n        finishAt = lead + Math.max(0, out.length - 1) * step + 440;\n      }\n\n      setTimeout(() => {\n        busy = false;\n        if (el.isConnected) {\n          pil.innerHTML = '';\n          st.classList.add('done');\n          applySummaryDom();\n        }\n        U.syncBar({ keepPage: true, stat: stateRef.cur, floor: r.floor });\n      }, finishAt);\n    } catch (e) {\n      busy = false;\n      U.toast(el, 'Quay thưởng gặp lỗi: ' + ((e && e.message) || e));\n    }\n  }\n\n  async function confirmEgg(el, stateRef, kit, rerenderShop) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    try {\n      const target = eggSel.choice === 'Siêu Thần Thần Khí' ? eggSel.soul : eggSel.choice === 'Tự chọn Khí vận bậc Thải' ? eggSel.luck : '';\n      const r = await U.act('Chọn trứng phục sinh', { \"Lựa chọn\": eggSel.choice, \"Mục tiêu\": target }, { deferRefresh: true });\n      if (!r || !r.ok) {\n        U.toast(el, (r && r.why) || 'Nhận quà trứng phục sinh thất bại');\n        return;\n      }\n      if (r.stat) {\n        stateRef.cur = r.stat;\n        const nextG = U.gfOf(stateRef.cur);\n        if (typeof el._syncSharedG === 'function') el._syncSharedG(nextG);\n        if (nextG) {\n          const lim = el._dlLedgerLimit != null ? el._dlLedgerLimit : 30;\n          U.swap(el, 'egg', eggHtml(stateRef.cur, nextG['Quay thưởng'], U.disabled(kit)));\n          if (typeof rerenderShop === 'function') rerenderShop();\n          else U.swap(el, 'shop', shopHtml(nextG, U.disabled(kit)));\n          U.swap(el, 'recent', recent(nextG['Quay thưởng']));\n          U.swap(el, 'ledger', U.ledger(nextG, 1, lim));\n        }\n      }\n      const got = r['Phần thưởng'] && r['Phần thưởng']['Tên gọi'] ? r['Phần thưởng']['Tên gọi'] : eggSel.choice;\n      U.toast(el, `Đã nhận «${got}»! Nhớ ăn uống nghỉ ngơi đầy đủ nhé`);\n      U.syncBar({ keepPage: true, stat: stateRef.cur, floor: r.floor });\n    } finally {\n      busy = false;\n    }\n  }\n\n  function page(S, kit) {\n    const stateRef = { cur: S };\n    let hadLiveGacha = false;\n    try {\n      const prev = typeof document !== 'undefined' && document.querySelector ? document.querySelector('#dl-root .jp[data-sys=\"gacha\"]') : null;\n      if (prev) {\n        hadLiveGacha = true;\n        const prevSell = prev.querySelector('.ga-cv-list');\n        if (prevSell) shopState.sellScroll = prevSell.scrollTop;\n        const prevBuy = prev.querySelector('.ga-sh-grid');\n        if (prevBuy) shopState.buyScroll = prevBuy.scrollTop;\n      }\n    } catch (_) { /* ignore */ }\n    const G0 = U.gfOf(stateRef.cur), C0 = G0 && G0['Quay thưởng'];\n    if (!G0 || !C0) return U.frag('<div class=\"jp\" data-sys=\"gacha\"><p class=\"jp-none\">Tầng hiện tại không có dữ liệu Quay Thưởng.</p></div>');\n    const lock = U.disabled(kit);\n    const m = U.motionOf(kit);\n    let ledgerLimit = 30;\n    const el = U.frag(`<div class=\"jp${hadLiveGacha ? '' : ' jp-in'}\" data-sys=\"gacha\" data-motion=\"${m}\">\n      <div class=\"ga-bg\" aria-hidden=\"true\"></div>\n      ${U.lockBanner(lock)}\n      ${U.head(G0, { mark, stats: [{ k: 'tk2', v: C0['Vé'] || 0, u: 'vé', label: 'Vé quay' }, { k: 'wjpt', v: C0['Điểm Vạn Giới'] || 0, u: 'điểm', label: 'Điểm Vạn Giới' }] }, kit)}\n      ${eggHtml(stateRef.cur, C0, lock)}\n      ${altar(C0, lock)}\n      ${stageHtml(C0)}\n      ${shopHtml(G0, lock)}\n      ${odds()}\n      ${recent(C0)}\n      ${U.tasks(G0, stateRef.cur, kit)}\n      ${U.ledger(G0, 0, ledgerLimit)}\n      ${U.caveat()}\n    </div>`);\n    el._dlLedgerLimit = ledgerLimit;\n    const syncState = (nextS) => {\n      if (!nextS) return;\n      stateRef.cur = nextS;\n      if (typeof el._syncSharedG === 'function') el._syncSharedG(U.gfOf(nextS));\n    };\n    el._dlSetStat = syncState;\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)));\n    U.bindToneEditor(el, G0, kit);\n    const restoreShopScroll = () => {\n      const nuSell = el.querySelector('.ga-cv-list');\n      if (nuSell && shopState.sellScroll > 0) nuSell.scrollTop = shopState.sellScroll;\n      const nuBuy = el.querySelector('.ga-sh-grid');\n      if (nuBuy && shopState.buyScroll > 0) nuBuy.scrollTop = shopState.buyScroll;\n    };\n    restoreShopScroll();\n    setTimeout(restoreShopScroll, 0);\n    el.addEventListener('scroll', (e) => {\n      const t = e && e.target;\n      if (!t || !t.classList) return;\n      if (t.classList.contains('ga-cv-list')) shopState.sellScroll = t.scrollTop;\n      else if (t.classList.contains('ga-sh-grid')) shopState.buyScroll = t.scrollTop;\n    }, true);\n    const rerenderShop = (keepFocusSelector) => {\n      const prevCv = el.querySelector('.ga-cv-list');\n      if (prevCv) shopState.sellScroll = prevCv.scrollTop;\n      const prevSh = el.querySelector('.ga-sh-grid');\n      if (prevSh) shopState.buyScroll = prevSh.scrollTop;\n      const hostScroll = el.closest ? el.closest('.dl-body') : null;\n      const hostTop = hostScroll ? hostScroll.scrollTop : null;\n      let caret = null;\n      if (keepFocusSelector) { const inp = el.querySelector(keepFocusSelector); if (inp) caret = [inp.selectionStart, inp.selectionEnd]; }\n      U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n      restoreShopScroll();\n      if (keepFocusSelector) {\n        const inp = el.querySelector(keepFocusSelector);\n        if (inp) {\n          try { inp.focus({ preventScroll: true }); } catch (_) { inp.focus(); }\n          if (caret && caret[0] != null) try { inp.setSelectionRange(caret[0], caret[1]); } catch (_) {}\n        }\n      }\n      if (hostScroll && hostTop != null && hostScroll.scrollTop !== hostTop) hostScroll.scrollTop = hostTop;\n    };\n    el._onStatUpdate = (nextS, meta) => {\n      if (!nextS) return;\n      const prevG = U.gfOf(stateRef.cur);\n      syncState(nextS);\n      if (meta && meta.action === 'Bỏ qua chờ nhập sổ') {\n        let cutIdx = Number.isInteger(meta.idx) ? meta.idx : -1;\n        const prevList = Array.isArray(prevG && prevG['Chờ nhập sổ']) ? prevG['Chờ nhập sổ'] : [];\n        const wantName = typeof meta['Tên gọi'] === 'string' ? meta['Tên gọi'].trim() : '';\n        if (!(cutIdx >= 0 && cutIdx < prevList.length && prevList[cutIdx] && prevList[cutIdx]['Trạng thái'] === 'Chờ nhập sổ' && (!wantName || (prevList[cutIdx]['Tên gọi'] || prevList[cutIdx]['名称']) === wantName))) {\n          cutIdx = -1;\n          if (wantName) {\n            for (let i = prevList.length - 1; i >= 0; i -= 1) {\n              const it = prevList[i];\n              if (it && it['Trạng thái'] === 'Chờ nhập sổ' && (it['Tên gọi'] || it['名称']) === wantName) { cutIdx = i; break; }\n            }\n          }\n        }\n        if (cutIdx >= 0 && shopState.sel.size > 0) {\n          const nextSel = new Map();\n          for (const [k, v] of shopState.sel.entries()) {\n            if (k < cutIdx) nextSel.set(k, v);\n            else if (k > cutIdx) nextSel.set(k - 1, v);\n          }\n          shopState.sel = nextSel;\n        }\n        rerenderShop();\n      }\n    };\n    if (shopState.open && shopState.tab === 'buy' && !Array.isArray(shopState.cat)) ensureShopCatalog(el, stateRef, kit, rerenderShop);\n    el.addEventListener('click', async (e) => {\n      const G = U.gfOf(stateRef.cur);\n      const b = e.target.closest('.ga-go [data-n]');\n      if (b && !b.disabled) { draw(el, stateRef, kit, Number(b.dataset.n), rerenderShop); return; }\n      if (e.target.closest('[data-ledger-more]')) {\n        ledgerLimit += 30;\n        el._dlLedgerLimit = ledgerLimit;\n        U.swap(el, 'ledger', U.ledger(U.gfOf(stateRef.cur), 0, ledgerLimit));\n        return;\n      }\n      if (e.target.closest('[data-ledger-all]')) {\n        ledgerLimit = 0;\n        el._dlLedgerLimit = 0;\n        U.swap(el, 'ledger', U.ledger(U.gfOf(stateRef.cur), 0, 0));\n        return;\n      }\n      const ec = e.target.closest('[data-egg-choice]');\n      if (ec && !ec.disabled) { eggSel.choice = ec.dataset.eggChoice; U.swap(el, 'egg', eggHtml(stateRef.cur, G['Quay thưởng'], U.disabled(kit))); return; }\n      const es = e.target.closest('[data-egg-soul]');\n      if (es) { eggSel.soul = es.dataset.eggSoul; U.swap(el, 'egg', eggHtml(stateRef.cur, G['Quay thưởng'], U.disabled(kit))); return; }\n      if (e.target.closest('[data-egg-confirm]')) { confirmEgg(el, stateRef, kit, rerenderShop); return; }\n      const tabBtn = e.target.closest('[data-shop-tab]');\n      if (tabBtn) {\n        const nextTab = tabBtn.dataset.shopTab;\n        if (shopState.open && shopState.tab === nextTab) shopState.open = false;\n        else { shopState.open = true; shopState.tab = nextTab; }\n        rerenderShop();\n        if (shopState.open && shopState.tab === 'buy') ensureShopCatalog(el, stateRef, kit, rerenderShop);\n        return;\n      }\n      if (e.target.closest('[data-shop-close]')) { shopState.open = false; rerenderShop(); return; }\n      const tierBtn = e.target.closest('[data-shop-tier]');\n      if (tierBtn) { shopState.tier = tierBtn.dataset.shopTier; shopState.limit = 48; shopState.buyScroll = 0; rerenderShop(); return; }\n      if (e.target.closest('[data-shop-more]')) { shopState.limit += 60; rerenderShop(); return; }\n      if (e.target.closest('[data-shop-dtl-close]')) { shopState.detail = ''; rerenderShop(); return; }\n      const buyBtn = e.target.closest('[data-shop-buy]');\n      if (buyBtn && !buyBtn.disabled) {\n        e.stopPropagation();\n        if (busy) return;\n        const lk = U.disabled(kit);\n        if (lk) { U.toast(el, lk); return; }\n        busy = true; buyBtn.disabled = true;\n        try {\n          const r = await U.act('Mua cửa hàng', { name: buyBtn.dataset.shopBuy }, { deferRefresh: true });\n          if (!r || !r.ok) { U.toast(el, (r && r.why) || 'Đổi thất bại'); buyBtn.disabled = false; return; }\n          if (r.stat) syncState(r.stat);\n          const nextG = U.gfOf(stateRef.cur);\n          U.roll(el.querySelector('[data-k=\"wjpt\"]'), nextG['Quay thưởng']['Điểm Vạn Giới'] || 0, kit);\n          rerenderShop();\n          U.swap(el, 'ledger', U.ledger(nextG, 1, ledgerLimit));\n          U.toast(el, r.message || `Đã đổi «${buyBtn.dataset.shopBuy}»`);\n          U.syncBar({ keepPage: true, stat: stateRef.cur, floor: r.floor });\n        } finally { busy = false; }\n        return;\n      }\n      const inspectEl = e.target.closest('[data-shop-inspect]');\n      if (inspectEl && !e.target.closest('button:not([data-shop-inspect])')) {\n        const nm = inspectEl.dataset.shopInspect;\n        shopState.detail = shopState.detail === nm ? '' : nm;\n        rerenderShop(); return;\n      }\n      const cvTier = e.target.closest('[data-cv-tier]');\n      if (cvTier) {\n        const t = cvTier.dataset.cvTier;\n        const rows = shopChoicesOf(G).filter((c) => !c.souvenir && c.grade === t);\n        const allOn = rows.length && rows.every((c) => (shopState.sel.get(c.index) || 0) === c.qty);\n        for (const c of rows) { if (allOn) shopState.sel.delete(c.index); else shopState.sel.set(c.index, c.qty); }\n        if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        return;\n      }\n      const cvAll = e.target.closest('[data-cv-all]');\n      if (cvAll) {\n        if (cvAll.dataset.cvAll === '1') { for (const c of shopChoicesOf(G)) shopState.sel.set(c.index, c.qty); }\n        else shopState.sel.clear();\n        if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        return;\n      }\n      const cvStep = e.target.closest('[data-cv-step]');\n      if (cvStep && !cvStep.disabled) {\n        const idx = Number(cvStep.dataset.cvIdx), delta = Number(cvStep.dataset.cvStep);\n        const row = shopChoicesOf(G).find((c) => c.index === idx);\n        if (row) {\n          const nextQty = Math.max(0, Math.min(row.qty, (shopState.sel.get(idx) || 0) + delta));\n          if (nextQty > 0) shopState.sel.set(idx, nextQty); else shopState.sel.delete(idx);\n          if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        }\n        return;\n      }\n      const cvTog = e.target.closest('[data-cv-tog]');\n      if (cvTog && !cvTog.disabled) {\n        const idx = Number(cvTog.dataset.cvTog);\n        const row = shopChoicesOf(G).find((c) => c.index === idx);\n        if (row) {\n          if ((shopState.sel.get(idx) || 0) > 0) shopState.sel.delete(idx); else shopState.sel.set(idx, row.qty);\n          if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        }\n        return;\n      }\n      const cvSub = e.target.closest('[data-cv-submit]');\n      if (cvSub && !cvSub.disabled) {\n        if (busy) return;\n        const lk = U.disabled(kit);\n        if (lk) { U.toast(el, lk); return; }\n        const amounts = shopChoicesOf(G).map((c) => ({ idx: c.index, \"Tên gọi\": c.name, qty: shopState.sel.get(c.index) || 0 })).filter((x) => x.qty > 0);\n        if (!amounts.length) return;\n        busy = true; cvSub.disabled = true;\n        try {\n          const r = await U.act('Quy đổi thưởng', { amounts }, { deferRefresh: true });\n          if (!r || !r.ok) { U.toast(el, (r && r.why) || 'Quy đổi thất bại'); cvSub.disabled = false; return; }\n          shopState.sel.clear();\n          if (r.stat) syncState(r.stat);\n          const nextG = U.gfOf(stateRef.cur);\n          U.roll(el.querySelector('[data-k=\"wjpt\"]'), nextG['Quay thưởng']['Điểm Vạn Giới'] || 0, kit);\n          rerenderShop();\n          U.swap(el, 'ledger', U.ledger(nextG, 0, ledgerLimit));\n          U.toast(el, r.message || `Đã nhận +${r.points} Điểm Vạn Giới`);\n          U.syncBar({ keepPage: true, stat: stateRef.cur, floor: r.floor });\n        } finally { busy = false; }\n      }\n    });\n    el.addEventListener('change', (e) => {\n      const sel = e.target.closest('[data-egg-luck]');\n      if (sel) { eggSel.luck = sel.value; U.swap(el, 'egg', eggHtml(stateRef.cur, U.gfOf(stateRef.cur)['Quay thưởng'], U.disabled(kit))); return; }\n      const kSel = e.target.closest('[data-shop-kind]');\n      if (kSel) { shopState.kind = kSel.value; shopState.limit = 48; shopState.buyScroll = 0; rerenderShop(); return; }\n      const wSel = e.target.closest('[data-shop-work]');\n      if (wSel) { shopState.work = wSel.value; shopState.limit = 48; shopState.buyScroll = 0; rerenderShop(); }\n    });\n    el.addEventListener('input', (e) => {\n      const qInp = e.target.closest('[data-shop-q]');\n      if (qInp) { shopState.q = qInp.value; shopState.limit = 48; rerenderShop('[data-shop-q]'); }\n    });\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(U.gfOf(stateRef.cur)), kit), 160);\n    return el;\n  }\n\n  function dock(S, kit) {\n    const G = U.gfOf(S);\n    const C = G && G['Quay thưởng'];\n    if (!C) return null;\n    if (C['Chờ chọn trứng phục sinh']) {\n      return U.dockMark('gacha', iconPath, 'Trứng<i class=\"dot\"></i>', 'hot',\n        'Kích hoạt trứng phục sinh «Ánh Nhìn Của Tác Giả»! Nhấn để chọn 1 trong 4 quà', kit, INFO['Thẻ tab']);\n    }\n    const tk = C['Vé'] || 0;\n    return U.dockMark('gacha', iconPath, `${tk}<small> vé</small>`, tk ? '' : 'dim',\n      `Quay Thưởng · ${tk} vé · Bảo hiểm Đỏ còn ${C['Còn đến bảo hiểm Đỏ']} · Bảo hiểm Kim còn ${C['Còn đến bảo hiểm Kim']}`, kit, INFO['Thẻ tab']);\n  }\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"gacha\"]{background:radial-gradient(60% 45% at 50% 0%,rgba(255,179,65,.13),transparent 65%),radial-gradient(50% 40% at 100% 60%,rgba(217,107,255,.08),transparent 70%),linear-gradient(180deg,#120c1a,#07050b)}\n#dl-root .ga-bg{position:absolute;left:0;right:0;top:0;height:3px;z-index:2;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,#FF6B8B 83.3%,#FFB84D 87.5%,#5CE6A0 91.6%,#4DC9FF 95.8%,#C97BFF 100%)}\n#dl-root .ga-mk{transform-origin:0 0;animation:jpSpin 10s linear infinite}\n#dl-root .ga-top{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;align-items:center}\n#dl-root .ga-wheel{position:relative;aspect-ratio:1}\n#dl-root .ga-wheel svg{width:100%;height:100%;overflow:visible}\n#dl-root .ga-seg{transform-origin:0 0;will-change:transform;animation:jpSpin 40s linear infinite}\n#dl-root .ga-seg .sg{fill:none;stroke-width:9}\n#dl-root .ga-seg .sg:is([data-tier=\"Thải\"],[data-tier=\"彩\"]){stroke:#7CE8FF!important;animation:gaRb 2.6s linear infinite}\n@keyframes gaRb{0%{stroke:#FF6B8B}24%{stroke:#FFB84D}50%{stroke:#5CE6A0}76%{stroke:#4DC9FF}100%{stroke:#C97BFF}}\n#dl-root .ga-wheel .tr{fill:none;stroke:rgba(255,255,255,.06);stroke-width:6}\n#dl-root .ga-wheel .pg{fill:none;stroke-width:6;stroke-linecap:butt}\n#dl-root .ga-wheel .pg.red{stroke:#F0565E;animation:gaCharge 1.8s ease-in-out infinite}\n#dl-root .ga-wheel .pg.gold{stroke:#FFAE34;animation:gaCharge 2.4s ease-in-out infinite}\n@keyframes gaCharge{50%{opacity:.55}}\n#dl-root .ga-tick{stroke:rgba(255,179,65,.4);stroke-width:1}\n#dl-root .ga-core{position:absolute;inset:0;display:grid;place-content:center;text-align:center}\n#dl-root .ga-core b{font:800 44px/1 var(--mono);color:#fff;text-shadow:0 0 20px rgba(255,179,65,.7)}\n#dl-root .ga-core span{font:600 11px/1.8 var(--mono);letter-spacing:.16em;color:#FFB341}\n#dl-root .ga-pity{position:relative;display:grid;grid-template-columns:12px auto minmax(0,1fr);gap:10px;align-items:baseline;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)}\n#dl-root .ga-pity i{width:10px;height:10px;align-self:center;border-radius:50%;border:2px solid}\n#dl-root .ga-pity[data-c=\"red\"] i{border-color:#F0565E;box-shadow:0 0 8px #F0565E}\n#dl-root .ga-pity[data-c=\"gold\"] i{border-color:#FFAE34;box-shadow:0 0 8px #FFAE34}\n#dl-root .ga-pity[data-c=\"rb\"] i{border-color:#7CE8FF;box-shadow:0 0 8px rgba(124,232,255,.65);animation:gaRbB 2.6s linear infinite}\n@keyframes gaRbB{0%{border-color:#FF6B8B}24%{border-color:#FFB84D}50%{border-color:#5CE6A0}76%{border-color:#4DC9FF}100%{border-color:#C97BFF}}\n#dl-root .ga-pity b{font:800 22px/1 var(--mono);color:#fff}\n#dl-root .ga-pity span{font-size:12px;color:var(--tx2)}\n#dl-root .ga-pity em{position:absolute;left:0;bottom:-1px;height:1px;width:var(--p);background:currentColor}\n#dl-root .ga-pity[data-c=\"red\"] em{color:#F0565E}#dl-root .ga-pity[data-c=\"gold\"] em{color:#FFAE34}\n#dl-root .ga-go{display:flex;gap:10px;margin-top:14px}\n#dl-root .jp .ga-go .jp-btn{min-height:50px;padding:6px 24px;font-size:14px;flex-direction:column;gap:3px}\n#dl-root .jp .ga-go .jp-btn small{font:600 10px/1 var(--mono);letter-spacing:.08em;opacity:.75}\n#dl-root .jp .ga-go .jp-btn.pri{background:linear-gradient(100deg,#FFD27A,#FFB341 50%,#FF8A3D);color:#1a0d02;box-shadow:0 0 22px rgba(255,179,65,.5)}\n#dl-root .ga-free{margin-top:8px;font:500 11px/1.4 var(--mono);color:var(--tx3)}\n#dl-root .ga-egg{background:radial-gradient(80% 120% at 0% 0%,rgba(255,228,92,.18),transparent 60%),radial-gradient(80% 120% at 100% 100%,rgba(217,107,255,.16),transparent 60%),rgba(20,14,28,.92);border-top:2px solid #FFE45C;border-bottom:1px solid rgba(255,228,92,.4)}\n#dl-root .ga-egg-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap}\n#dl-root .ga-egg-tag{padding:2px 8px;font:800 10.5px/1.4 var(--mono);color:#1a0d02;background:linear-gradient(90deg,#FFE45C,#FFB341,#FF7AD9)}\n#dl-root .ga-egg-hd h4{font:900 18px/1.2 var(--serif);letter-spacing:.08em;color:#FFF4B8;text-shadow:0 0 14px rgba(255,228,92,.55)}\n#dl-root .ga-egg-msg{padding:10px 12px;font:13.5px/1.7 var(--serif);color:#F7EFE0;background:rgba(0,0,0,.35);border-left:3px solid #FFE45C}\n#dl-root .ga-egg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}\n#dl-root .jp .ga-egg-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:10px 12px;text-align:left;border:1px solid rgba(255,228,92,.28);background:rgba(255,255,255,.03);transition:border-color .2s,background .2s}\n#dl-root .jp .ga-egg-opt b{font:800 13.5px/1.3 var(--serif);color:#FFE45C}\n#dl-root .jp .ga-egg-opt span{font-size:12px;line-height:1.45;color:var(--tx2)}\n#dl-root .jp .ga-egg-opt.on{border-color:#FFE45C;background:rgba(255,228,92,.14);box-shadow:0 0 16px rgba(255,228,92,.22)}\n#dl-root .jp .ga-egg-opt[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .ga-egg-sub{margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--tx2)}\n#dl-root .ga-egg-sel{width:100%;padding:7px 10px;font:13px/1.4 var(--sans);color:var(--tx);background:#09070f;border:1px solid rgba(255,228,92,.45)}\n#dl-root .ga-egg-eff{padding:6px 10px;font-size:12px;color:#FFF4B8;background:rgba(255,228,92,.07);border-left:2px solid #FFE45C}\n#dl-root .ga-egg-act{margin-top:12px;display:flex;justify-content:flex-end}\n#dl-root .ga-stage{position:relative;min-height:190px;overflow:hidden;contain:layout style;background:radial-gradient(70% 90% at 50% 100%,rgba(255,179,65,.12),transparent 70%)}\n#dl-root .ga-stage:is([data-best=\"Kim\"],[data-best=\"金\"]){background:radial-gradient(70% 90% at 50% 100%,rgba(255,174,52,.28),transparent 70%)}\n#dl-root .ga-stage:is([data-best=\"Thải\"],[data-best=\"彩\"]){background:radial-gradient(70% 90% at 50% 100%,rgba(124,232,255,.26),rgba(201,123,255,.16) 45%,transparent 72%)}\n#dl-root .ga-pillars{position:absolute;left:20px;right:20px;bottom:0;top:auto;height:min(260px,100%);display:flex;justify-content:center;gap:4%;pointer-events:none}\n#dl-root .ga-pillars i{flex:0 1 26px;height:100%;background:linear-gradient(0deg,var(--tc),color-mix(in srgb,var(--tc) 35%,transparent) 55%,transparent);mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.95) 35%,rgba(0,0,0,.95) 65%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,rgba(0,0,0,.95) 35%,rgba(0,0,0,.95) 65%,transparent);will-change:transform,opacity;opacity:0;transform-origin:50% 100%;transform:scaleY(0)}\n#dl-root .ga-pillars i:is([data-tier=\"Thải\"],[data-tier=\"彩\"]){background:linear-gradient(0deg,#FF6B8B,#FFB84D 22%,#5CE6A0 46%,#4DC9FF 70%,#C97BFF 88%,transparent)}\n#dl-root .ga-stage.go .ga-pillars i{animation:gaPillar 1.1s calc(var(--i) * 45ms) cubic-bezier(.2,.7,.2,1) forwards}\n@keyframes gaPillar{0%{opacity:0;transform:scaleY(0)}35%{opacity:.85;transform:scaleY(1)}100%{opacity:0;transform:scaleY(1)}}\n#dl-root .ga-pillars i:is([data-tier=\"Trắng\"],[data-tier=\"Vàng\"],[data-tier=\"白\"],[data-tier=\"黄\"]){flex-basis:14px}\n#dl-root .ga-cards{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;perspective:900px}\n#dl-root .ga-stage[data-n=\"1\"] .ga-cards{grid-template-columns:minmax(0,220px);justify-content:center}\n#dl-root .ga-card{height:122px;contain:layout style paint}\n#dl-root .ga-card .in{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.2,.7,.2,1)}\n#dl-root .ga-card.flip .in{transform:rotateY(180deg)}\n#dl-root .ga-card .b,#dl-root .ga-card .f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}\n#dl-root .ga-card .b{display:grid;place-items:center;background:repeating-linear-gradient(45deg,#2a1a08 0 6px,#1a1006 6px 12px);border:1px solid rgba(255,179,65,.45)}\n#dl-root .ga-card .b i{width:28px;height:28px;border:2px solid #FFB341;transform:rotate(45deg);box-shadow:0 0 10px rgba(255,179,65,.6)}\n#dl-root .ga-card .f{transform:rotateY(180deg);display:flex;flex-direction:column;justify-content:flex-end;gap:3px;padding:10px;border:1px solid color-mix(in srgb,var(--tc) 55%,transparent);background:linear-gradient(0deg,color-mix(in srgb,var(--tc) 30%,#0b0810),#0b0810 85%);overflow:hidden}\n#dl-root .ga-stage[data-n=\"50\"] .ga-cards{perspective:none}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card .in{transform-style:flat;transition:none}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card .b{transition:opacity .18s ease}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card .f{transform:scale(.94);opacity:0;transition:transform .24s cubic-bezier(.2,.7,.2,1),opacity .22s ease}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card.flip .in{transform:none}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card.flip .b{opacity:0;pointer-events:none}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card.flip .f{transform:none;opacity:1}\n#dl-root .ga-card:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) .f,#dl-root .ga-card.egg .f{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(155deg,rgba(255,107,139,.22),rgba(77,201,255,.18) 48%,rgba(201,123,255,.22) 82%),#0b0810}\n#dl-root .ga-card .f::before{content:\"\";position:absolute;left:0;right:0;top:0;height:3px;background:var(--tc);box-shadow:0 0 12px var(--tc)}\n#dl-root .ga-card:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) .f::before,#dl-root .ga-card.egg .f::before{background:linear-gradient(90deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 12px rgba(124,232,255,.55)}\n#dl-root .ga-card:is([data-tier=\"Kim\"],[data-tier=\"Thải\"],[data-tier=\"金\"],[data-tier=\"彩\"]) .f::after,#dl-root .ga-card.egg .f::after{content:\"\";position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,241,184,.32),transparent);will-change:transform;animation:qyShine 2.4s cubic-bezier(.2,.7,.2,1) infinite;pointer-events:none}\n#dl-root .ga-stage[data-n=\"50\"] .ga-card:is([data-tier=\"Kim\"],[data-tier=\"金\"]) .f::after{animation:none}\n#dl-root .ga-card .t{position:absolute;right:8px;top:8px;font:900 12px/1 var(--serif);letter-spacing:.04em;text-transform:uppercase;color:var(--tc);text-shadow:0 0 10px var(--tc)}\n#dl-root .ga-card:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) .t,#dl-root .ga-card.egg .t{background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 0 6px rgba(124,232,255,.5))}\n#dl-root .ga-card .f b{position:relative;font:700 12.5px/1.3 var(--serif);color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-card .f em{position:relative;font:600 10px/1.3 var(--mono);font-style:normal;color:#D96BFF}\n#dl-root .ga-card .f em.qy{color:#E9D9A6}\n#dl-root .ga-sum{margin-top:12px;text-align:center;font:600 12.5px/1.4 var(--mono);color:#FFB341;letter-spacing:.04em;min-height:1.4em}\n#dl-root .jp.ga-flash::after{content:\"\";position:absolute;inset:0;z-index:40;background:radial-gradient(circle,rgba(255,240,200,.5),transparent 70%);pointer-events:none;animation:gaFlash .6s ease-out forwards}\n@keyframes gaFlash{from{opacity:1}to{opacity:0}}\n#dl-root .ga-odds summary{cursor:pointer;list-style:none}#dl-root .ga-odds summary::-webkit-details-marker{display:none}\n#dl-root .ga-od{display:grid;gap:4px;margin:0 0 10px;padding:0;list-style:none}\n#dl-root .ga-od li{display:grid;grid-template-columns:10px 76px 50px minmax(0,1fr);gap:10px;align-items:center;font-size:12px}\n#dl-root .ga-od li i{width:8px;height:8px;background:var(--c1);transform:rotate(45deg)}\n#dl-root .ga-od li:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) i{background:conic-gradient(#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-od li b{color:var(--c1);font-family:var(--serif)}#dl-root .ga-od li:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) b{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}#dl-root .ga-od li span{font-family:var(--mono);color:var(--tx2)}\n#dl-root .ga-od li em{height:4px;width:var(--w);background:var(--c1);box-shadow:0 0 6px var(--c1)}\n#dl-root .ga-od li:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) em{background:var(--rb);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-rc{display:grid;gap:3px;margin:0;padding:0;list-style:none}\n#dl-root .ga-rc li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:12.5px}\n#dl-root .ga-rc i{width:8px;height:8px;background:var(--c1);transform:rotate(45deg);box-shadow:0 0 6px var(--c1)}\n#dl-root .ga-rc li:is([data-tier=\"Thải\"],[data-tier=\"彩\"]) i{background:conic-gradient(#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-rc b{font-weight:500;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}#dl-root .ga-rc time{font:500 11px var(--mono);color:var(--tx3);white-space:nowrap;flex:none}\n\n#dl-root .ga-sh-bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}\n#dl-root .ga-sh-bal{margin-left:auto;font:600 11.5px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-bal b{font-size:16px;color:var(--s1);margin:0 2px;font-variant-numeric:tabular-nums}\n#dl-root .ga-sh-buy,#dl-root .ga-sh-sell{margin-top:12px;display:flex;flex-direction:column;gap:10px}\n#dl-root .ga-sh-tiers{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n#dl-root .ga-sh-tiers .jp-chip{cursor:pointer;transition:background .18s,border-color .18s,color .18s}\n#dl-root .ga-sh-tiers .jp-chip.on{color:#0b0c10;background:var(--c1,var(--s1));border-color:var(--c1,var(--s1));font-weight:800}\n#dl-root .ga-sh-flt{display:grid;grid-template-columns:140px 180px minmax(0,1fr);gap:8px}\n#dl-root .ga-sh-flt select,#dl-root .ga-sh-flt input{width:100%;padding:6px 10px;font:12.5px/1.4 var(--sans);color:var(--tx);background:#07060d;border:1px solid var(--ln2);border-radius:0;outline:none}\n#dl-root .ga-sh-flt select:focus,#dl-root .ga-sh-flt input:focus{border-color:var(--s1)}\n#dl-root .ga-sh-dtl{padding:12px 14px;border:1px solid color-mix(in srgb,var(--c1,var(--s1)) 55%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,var(--s1)) 14%,transparent),rgba(0,0,0,.45))}\n#dl-root .ga-sh-dtl-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px}\n#dl-root .ga-sh-dtl-h b{font:800 15px/1.35 var(--serif);color:#fff}\n#dl-root .ga-sh-dtl-h em{font:600 11px/1.4 var(--mono);font-style:normal;color:var(--tx2)}\n#dl-root .ga-sh-dtl-h button{margin-left:auto}\n#dl-root .ga-sh-dtl p{margin-top:6px;font-size:12.5px;line-height:1.65;color:var(--tx)}\n#dl-root .ga-sh-dtl p.lim{color:var(--warn);font-size:12px}\n#dl-root .ga-sh-dtl-f{margin-top:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-dtl-f b{color:var(--s1);font-size:15px}\n#dl-root .ga-sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:8px;max-height:460px;overflow-y:auto;padding-right:2px}\n#dl-root .ga-sh-it{display:flex;flex-direction:column;gap:5px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--c1,#888) 28%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 10%,transparent),transparent 70%),rgba(0,0,0,.28);cursor:pointer;transition:border-color .18s,background .18s;min-width:0;content-visibility:auto;contain-intrinsic-size:auto 108px;contain:layout style paint}\n#dl-root .ga-sh-it:hover,#dl-root .ga-sh-it.sel{border-color:color-mix(in srgb,var(--c1,var(--s1)) 70%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 18%,transparent),rgba(0,0,0,.38))}\n#dl-root .ga-sh-it-h{display:flex;align-items:flex-start;gap:6px;min-width:0}\n#dl-root .ga-sh-it-h b{font:700 13.5px/1.32 var(--serif);color:#fff;min-width:0;flex:1;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-sh-it-h .pr{flex:none;font:800 12.5px/1.3 var(--mono);color:var(--s1);white-space:nowrap}\n#dl-root .ga-sh-it-h .pr small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-sh-it-m{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 6px;font:600 10.5px/1.3 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-it p{font-size:12px;line-height:1.5;color:var(--tx2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-sh-it p.lim{color:var(--warn);font-size:11px;-webkit-line-clamp:1}\n#dl-root .ga-sh-it-f{margin-top:auto;padding-top:4px;display:flex;justify-content:flex-end;gap:6px}\n#dl-root .jp .ga-sh-it-f .buy:not([disabled]){color:#140c02;background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-sh-more{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font:500 11.5px/1.4 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-rate{font:500 11.5px/1.5 var(--mono);color:var(--tx2);padding:7px 10px;background:rgba(255,179,65,.06);border-left:2px solid var(--s1)}\n#dl-root .ga-cv-list{display:grid;gap:5px;max-height:320px;overflow-y:auto}\n#dl-root .ga-cv-row{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--ln);background:rgba(255,255,255,.02)}\n#dl-root .ga-cv-row.on{border-color:color-mix(in srgb,var(--c1,var(--s1)) 60%,transparent);background:color-mix(in srgb,var(--c1,var(--s1)) 9%,rgba(0,0,0,.25))}\n#dl-root .ga-cv-chk{width:18px;height:18px;flex:none;display:grid;place-items:center;border:1px solid var(--ln2);font:800 11px/1 var(--mono);color:#120c02;background:transparent}\n#dl-root .ga-cv-row.on .ga-cv-chk{background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-cv-row .nm{flex:1;min-width:0;font:600 13px/1.35 var(--serif);color:#fff;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#dl-root .ga-cv-row .nm small{font-family:var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .to{font:500 11px/1 var(--mono);color:var(--tx3);flex:none}\n#dl-root .ga-cv-qty{display:inline-flex;align-items:center;gap:4px;font:700 11.5px/1 var(--mono)}\n#dl-root .ga-cv-qty button{width:20px;height:20px;border:1px solid var(--ln2);color:var(--s1);display:grid;place-items:center}\n#dl-root .ga-cv-row .pts{flex:none;min-width:52px;text-align:right;font:800 12px/1 var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .pts small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-cv-act{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:6px;border-top:1px solid var(--ln);font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-cv-act b{color:var(--s1)}\n\n@container jp (max-width:560px){\n  #dl-root .ga-top{grid-template-columns:150px minmax(0,1fr);gap:14px}\n  #dl-root .ga-core b{font-size:30px}\n  #dl-root .ga-pity span{font-size:11px;min-width:0;overflow-wrap:anywhere}\n  #dl-root .ga-go{grid-column:1/-1}#dl-root .jp .ga-go .jp-btn{flex:1}\n  #dl-root .ga-egg-grid{grid-template-columns:1fr}\n  #dl-root .ga-cards{grid-template-columns:repeat(2,minmax(0,1fr))}\n  #dl-root .ga-card{height:104px}\n  #dl-root .ga-card .f{padding:24px 8px 8px}\n  #dl-root .ga-card .t{right:6px;top:5px;font-size:16px}\n  #dl-root .ga-card .f b{font-size:12.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}\n  #dl-root .ga-sh-flt{grid-template-columns:1fr}\n  #dl-root .ga-sh-bal{margin-left:0;width:100%}\n  #dl-root .ga-cv-row{flex-wrap:wrap;gap:6px 8px}\n  #dl-root .ga-cv-row .nm{flex:1 1 calc(100% - 82px);white-space:normal;overflow-wrap:anywhere}\n  #dl-root .ga-cv-row .to{margin-left:26px}\n  #dl-root .ga-cv-qty{margin-left:auto}\n}\n@container jp (max-width:480px){#dl-root .ga-top{grid-template-columns:1fr}#dl-root .ga-wheel{max-width:190px;margin:0 auto;width:100%}}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-seg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-bg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-mk,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-wheel .pg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-pity[data-c=\"rb\"] i,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-card .f::after{animation:none!important}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { 'system': U.systemBlock, 'hệ_thống': U.systemBlock, '\\u7cfb\\u7edf': U.systemBlock },\n    bar: { tab: INFO['Thẻ tab'], iconPath, when: U.mine, page, dock },\n  };\n}\n\n\nreturn DLGF_PAGE_5(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
/* DxD Bàn Tay Vàng · Cầu nối vòng đời kịch bản Tavern Helper
 * Mỗi kịch bản Bàn tay vàng chạy độc lập, nhưng chỉ kích hoạt thao tác & hiển thị
 * khi chat hiện tại đang chọn đúng Bàn tay vàng của mình.
 */
const NAME = `DxD Bàn Tay Vàng · ${GF}`;
const W = (() => {
  try {
    if (window.parent && window.parent !== window && window.parent.document) return window.parent;
  } catch (_) { /* khác tên miền */ }
  return window;
})();
const D = W.document;
const GLOBAL = '__DL_GF_' + GF + '__';
const EVENTS = {
  CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted',
  GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
};
const OPENING_KEYS = ['Mở đầu DxD', '斗罗开局'];

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try {
    const r = eventOn(name, fn);
    stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
  } catch (e) { console.warn(`[${NAME}] Lắng nghe sự kiện ${name} thất bại`, e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

// ───────── Đăng ký cấu trúc biến ─────────
const gfSchema = GF_DEF.schema(z, gfKit(z), typeof GF_TONES !== 'undefined' ? GF_TONES : null);
let liveVars = null;
const rootSchema = gfRootSchema(z, GF, gfSchema, () => (liveVars && liveVars.stat_data) || null);
function registerSchema() {
  try {
    const reg = W.__DL_EXT_SCHEMAS__ || (W.__DL_EXT_SCHEMAS__ = { core: {}, gf: {} });
    if (reg && reg.gf) reg.gf[GF] = gfSchema;
  } catch (_) { /* ignore */ }
  try { window.registerVariableSchema = undefined; } catch (_) {
    try { Object.defineProperty(window, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* chỉ ảnh hưởng trình quản lý biến */ }
  }
  listen('mag_variable_initialized', (vars) => { liveVars = vars; });
  listen('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  listen('mag_variable_initialized', () => { liveVars = null; });
  listen('mag_command_parsed_for_zod', () => { liveVars = null; });
}

function guard(vars, before) {
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const beforeStat = before && before.stat_data;
  const r = guardGf(GF, gfSchema, after, beforeStat);
  if (r) {
    after['Bàn tay vàng'] = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  const curG = after['Bàn tay vàng'];
  if (curG && normGfId(curG['Loại hình']) === GF) {
    curG['Loại hình'] = GF;
    const keep = JSON.parse(JSON.stringify(curG));
    try {
      gfOnUpdatedCommon(GF, after, beforeStat);
      if (typeof GF_DEF.onUpdated === 'function') GF_DEF.onUpdated(after, beforeStat);
      const r2 = gfSchema.safeParse(after['Bàn tay vàng']);
      after['Bàn tay vàng'] = r2.success ? r2.data : keep;
    } catch (e) {
      after['Bàn tay vàng'] = keep;
      console.error(`[${NAME}] Lỗi khi xử lý cập nhật Bàn tay vàng, giữ nguyên biến cũ`, e);
    }
  }
}

// ───────── Đọc / ghi biến ở tầng AI mới nhất ─────────
const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
const mvu = () => window.Mvu || W.Mvu || null;
function openingRecord() {
  try {
    const v = getVariables({ type: 'chat' });
    if (!v || typeof v !== 'object') return null;
    for (const k of OPENING_KEYS) {
      if (v[k] && typeof v[k] === 'object') return v[k];
    }
    return null;
  } catch (_) { return null; }
}
function latestAiFloor() {
  const c = ctx(), list = c && Array.isArray(c.chat) ? c.chat : [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    try {
      const M = mvu();
      const v = M && typeof M.getMvuData === 'function'
        ? M.getMvuData({ type: 'message', message_id: i })
        : getVariables({ type: 'message', message_id: i });
      if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) {
        return { floor: i, data: v, stat: v.stat_data };
      }
    } catch (_) { /* tầng này chưa có biến */ }
  }
  return null;
}
function latestStat() {
  const hit = latestAiFloor();
  return hit ? hit.stat : null;
}
const active = () => chatGf(openingRecord(), latestStat()) === GF;

function disabledReason(kit) {
  if (kit && kit.floor != null) return 'Đang xem ảnh chụp lịch sử, hãy quay về tầng mới nhất rồi thao tác';
  try {
    if (W.DLStatusBar && W.DLStatusBar.state && W.DLStatusBar.state.floor != null) return 'Đang xem ảnh chụp lịch sử, hãy quay về tầng mới nhất rồi thao tác';
  } catch (_) { /* chưa có thanh trạng thái */ }
  if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') return 'AI đang tạo nội dung, đợi lượt này viết xong rồi thao tác';
  if (D && D.documentElement && D.documentElement.hasAttribute('data-dlc-ended')) return 'Ván này đã kết thúc, không thể thao tác thêm';
  return '';
}

async function writeFloor(floor, data) {
  const M = mvu();
  if (M && typeof M.replaceMvuData === 'function') {
    await M.replaceMvuData(data, { type: 'message', message_id: floor });
    return;
  }
  if (typeof replaceVariables === 'function') {
    await replaceVariables(data, { type: 'message', message_id: floor });
    return;
  }
  throw new Error('Không tìm thấy Mvu.replaceMvuData hoặc replaceVariables');
}

function syncBar(opts) {
  try {
    if (opts && opts.keepPage && opts.stat && W.__DL_BAR__ && typeof W.__DL_BAR__.syncQuiet === 'function') {
      W.__DL_BAR__.syncQuiet(opts.stat, opts.floor);
      return;
    }
    if (W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0);
  } catch (_) { /* thanh trạng thái chưa gắn */ }
}

/** Cầu tạo nội dung ngầm: ưu tiên cấu hình API của Điện Thoại Ma Pháp DxD, không có thì lùi về generateRaw của Tavern */
async function backgroundGenerate(messages, opts = {}) {
  try {
    const ph = W.__DL_PHONE__;
    if (ph && typeof ph.generate === 'function') {
      return await ph.generate(messages, opts);
    }
  } catch (e) {
    if (e && e.fromPhoneApi) throw e;
  }
  if (typeof generateRaw === 'function') {
    const out = await generateRaw({
      ordered_prompts: messages,
      should_stream: false,
      ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}),
    });
    return { text: String(out || ''), via: 'tavern' };
  }
  throw new Error('Môi trường hiện tại không có giao diện tạo ngầm khả dụng (chưa bật Điện Thoại Ma Pháp DxD và không thấy generateRaw)');
}

let writing = false;
async function act(action, payload, opts = {}) {
  if (destroyed) return { ok: false, why: 'Kịch bản Bàn tay vàng đã gỡ' };
  if (!active()) return { ok: false, why: 'Đoạn chat hiện tại chưa bật Bàn tay vàng này' };
  const why = disabledReason();
  if (why) return { ok: false, why };
  if (writing) return { ok: false, why: 'Thao tác trước đang ghi dữ liệu, vui lòng đợi một chút' };
  const hit = latestAiFloor();
  const curG = hit && hit.stat && hit.stat['Bàn tay vàng'];
  if (!curG || normGfId(curG['Loại hình']) !== GF) {
    return { ok: false, why: 'Không tìm thấy biến Bàn tay vàng hiện tại ở tầng AI mới nhất' };
  }
  writing = true;
  try {
    const next = JSON.parse(JSON.stringify(hit.data));
    const stat = next.stat_data;
    if (stat['Bàn tay vàng']) stat['Bàn tay vàng']['Loại hình'] = GF;
    let res;
    if (action === 'Đổi khẩu vị' || action === '改口吻') {
      res = gfApplyTone(stat['Bàn tay vàng'], GF, payload, W);
    } else if (action === 'Bỏ qua chờ nhập sổ' || action === '舍弃待入账') {
      res = gfDiscardPending(stat['Bàn tay vàng'], payload || {});
    } else if (action === 'Xóa nhiệm vụ' || action === '删除任务') {
      res = gfDeleteTask(stat['Bàn tay vàng'], payload || {});
    } else if (typeof GF_DEF.act === 'function') {
      res = await GF_DEF.act(action, payload || {}, stat, {
        generate: backgroundGenerate,
        chat: () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; },
        record: openingRecord,
        W, D,
      });
    } else {
      res = { ok: false, why: `Thao tác không được hỗ trợ: ${action}` };
    }
    if (!res || !res.ok) return res || { ok: false, why: 'Thao tác không có hiệu lực' };
    const parsed = gfSchema.safeParse(stat['Bàn tay vàng']);
    if (!parsed.success) return { ok: false, why: 'Dữ liệu sau thao tác không vượt qua kiểm định cấu trúc' };
    stat['Bàn tay vàng'] = parsed.data;
    try { W.__DL_GF_QUIET_UNTIL__ = Date.now() + 2000; } catch (_) {}
    if (opts && opts.deferRefresh) {
      try { if (W.__DL_BAR__ && typeof W.__DL_BAR__.markSelfEdit === 'function') W.__DL_BAR__.markSelfEdit(hit.floor, 3000); } catch (_) {}
    }
    await writeFloor(hit.floor, next);
    if (typeof GF_DEF.afterAct === 'function') {
      try { GF_DEF.afterAct(action, res, stat, { W, D, floor: hit.floor }); } catch (e) { console.warn(`[${NAME}] Lỗi đồng bộ sau khi ghi`, e); }
    }
    if (!opts.deferRefresh) syncBar();
    return { ...res, ok: true, stat, floor: hit.floor };
  } catch (e) {
    console.error(`[${NAME}] Thao tác ${action} thất bại`, e);
    return { ok: false, why: `Thao tác thất bại: ${(e && e.message) || e}` };
  } finally {
    writing = false;
  }
}

// ───────── Trang chính: thẻ khối chính văn & tab thanh trạng thái ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) { /* trang chính đã đóng */ } };

function makeBridge() {
  return {
    act,
    syncBar,
    disabled: disabledReason,
    tones: typeof GF_TONES !== 'undefined' ? GF_TONES : null,
    data: typeof GF_DEF.pageData === 'function' ? GF_DEF.pageData() : null,
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
    openPhone(app, opts) {
      try {
        if (W.__DL_PHONE__ && typeof W.__DL_PHONE__.openApp === 'function') { W.__DL_PHONE__.openApp(app, opts); return true; }
        if (W.DLPhone && typeof W.DLPhone.open === 'function') { W.DLPhone.open(); return true; }
      } catch (e) { console.warn(`[${NAME}] Mở Tiểu Điện Thoại thất bại`, e); }
      return false;
    },
    hasPhoneApi() { return !!(W.__DL_PHONE__ && typeof W.__DL_PHONE__.generate === 'function'); },
  };
}

function mount() {
  const info = GF_INFO[GF];
  const spec = new W.Function('GF', 'INFO', 'BRIDGE', GF_PAGE)(GF, info, makeBridge()) || {};
  const style = D.createElement('style');
  style.id = 'dl-gf-style-' + (info && info.key ? info.key : GF);
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__'), bar = registry('__DL_BAR_EXT__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  if (spec.bar) bar.set('gf:' + GF, spec.bar);
  mounted = { spec, tags, style };
  changed();
}

function apply(stat, spec) {
  const sp = spec || (mounted && mounted.spec);
  if (sp && typeof sp.apply === 'function') {
    try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] Không cập nhật được trạng thái trang`, e); }
  }
  if (typeof GF_DEF.onSync === 'function') {
    try { GF_DEF.onSync(stat, { mounted: !!mounted, W, D }); } catch (e) { console.warn(`[${NAME}] Lỗi hook đồng bộ`, e); }
  }
}

function unmount() {
  if (!mounted) return;
  const { spec, tags, style } = mounted;
  mounted = null;
  apply(null, spec);
  try {
    const blocks = W.__DL_PROSE_BLOCKS__, bar = W.__DL_BAR_EXT__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    if (bar && bar.get('gf:' + GF) === spec.bar) bar.delete('gf:' + GF);
    style.remove();
  } catch (_) { /* trang chính đã đóng */ }
  changed();
}

let timer = 0;
function refresh() {
  W.clearTimeout(timer);
  timer = W.setTimeout(() => {
    if (destroyed) return;
    const want = active();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
    const stat = mounted ? latestStat() : null;
    apply(stat);
  }, 120);
}

// ───────── Khởi động & thu dọn ─────────
let destroyed = false;
function destroy() {
  if (destroyed) return;
  destroyed = true;
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* đã hủy */ } }
  if (typeof GF_DEF.onDestroy === 'function') {
    try { GF_DEF.onDestroy({ W, D }); } catch (_) { /* đã dọn */ }
  }
  unmount();
  try {
    if (W.__DL_EXT_SCHEMAS__ && W.__DL_EXT_SCHEMAS__.gf && W.__DL_EXT_SCHEMAS__.gf[GF] === gfSchema) delete W.__DL_EXT_SCHEMAS__.gf[GF];
  } catch (_) { /* ignore */ }
  try {
    if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL];
    if (GF === 'Nhóm Chat Xuyên Thời Đại') {
      if (W.__DL_GF_NHOM_CHAT__ && W.__DL_GF_NHOM_CHAT__.destroy === destroy) delete W.__DL_GF_NHOM_CHAT__;
      if (W['__DL_GF_跨时代聊天群__'] && W['__DL_GF_跨时代聊天群__'].destroy === destroy) delete W['__DL_GF_跨时代聊天群__'];
    }
  } catch (_) { /* trang chính đã đóng */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* thể hiện cũ đã hết hiệu lực */ }
  const apiObj = {
    destroy, refresh, act,
    status: () => ({ 'Bàn tay vàng': GF, 'Chat hiện tại': chatGf(openingRecord(), latestStat()), 'Đang hiển thị': !!mounted }),
  };
  W[GLOBAL] = apiObj;
  if (GF === 'Nhóm Chat Xuyên Thời Đại') {
    try { if (W.__DL_GF_NHOM_CHAT__ && W.__DL_GF_NHOM_CHAT__ !== apiObj && typeof W.__DL_GF_NHOM_CHAT__.destroy === 'function') W.__DL_GF_NHOM_CHAT__.destroy(); } catch (_) { /* ignore */ }
    W.__DL_GF_NHOM_CHAT__ = apiObj;
    W['__DL_GF_跨时代聊天群__'] = apiObj;
  }
  registerSchema();
  for (const k of Object.keys(EVENTS)) on(k, () => {
    refresh();
    if ((k === 'GENERATION_STARTED' || k === 'GENERATION_STOPPED') && mounted) {
      W.setTimeout(() => {
        try {
          const sb = W.DLStatusBar;
          const tab = GF_INFO[GF] && GF_INFO[GF]['Thẻ tab'];
          if (sb && sb.state && sb.state.open && sb.state.page === tab) sb.render();
        } catch (_) { /* chưa có thanh trạng thái */ }
      }, 60);
    }
  });
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(); });
  }, () => {});
  const onGfChatEvt = () => {
    if (destroyed || !mounted) return;
    const stat = latestStat();
    apply(stat);
    syncBar();
  };
  if (GF === 'Nhóm Chat Xuyên Thời Đại') {
    try { W.addEventListener('dl-gfchat-changed', onGfChatEvt); stops.push(() => W.removeEventListener('dl-gfchat-changed', onGfChatEvt)); } catch (_) { /* ignore */ }
  }
  if (typeof GF_DEF.beforeGeneration === 'function') {
    const evGen = ((typeof window !== 'undefined' && window.tavern_events) || W.tavern_events || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS';
    listen(evGen, async (type, _opts, dryRun) => {
      if (destroyed || dryRun || type === 'quiet' || type === 'impersonate' || type === 'regenerate' || type === 'swipe' || !active() || writing) return;
      await GF_DEF.beforeGeneration({
        W, D,
        async settleBeforeSend(mutator) {
          if (writing) return;
          const hit = latestAiFloor();
          if (!hit || !hit.stat || !hit.stat['Bàn tay vàng'] || normGfId(hit.stat['Bàn tay vàng']['Loại hình']) !== GF) return;
          writing = true;
          try {
            const next = JSON.parse(JSON.stringify(hit.data));
            const changedItems = mutator(next.stat_data);
            if (Array.isArray(changedItems) && changedItems.length) {
              const parsed = gfSchema.safeParse(next.stat_data['Bàn tay vàng']);
              if (parsed.success) next.stat_data['Bàn tay vàng'] = parsed.data;
              await writeFloor(hit.floor, next);
              syncBar();
            }
          } catch (e) { console.warn(`[${NAME}] Tiền xử lý nhập sổ trước khi gửi thất bại`, e); }
          finally { writing = false; }
        },
      });
    });
  }
  if (typeof GF_DEF.onWorldbookUpdated === 'function') {
    const evWb = ((typeof window !== 'undefined' && window.tavern_events) || W.tavern_events || {}).WORLDINFO_UPDATED || 'worldinfo_updated';
    listen(evWb, () => { if (!destroyed) GF_DEF.onWorldbookUpdated(); });
  }
  refresh();
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] Khởi chạy thất bại`, e); }
});
// DXD-VN-REMOTE-END
