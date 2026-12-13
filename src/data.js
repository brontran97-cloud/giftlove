export const categories = [
  {
    id: "proposal",
    number: "01",
    title: "Cầu hôn & tỏ tình",
    english: "PROPOSAL & CONFESSION",
    subtitle: "Để một câu hỏi quan trọng có khoảnh khắc của riêng nó.",
    theme: "rose",
    symbol: "♡",
    prompts: [
      { key: "firstMeet", label: "Hai bạn gặp nhau lần đầu như thế nào?", placeholder: "Kể về nơi gặp, ấn tượng đầu tiên hoặc điều khiến bạn nhớ mãi…" },
      { key: "favoriteMemory", label: "Kỷ niệm nào khiến bạn muốn giữ lại nhất?", placeholder: "Một chuyến đi, một ngày bình thường, một câu nói…" },
      { key: "whatILove", label: "Bạn yêu hoặc trân trọng điều gì ở người ấy?", placeholder: "Có thể là một thói quen nhỏ mà chỉ bạn nhận ra…" },
      { key: "promise", label: "Bạn muốn hứa điều gì cho chặng đường tiếp theo?", placeholder: "Một lời hứa chân thành, không cần hoa mỹ…" }
    ],
    defaultBlocks: ["opening", "story", "gallery", "letter", "final"],
    finalLabel: "Câu hỏi / lời tỏ tình cuối cùng",
    finalPlaceholder: "Em có đồng ý cùng anh viết tiếp câu chuyện này không?"
  },
  {
    id: "love",
    number: "02",
    title: "Thư tình & lời yêu thương",
    english: "LOVE LETTERS",
    subtitle: "Những lời có thể mở lại vào đúng lúc người ấy cần.",
    theme: "blush",
    symbol: "✉",
    prompts: [
      { key: "firstMeet", label: "Bạn muốn nhắc người ấy nhớ về khoảnh khắc nào?", placeholder: "Một lần gặp, một tin nhắn, một buổi hẹn…" },
      { key: "favoriteMemory", label: "Một điều nhỏ ở người ấy khiến bạn mỉm cười?", placeholder: "Một thói quen, cách nói chuyện hoặc điều rất riêng…" },
      { key: "whatILove", label: "Khi xa nhau, bạn muốn người ấy nhớ điều gì?", placeholder: "Viết điều bạn muốn người ấy đọc lại khi nhớ bạn…" },
      { key: "promise", label: "Điều bạn muốn cùng nhau làm trong tương lai?", placeholder: "Một chuyến đi, một kế hoạch hoặc một lời hứa…" }
    ],
    defaultBlocks: ["opening", "openWhen", "memory", "gallery", "letter", "audio", "final"],
    finalLabel: "Lời nhắn cuối cùng",
    finalPlaceholder: "Dù hôm nay thế nào, hãy nhớ rằng luôn có người thương bạn…"
  },
  {
    id: "family",
    number: "03",
    title: "Quà tặng gia đình",
    english: "FAMILY LOVE",
    subtitle: "Gom những khoảnh khắc bình dị thành một món quà để lưu giữ.",
    theme: "sage",
    symbol: "⌂",
    prompts: [
      { key: "firstMeet", label: "Bạn muốn bắt đầu câu chuyện gia đình từ đâu?", placeholder: "Một căn nhà, một bữa cơm, một dịp sum họp…" },
      { key: "favoriteMemory", label: "Kỷ niệm gia đình nào bạn nhớ nhất?", placeholder: "Một chuyến đi, ngày lễ hoặc khoảnh khắc giản dị…" },
      { key: "whatILove", label: "Bạn muốn cảm ơn người thân vì điều gì?", placeholder: "Một sự hy sinh, lời dạy, thói quen chăm sóc…" },
      { key: "promise", label: "Bạn mong gia đình sẽ có thêm những điều gì?", placeholder: "Sức khỏe, những chuyến đi, nhiều bữa cơm…" }
    ],
    defaultBlocks: ["opening", "story", "gallery", "letter", "audio", "final"],
    finalLabel: "Lời chúc dành cho gia đình",
    finalPlaceholder: "Mong nhà mình luôn có thật nhiều ngày được ở bên nhau…"
  },
  {
    id: "christmas",
    number: "04",
    title: "Quà Giáng sinh",
    english: "CHRISTMAS GIFTS",
    subtitle: "Một mùa Noel có lời chúc riêng từ những người thân yêu.",
    theme: "pine",
    symbol: "✳",
    prompts: [
      { key: "firstMeet", label: "Điều gì trong năm nay khiến bạn biết ơn?", placeholder: "Một người, một sự kiện hoặc một điều nhỏ…" },
      { key: "favoriteMemory", label: "Khoảnh khắc đáng nhớ nhất của năm?", placeholder: "Một chuyến đi, bữa tiệc hoặc ngày đoàn tụ…" },
      { key: "whatILove", label: "Bạn muốn gửi lời cảm ơn đến ai? Vì sao?", placeholder: "Viết về điều người đó đã làm cho bạn…" },
      { key: "promise", label: "Điều ước của bạn cho mùa lễ và năm mới?", placeholder: "Một mong ước thật lòng cho người nhận…" }
    ],
    defaultBlocks: ["opening", "yearReview", "gallery", "ornaments", "letter", "audio", "final"],
    finalLabel: "Lời chúc Giáng sinh / năm mới",
    finalPlaceholder: "Chúc bạn một mùa Giáng sinh bình an và một năm mới nhiều điều lành…"
  }
];

export const styles = [
  { id: "warm", name: "Ấm áp", description: "Gần gũi, dịu dàng", swatch: "#d5a77d" },
  { id: "romantic", name: "Lãng mạn", description: "Hoa, ánh nến, sắc hồng", swatch: "#c77f8c" },
  { id: "playful", name: "Vui nhộn", description: "Tươi sáng, tinh nghịch", swatch: "#d9bc58" },
  { id: "elegant", name: "Thanh lịch", description: "Tối giản, tinh tế", swatch: "#8d9b8c" },
  { id: "nostalgic", name: "Hoài niệm", description: "Ảnh phim, giấy thư", swatch: "#a77a5b" },
  { id: "festive", name: "Giáng sinh", description: "Xanh thông, đỏ rượu, ánh vàng", swatch: "#31594b" }
];

export const blockDefinitions = [
  { id: "opening", title: "Mở đầu", detail: "Lời chào và tên người nhận", icon: "✳" },
  { id: "story", title: "Câu chuyện của bạn", detail: "Lần gặp đầu và điều đáng nhớ", icon: "⌁" },
  { id: "memory", title: "Một kỷ niệm", detail: "Một khoảnh khắc muốn nhắc lại", icon: "♡" },
  { id: "openWhen", title: "Thư mở khi…", detail: "Những lời nhắn cho từng hoàn cảnh", icon: "✉" },
  { id: "yearReview", title: "Nhìn lại một năm", detail: "Những điều đáng biết ơn", icon: "✦" },
  { id: "gallery", title: "Album ảnh", detail: "Những hình ảnh được chọn", icon: "▧" },
  { id: "ornaments", title: "Cây thông lời chúc", detail: "Mỗi món trang trí cất một thông điệp", icon: "✳" },
  { id: "advent", title: "Lịch 24 ngày", detail: "Mỗi ngày mở một lời nhắn", icon: "▦" },
  { id: "letter", title: "Lá thư", detail: "Điều bạn muốn nói bằng lời", icon: "✉" },
  { id: "audio", title: "Lời nhắn âm thanh", detail: "Giọng nói của chính bạn", icon: "♫" },
  { id: "video", title: "Video", detail: "Một đoạn video riêng", icon: "▷" },
  { id: "final", title: "Món quà cuối", detail: "Câu hỏi, lời hứa hoặc lời chúc", icon: "✧" }
];

export const templates = [
  { id: "proposal-story", category: "proposal", title: "Câu chuyện của chúng mình", type: "Câu chuyện tương tác", description: "Từ lần đầu gặp đến câu hỏi quan trọng nhất.", theme: "template-rose", tag: "Dành cho khoảnh khắc lớn", blocks: ["opening", "story", "gallery", "letter", "final"] },
  { id: "proposal-quiet", category: "proposal", title: "Một câu hỏi riêng tư", type: "Lá thư mở", description: "Một không gian lặng, đủ để nói điều khó nói.", theme: "template-night", tag: "Tinh tế", blocks: ["opening", "gallery", "letter", "final"] },
  { id: "love-open-when", category: "love", title: "Mở khi bạn cần", type: "Bộ thư mở theo dịp", description: "Gửi những lời nhắn cho từng khoảnh khắc khác nhau.", theme: "template-paper", tag: "Có thể mở lại", blocks: ["opening", "openWhen", "gallery", "letter", "final"] },
  { id: "love-timeline", category: "love", title: "Những ngày mình có nhau", type: "Album kỷ niệm", description: "Ảnh, câu chuyện và những điều bạn trân trọng.", theme: "template-blush", tag: "Kỷ niệm", blocks: ["opening", "story", "memory", "gallery", "letter", "final"] },
  { id: "family-album", category: "family", title: "Nhà mình qua từng năm", type: "Album gia đình", description: "Gom ảnh, lời cảm ơn và ký ức của cả nhà.", theme: "template-sage", tag: "Lưu giữ", blocks: ["opening", "yearReview", "gallery", "letter", "audio", "final"] },
  { id: "family-thanks", category: "family", title: "Điều con muốn nói", type: "Lá thư gia đình", description: "Một lời cảm ơn dành cho cha mẹ, ông bà hoặc anh chị em.", theme: "template-home", tag: "Từ trái tim", blocks: ["opening", "letter", "audio", "final"] },
  { id: "christmas-tree", category: "christmas", title: "Cây thông lời chúc", type: "Cây thông tương tác", description: "Mỗi món trang trí cất một lời nhắn bí mật.", theme: "template-pine", tag: "Mùa lễ", blocks: ["opening", "yearReview", "ornaments", "gallery", "letter", "final"] },
  { id: "christmas-advent", category: "christmas", title: "24 ngày điều lành", type: "Lịch Advent", description: "Mỗi ngày mở một lời chúc hoặc kỷ niệm nhỏ.", theme: "template-gold", tag: "Đếm ngược Noel", blocks: ["opening", "advent", "letter", "final"] }
];

export const steps = ["Dịp & người nhận", "Phong cách cảm xúc", "Câu chuyện riêng", "Ảnh & âm thanh", "Sắp xếp trải nghiệm", "Xem trước", "Lưu & xuất quà"];
