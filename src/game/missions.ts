export type SelectionMode = 'wheel' | 'cards' | 'boxes' | 'capsule' | 'matrix';

export interface MissionDefinition {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  sectionCode: string;
  slots: number;
  deadline: string;
  deadlineReason: string;
  summary: string;
  collaborationNote?: string;
  hints: string[];
  checklist: string[];
  accentShade: string;
}

export const TOPIC_TITLE =
  'Tìm hiểu về nhân vật anh hùng trong sử thi của Việt Nam';

export const SUBJECT_NAME = 'Ngữ văn · Lớp 10';

export const TOTAL_TEAM_MEMBERS = 11;
export const TOTAL_PLAYER_SLOTS = 10;

export const FINAL_GROUP_DEADLINE =
  'Trước 19:00 (7 giờ tối) Thứ Hai, 14/12/2026';

export const PENALTY_NOTICE =
  'Nếu không hoàn thiện sẽ phải nhận hình phạt — bị loại khỏi nhóm.';

export const REPORT_TO_LEADER_NOTICE =
  'Hãy hoàn thành nhiệm vụ và báo cáo lại cho tổ trưởng.';

export const SELECTION_MODES: {
  id: SelectionMode;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'wheel',
    label: 'Vòng Quay May Mắn',
    subtitle: 'Quay vòng tròn định mệnh với các ô nhiệm vụ còn trống',
  },
  {
    id: 'cards',
    label: 'Lật Thẻ Bí Ẩn',
    subtitle: 'Chọn một lá bài mật mã úp ngược để lật mở nhiệm vụ',
  },
  {
    id: 'boxes',
    label: 'Mở Hộp Niêm Phong',
    subtitle: 'Phá niêm phong một chiếc hộp mật lệnh bất kỳ',
  },
  {
    id: 'capsule',
    label: 'Nang Định Mệnh',
    subtitle: 'Kích hoạt buồng rút viên nang chứa nhiệm vụ ngẫu nhiên',
  },
  {
    id: 'matrix',
    label: 'Ma Trận Giải Mã',
    subtitle: 'Chạy hệ thống giải mã 3 trục để khóa trúng nhiệm vụ',
  },
];

export const MISSIONS: MissionDefinition[] = [
  {
    id: 'bia',
    order: 1,
    title: 'Làm bìa',
    shortTitle: 'Làm bìa',
    sectionCode: 'Mục 01',
    slots: 1,
    deadline: 'Trước 21:00 Thứ Bảy, 12/12/2026',
    deadlineReason:
      'Hoàn thành trang bìa vào tối Thứ Bảy để đồng bộ sẵn sàng cho phần ghép báo cáo và PowerPoint.',
    summary:
      'Thiết kế trang bìa trang trọng, chuẩn mực cho tập bài báo cáo nghiên cứu Ngữ văn với tên đề tài nổi bật ở trung tâm.',
    hints: [
      'Bố cục chuẩn từ trên xuống dưới: (1) Tên Trường, Lớp, Tổ và Môn Ngữ văn ở phần đầu trang; (2) Dòng tiêu đề "BÀI BÁO CÁO NGHIÊN CỨU VĂN HỌC" kèm Tên đề tài in cỡ chữ lớn, rõ nét ở giữa trang: “Tìm hiểu về nhân vật anh hùng trong sử thi của Việt Nam”; (3) Tên Giáo viên hướng dẫn, Tổ trưởng, Nhóm thực hiện và Thời gian hoàn thành ở phần cuối trang.',
      'Phong cách mỹ thuật phù hợp chủ đề: Chọn khung viền hoặc hình nền chìm mang âm hưởng văn hóa sử thi Việt Nam (trống đồng Đông Sơn, hoa văn thổ cẩm Tây Nguyên, nhà rông) với bảng màu hài hòa (đỏ son – đen – vàng đồng hoặc nền giấy trang nhã), tránh rối mắt làm chìm chữ.',
      'Kiểm tra kỹ chính tả và quy tắc viết hoa: "Việt Nam", "Ngữ văn", tên riêng tác phẩm/nhân vật (nếu có minh họa trên bìa); căn lề trên dưới trái phải cân đối trên khổ A4.',
    ],
    checklist: [
      'Đủ thông tin hành chính: Trường, Lớp, Tổ, Môn Ngữ văn, Giáo viên hướng dẫn, Nhóm thực hiện.',
      'Tên đề tài nằm đúng trung tâm, nổi bật, chuẩn từng chữ.',
      'Họa tiết trang trí mang dấu ấn sử thi Việt Nam, chữ dễ đọc khi in hoặc chiếu.',
    ],
    accentShade: '#dc2626',
  },
  {
    id: 'ly-do',
    order: 2,
    title: 'Lý do chọn đề tài',
    shortTitle: 'Lý do chọn đề tài',
    sectionCode: 'Phần I',
    slots: 1,
    deadline: 'Trước 21:00 Thứ Bảy, 12/12/2026',
    deadlineReason:
      'Phần mở đầu hoàn thành trước 21:00 tối Thứ Bảy để định hướng phạm vi cho Nhiệm vụ 3, 5 và 7.',
    summary:
      'Viết phần mở đầu (Mục I) trình bày rõ ý nghĩa văn học, giá trị lịch sử – văn hóa và phạm vi nghiên cứu đề tài nhân vật anh hùng trong sử thi Việt Nam.',
    hints: [
      'Lý do về giá trị thể loại: Sử thi (anh hùng ca) là thể loại tự sự dân gian đồ sộ, lưu giữ ký ức lịch sử – văn hóa cộng đồng qua hình tượng người anh hùng kỳ vĩ (tiêu biểu như sử thi "Đăm Săn" của dân tộc Ê-đê, "Đẻ đất đẻ nước" của dân tộc Mường, "Xinh Nhã"...).',
      'Lý do về mạch kiến thức Ngữ văn (Lớp 10–12): Sử thi là nền tảng mở đầu cho truyền thống anh hùng trong văn học Việt Nam — từ sử thi dân gian lớp 10, kết nối tới người anh hùng yêu nước thời trung đại (Trần Quốc Tuấn, Lê Lợi, nghĩa sĩ Cần Giuộc ở lớp 10–11) và nhân vật mang khuynh hướng sử thi 1945–1975 (Tnú trong "Rừng xà nu", Việt và Chiến trong "Những đứa con trong gia đình" ở lớp 12).',
      'Lý do về ý nghĩa thực tiễn: Trong đời sống hiện đại, tìm hiểu anh hùng sử thi giúp người trẻ trân trọng cội nguồn văn hóa các dân tộc Việt Nam, học tập lý tưởng sống vì cộng đồng, lòng dũng cảm và sự trọng danh dự.',
      'Xác định phạm vi & mục đích ở cuối Phần I: Viết 1 đoạn chốt nêu rõ bài báo cáo khảo sát nhân vật anh hùng qua các sử thi tiêu biểu của Việt Nam (tập trung vào phẩm chất, nghệ thuật xây dựng nhân vật và sự tiếp nối qua các giai đoạn văn học) để dẫn mượt sang Phần II.',
    ],
    checklist: [
      'Trình bày mạch lạc đủ 3 góc độ: Giá trị văn học, Kết nối kiến thức 10–12, Ý nghĩa thực tiễn.',
      'Nêu rõ đối tượng và phạm vi sử thi Việt Nam sẽ tìm hiểu.',
      'Gửi lại các tài liệu/trích dẫn mở đầu (nếu có) cho 2 người chơi Nhiệm vụ 5 (Danh mục tham khảo).',
    ],
    accentShade: '#b91c1c',
  },
  {
    id: 'giai-quyet',
    order: 3,
    title: 'Giải quyết vấn đề',
    shortTitle: 'Giải quyết vấn đề',
    sectionCode: 'Phần II',
    slots: 2,
    deadline: 'Trước 12:00 Chủ Nhật, 13/12/2026',
    deadlineReason:
      'Phần nội dung trọng tâm và dài nhất; hai người chơi hoàn tất trước trưa Chủ Nhật để chuyển nguồn trích dẫn cho Nhiệm vụ 4, 5 và 7.',
    summary:
      'Trọng tâm của bài báo cáo: Phân tích toàn diện hình tượng nhân vật anh hùng trong sử thi Việt Nam từ đặc trưng, phẩm chất, dẫn chứng tác phẩm đến nghệ thuật và liên hệ mở rộng.',
    collaborationNote:
      'Nhiệm vụ gồm 2 người chơi: Nên chia rõ 2 mảng nội dung — Người 1 viết mục (1) Khái niệm, đặc trưng & (2) Phân tích nhân vật anh hùng qua các sử thi tiêu biểu; Người 2 viết mục (3) Đặc sắc nghệ thuật xây dựng nhân vật & (4) Liên hệ mạch nguồn anh hùng văn học lớp 10–12, sau đó ghép lại thống nhất giọng văn.',
    hints: [
      'Mục 1 — Khái niệm & vị thế nhân vật anh hùng sử thi: Nhân vật anh hùng sử thi không tách rời tập thể mà là đại diện tiêu biểu cho sức mạnh, ý chí, danh dự và khát vọng của cả thị tộc/buôn làng; hội tụ vẻ đẹp thể chất phi thường, lòng quả cảm, trọng danh dự và gắn bó mật thiết với cộng đồng.',
      'Mục 2 — Phân tích dẫn chứng tiêu biểu: (a) Đăm Săn (sử thi Ê-đê): Trong "Chiến thắng Mtao Mxây", chàng dám xông vào hang ổ kẻ thù giành lại vợ Hơ Nhị, giữ tinh thần thượng võ không đâm lén khi Mtao Mxây bước xuống, múa khiên dũng mãnh vượt đồi tranh – đồi lồ ô và nhờ Ông Trời chỉ kế dùng chày mòn phá giáp sắt để chiến thắng, sau đó quy tụ dân làng ăn mừng vang tiếng chiêng; trong "Đăm Săn đi bắt Nữ Thần Mặt Trời", chàng vượt Rừng Sáp Đen đầy hiểm nguy thể hiện khát vọng vươn tầm vũ trụ đầy bi tráng. (b) Mở rộng thêm Lang Cun Cần (sử thi Mường "Đẻ đất đẻ nước" — anh hùng văn hóa khai sáng lập mường bản) và Xinh Nhã (sử thi Tây Nguyên — đòi công lý cho cha và buôn làng).',
      'Mục 3 — Nghệ thuật xây dựng nhân vật: Không gian và thời gian sử thi rộng lớn, thiêng liêng; thủ pháp phóng đại (khoa trương) tầm vóc, bước chạy, sức ăn, tiếng chiêng; hệ thống so sánh ví von lấy chuẩn từ thiên nhiên hùng vĩ (núi rừng, sấm sét, thác đổ, cây tùng/kơ-nia); phép lặp – trùng điệp câu chữ và nhịp kể khan (Ê-đê) / mo (Mường) hào hùng.',
      'Mục 4 — Liên hệ bao quát kiến thức Ngữ văn 10–12: Chỉ rõ dòng chảy cảm hứng anh hùng qua các thời kỳ (không đồng nhất thể loại): từ anh hùng sử thi dân gian → anh hùng yêu nước trung đại như Trần Quốc Tuấn ("Hịch tướng sĩ"), nghĩa quân Lam Sơn/Lê Lợi ("Bình Ngô đại cáo" — Nguyễn Trãi), người nghĩa sĩ nông dân ("Văn tế nghĩa sĩ Cần Giuộc" — Nguyễn Đình Chiểu) → hình tượng mang "khuynh hướng sử thi" giai đoạn 1945–1975 như Tnú ("Rừng xà nu" — Nguyễn Trung Thành), Việt và Chiến ("Những đứa con trong gia đình" — Nguyễn Thi), và hình tượng nhân dân làm nên "Đất Nước" (Nguyễn Khoa Điềm).',
    ],
    checklist: [
      '2 người chơi phân chia rõ 4 tiểu mục để không bị trùng lặp hoặc bỏ sót ý.',
      'Có dẫn chứng cụ thể, trích đúng tên nhân vật – chi tiết – tác phẩm sử thi Việt Nam.',
      'Phân tích đủ cả Nội dung (phẩm chất, chiến công), Nghệ thuật (khoa trương, so sánh, trùng điệp) và Liên hệ lớp 10–12.',
      'Gửi đầy đủ tên sách, SGK, bài viết đã trích dẫn cho 2 người chơi Nhiệm vụ 5 (Danh mục tham khảo).',
    ],
    accentShade: '#991b1b',
  },
  {
    id: 'ket-luan',
    order: 4,
    title: 'Kết luận',
    shortTitle: 'Kết luận',
    sectionCode: 'Phần III',
    slots: 1,
    deadline: 'Trước 15:00 Chủ Nhật, 13/12/2026',
    deadlineReason:
      'Tổng hợp từ Phần I và Phần II vào chiều Chủ Nhật để kịp chuyển nội dung sang PowerPoint.',
    summary:
      'Tổng kết những phát hiện cốt lõi từ Phần II, khẳng định giá trị trường tồn của hình tượng anh hùng sử thi và nêu thông điệp cho thế hệ trẻ.',
    hints: [
      'Khái quát lại 3 kết quả chính đã làm rõ ở Phần II: (1) Anh hùng sử thi Việt Nam là kết tinh cao đẹp giữa sức mạnh cá nhân và lý tưởng cộng đồng; (2) Nghệ thuật khoa trương, so sánh thiên nhiên và trùng điệp tạo nên vẻ đẹp kỳ vĩ, tráng lệ; (3) Tinh thần anh hùng ấy tiếp tục chảy xuyên suốt đến văn học trung đại và văn học hiện đại (lớp 10–12).',
      'Đánh giá ý nghĩa văn hóa – giáo dục: Bồi đắp lòng tự hào dân tộc, tinh thần đoàn kết và bản lĩnh vượt qua thử thách cho học sinh.',
      'Nêu thông điệp bảo tồn di sản: Trân trọng, tìm đọc và gìn giữ kho tàng sử thi các dân tộc Việt Nam (như không gian kể khan Tây Nguyên, sử thi Mường...) trong đời sống hiện đại.',
      'Đọc kỹ bản nháp Phần I và Phần II trước khi chốt câu chữ để thuật ngữ và tên tác phẩm khớp 100%, tuyệt đối không thêm luận điểm mới chưa từng phân tích ở Phần II.',
    ],
    checklist: [
      'Tổng hợp được đầy đủ giá trị nội dung, nghệ thuật và liên hệ mở rộng từ Phần II.',
      'Không đưa kiến thức mới rời rạc vào phần kết luận.',
      'Văn phong cô đọng, trang trọng, tạo dư âm chốt bài rõ ràng.',
    ],
    accentShade: '#dc2626',
  },
  {
    id: 'tham-khao',
    order: 5,
    title: 'Danh mục tài liệu tham khảo',
    shortTitle: 'Danh mục tham khảo',
    sectionCode: 'Phần IV',
    slots: 2,
    deadline: 'Trước 17:00 Chủ Nhật, 13/12/2026',
    deadlineReason:
      'Nhận đầy đủ nguồn trích dẫn từ Nhiệm vụ 2 & 3 vào trưa Chủ Nhật, chuẩn hóa A–Z xong trước 17:00 chiều Chủ Nhật.',
    summary:
      'Tổng hợp, kiểm chứng và trình bày chuẩn quy cách toàn bộ sách giáo khoa, văn bản sử thi, công trình nghiên cứu và bài viết tham khảo của bài báo cáo.',
    collaborationNote:
      'LƯU Ý BẮT BUỘC: Khi 2 người chơi chọn trúng nhiệm vụ này, phải hợp tác chặt chẽ làm cùng người chơi Nhiệm vụ 2 (Lý do chọn đề tài) và Nhiệm vụ 3 (Giải quyết vấn đề) để thu thập chính xác mọi nguồn tài liệu, trích dẫn và bài viết tham khảo đã dùng.',
    hints: [
      'Đáp ứng đúng yêu cầu đề cương: Phần IV phải thể hiện rõ cả Danh mục tài liệu tham khảo (văn bản gốc, sách, giáo trình) và nguồn các Bài viết tham khảo (bài nghiên cứu, tạp chí, học liệu đã sử dụng).',
      'Phân loại thành 3 nhóm nguồn tin cậy: (1) SGK Ngữ văn 10 (Kết nối tri thức với cuộc sống / Chân trời sáng tạo / Cánh diều) và tuyển tập sử thi gốc ("Đăm Săn", "Đẻ đất đẻ nước", "Kho tàng sử thi Tây Nguyên"); (2) Sách nghiên cứu chuyên khảo uy tín của các học giả như Phan Đăng Nhật ("Sử thi Tây Nguyên"), Đỗ Bình Trị, Chu Xuân Diên, Nguyễn Xuân Kính, Ngô Đức Thịnh; (3) Bài viết tham khảo trên Tạp chí Văn học, Tạp chí Văn hóa dân gian hoặc cổng học liệu chính thống (hạn chế nguồn blog trôi nổi).',
      'Trình bày đúng mẫu trích dẫn và xếp theo thứ tự chữ cái A–Z: Với sách: Tên tác giả (Năm). Tên sách (in nghiêng). Nơi xuất bản: Nhà xuất bản. Với bài viết tham khảo: Tên tác giả (Năm). "Tên bài viết". Tên tạp chí/trang web, <đường dẫn>, ngày truy cập.',
      'Phối hợp chia việc giữa 2 người: 1 người thu nhận toàn bộ nguồn trích dẫn trực tiếp từ Nhiệm vụ 2 và Nhiệm vụ 3; 1 người chuẩn hóa định dạng, rà soát không để sót nguồn đã trích trong bài hoặc liệt kê nguồn thừa không dùng.',
    ],
    checklist: [
      'Đã làm việc trực tiếp với người làm Nhiệm vụ 2 và 2 người làm Nhiệm vụ 3.',
      'Có đủ cả tài liệu sách/SGK lẫn mục Bài viết tham khảo uy tín.',
      'Sắp xếp đúng thứ tự A–Z, ghi đầy đủ Tác giả, Năm, Tên tài liệu, NXB/Nguồn công bố.',
    ],
    accentShade: '#7f1d1d',
  },
  {
    id: 'danh-sach',
    order: 6,
    title: 'Làm danh sách nhóm và bảng điểm',
    shortTitle: 'Danh sách & bảng điểm',
    sectionCode: 'Phần V',
    slots: 1,
    deadline: 'Trước 19:00 Chủ Nhật, 13/12/2026',
    deadlineReason:
      'Hoàn tất danh sách 11 thành viên và khung chấm điểm vào tối Chủ Nhật trước khi ghép tổng thể.',
    summary:
      'Hoàn thiện trang Danh sách nhóm (đủ 11 thành viên gồm Tổ trưởng + 10 Người chơi) và thiết kế Bảng chấm điểm đánh giá minh bạch.',
    hints: [
      'Lập bảng Danh sách nhóm đủ 11 thành viên dựa theo kết quả trên Bảng Phân Công Chính: Ghi rõ STT | Họ và tên | Vai trò / Nhiệm vụ đảm nhận (dòng 1 là Tổ trưởng điều phối chung, tiếp theo là 10 Người chơi kèm đúng tên nhiệm vụ của từng người) | Tiến độ hoàn thành.',
      'Thiết kế Bảng chấm điểm thành viên gồm các cột tiêu chí rõ ràng: Đúng hạn (2đ) | Chất lượng nội dung & dẫn chứng (4đ) | Hình thức trình bày (2đ) | Tinh thần phối hợp nhóm (2đ) | Tổng điểm (10đ) | Ghi chú đánh giá.',
      'Bổ sung Khung bảng điểm tổng hợp cho tập bài báo cáo (chừa cột điểm trống cho Giáo viên chấm) liệt kê đầy đủ các phần: Trang bìa, I. Lý do chọn đề tài, II. Giải quyết vấn đề, III. Kết luận, IV. Danh mục tài liệu & Bài viết tham khảo, V. Danh sách nhóm, và Thuyết trình PowerPoint.',
      'Đối chiếu cùng Người kiểm tra tổng cuối cùng (Nhiệm vụ 8) và Tổ trưởng để cập nhật trung thực mức độ hoàn thành của từng thành viên.',
    ],
    checklist: [
      'Đủ chính xác 11 thành viên (Tổ trưởng + 10 Người chơi đúng họ tên và nhiệm vụ).',
      'Có cả bảng chấm điểm đóng góp thành viên lẫn khung tiêu chí chấm tập báo cáo.',
      'Kẻ bảng ngay ngắn, dễ nhìn, không nhầm lẫn tên hoặc cột điểm.',
    ],
    accentShade: '#b91c1c',
  },
  {
    id: 'powerpoint',
    order: 7,
    title: 'Làm PowerPoint thuyết trình',
    shortTitle: 'PowerPoint thuyết trình',
    sectionCode: 'Thuyết trình',
    slots: 1,
    deadline: 'Trước 15:00 Thứ Hai, 14/12/2026',
    deadlineReason:
      'Tổng hợp nội dung từ Nhiệm vụ 1–6 vào tối Chủ Nhật đến đầu giờ chiều Thứ Hai, bàn giao trước 15:00 để kịp kiểm định tổng.',
    summary:
      'Thiết kế bộ slide PowerPoint trực quan, cô đọng, có hình ảnh minh họa sử thi để phục vụ phần thuyết trình báo cáo của nhóm.',
    collaborationNote:
      'YÊU CẦU BẮT BUỘC: Người chơi này phải chủ động hợp tác với TẤT CẢ các người chơi làm nhiệm vụ khác để thu thập thông tin, luận điểm, trích dẫn và bảng biểu đưa vào bài thuyết trình.',
    hints: [
      'Cấu trúc gợi ý 10–12 slide mạch lạc: Slide 1 (Bìa đề tài & Tên nhóm) → Slide 2 (I. Lý do chọn đề tài) → Slide 3 (Khái niệm & đặc trưng anh hùng sử thi) → Slide 4–6 (II. Phân tích nhân vật: Đăm Săn, Lang Cun Cần / Xinh Nhã kèm câu trích nổi bật) → Slide 7 (Nghệ thuật xây dựng nhân vật sử thi) → Slide 8 (Liên hệ mạch nguồn anh hùng Ngữ văn 10–12) → Slide 9 (III. Kết luận & Thông điệp) → Slide 10 (IV. Tài liệu tham khảo & V. Danh sách nhóm).',
      'Nguyên tắc thiết kế trực quan: Không chép nguyên cả trang văn bản lên slide; chuyển thành từ khóa ngắn (4–5 ý/slide), sơ đồ tư duy, bảng so sánh phẩm chất – nghệ thuật và hình ảnh minh họa chất lượng cao (trống đồng, nhà rông, tranh sử thi Tây Nguyên).',
      'Đảm bảo khả năng đọc khi trình chiếu: Dùng bảng màu đồng bộ (ví dụ đỏ son – vàng đồng – nền tối hoặc kem cổ điển), cỡ chữ tiêu đề ≥ 28pt, nội dung ≥ 18–20pt, chuẩn bị thêm ghi chú lời dẫn (Speaker Notes) cho người thuyết trình.',
      'Quy trình phối hợp: Chủ động nhắn thu tóm tắt từ Người chơi Nhiệm vụ 1–6 ngay khi họ xong bản nháp; gửi file PowerPoint hoàn thiện cho Người kiểm tra tổng (Nhiệm vụ 8) rà soát lỗi font, chính tả và sự khớp thông tin trước buổi thuyết trình.',
    ],
    checklist: [
      'Đã liên hệ và tổng hợp đủ nội dung từ tất cả các người chơi khác.',
      'Slide cô đọng, có sơ đồ/hình ảnh minh họa, không tràn chữ hoặc lỗi font tiếng Việt.',
      'Đã gửi cho Nhiệm vụ 8 kiểm tra chéo với bài báo cáo giấy/Word.',
    ],
    accentShade: '#ef4444',
  },
  {
    id: 'kiem-tra',
    order: 8,
    title: 'Người kiểm tra tổng cuối cùng',
    shortTitle: 'Kiểm tra tổng cuối',
    sectionCode: 'Kiểm định',
    slots: 1,
    deadline: 'Trước 18:30 Thứ Hai, 14/12/2026',
    deadlineReason:
      'Rà soát toàn bộ báo cáo + PowerPoint từ 15:00–18:30 Thứ Hai và gửi báo cáo trung thực cho Tổ trưởng trước 19:00 Thứ Hai, 14/12/2026.',
    summary:
      'Kiểm tra lại toàn bộ thông tin, độ chính xác của kiến thức Ngữ văn, lỗi chính tả, sự thống nhất giữa báo cáo và PowerPoint, sau đó báo cáo trung thực lại cho tổ trưởng.',
    hints: [
      'Kiểm tra đủ thành phần bắt buộc của tập bài báo cáo: Có đầy đủ Bìa (tên đề tài), I. Lý do chọn đề tài, II. Giải quyết vấn đề, III. Kết luận, IV. Danh mục tài liệu tham khảo (bao gồm cả Bài viết tham khảo), V. Danh sách nhóm (đủ 11 người) và bảng chấm điểm, cùng bộ PowerPoint thuyết trình chưa.',
      'Thẩm định độ chính xác kiến thức Ngữ văn (bao quát lớp 10–12): Soát kỹ tên riêng nhân vật, tác phẩm, dân tộc và tác giả — như Đăm Săn, Mtao Mxây, Hơ Nhị, Nữ Thần Mặt Trời (Ê-đê); Lang Cun Cần trong "Đẻ đất đẻ nước" (Mường); Xinh Nhã; "Bình Ngô đại cáo" (Nguyễn Trãi); "Rừng xà nu" (Nguyễn Trung Thành); "Những đứa con trong gia đình" (Nguyễn Thi); "Đất Nước" (Nguyễn Khoa Điềm) — bảo đảm trích dẫn đúng ngữ cảnh, không lẫn lộn thể loại.',
      'Kiểm tra sự đồng bộ & hình thức trình bày: Đối chiếu bài báo cáo với slide PowerPoint (Nhiệm vụ 7) và danh mục tài liệu (Nhiệm vụ 5) xem tên gọi, số liệu, luận điểm và thứ tự đánh mục I–V có khớp 100% không; rà lỗi chính tả, ngắt câu, cỡ chữ.',
      'Báo cáo trung thực lại cho Tổ trưởng: Lập đánh giá khách quan tình hình từng phần (mục nào đạt chuẩn, mục nào cần chỉnh sửa, ai hoàn thành đúng hạn hoặc chưa hoàn thiện) gửi thẳng cho Tổ trưởng trước 19:00 Thứ Hai, 14/12/2026.',
    ],
    checklist: [
      'Đã rà soát toàn bộ từ trang Bìa, Phần I–V đến file PowerPoint thuyết trình.',
      'Đã kiểm chứng tên riêng, trích dẫn và kiến thức Ngữ văn lớp 10–12.',
      'Đã gửi báo cáo đánh giá trung thực tiến độ & chất lượng cho Tổ trưởng trước 18:30 Thứ Hai (14/12/2026).',
    ],
    accentShade: '#991b1b',
  },
];

export const MISSION_MAP: Record<string, MissionDefinition> = Object.fromEntries(
  MISSIONS.map((m) => [m.id, m]),
);
