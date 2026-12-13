import { categories, styles, blockDefinitions, templates, steps } from "./data.js";
import { saveDraft, listDrafts, deleteDraft } from "./storage.js";
import { createGiftHtml, downloadFile } from "./export.js";
import { parseInstagramUrl } from "./instagram.js";

const API_BASE = "https://giftlove-api.brontran97.workers.dev";
const byId = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const makeId = () => crypto.randomUUID?.() ?? `gift-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const state = {
  currentStep: 0,
  gift: createEmptyGift(),
  previewOpen: false,
  pendingFiles: 0,
  instagram: { url: "", loaded: false, filter: "ALL", selected: [], expanded: null, username: "" }
};

function createEmptyGift() {
  return {
    id: makeId(),
    category: "love",
    template: "love-open-when",
    recipientName: "",
    senderName: "",
    relationship: "Người yêu",
    title: "Một món quà dành riêng cho bạn",
    subtitle: "Có vài điều mình muốn gửi đến bạn theo một cách thật đặc biệt.",
    mood: "warm",
    story: {
      firstMeet: "",
      favoriteMemory: "",
      whatILove: "",
      promise: "",
      opening: "",
      letter: "",
      finalMessage: "",
      openWhenLetters: [
        { label: "Mở khi bạn nhớ mình", message: "" },
        { label: "Mở khi bạn mệt mỏi", message: "" },
        { label: "Mở khi bạn cần một lời động viên", message: "" }
      ],
      ornamentMessages: ["", "", "", ""],
      adventMessages: []
    },
    media: [],
    instagramSource: null,
    instagramEmbeds: [],
    instagramProfileUrl: "",
    blocks: ["opening", "story", "gallery", "letter", "audio", "final"],
    privacy: "private",
    createdAt: new Date().toISOString()
  };
}

function categoryById(id) { return categories.find((item) => item.id === id) ?? categories[1]; }
function templateById(id) { return templates.find((item) => item.id === id) ?? templates[2]; }
function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

function renderCollections() {
  byId("collectionGrid").innerHTML = categories.map((category) => `
    <button class="collection-card ${category.theme}" data-category="${category.id}" type="button">
      <span class="collection-number">${category.number} / 04</span>
      <span class="collection-symbol">${category.symbol}</span>
      <span class="collection-title">${category.title}</span>
      <span class="collection-subtitle">${category.subtitle}</span>
      <span class="collection-arrow">Bắt đầu tạo <b>↗</b></span>
    </button>`).join("");
}

function openBuilder(categoryId = null) {
  state.currentStep = 0;
  state.gift = createEmptyGift();
  state.instagram = { url: "", loaded: false, filter: "ALL", selected: [], expanded: null, username: "" };
  if (categoryId) {
    state.gift.category = categoryId;
    state.gift.template = templates.find((item) => item.category === categoryId)?.id ?? state.gift.template;
    state.gift.blocks = [...categoryById(categoryId).defaultBlocks];
  }
  byId("builderOverlay").classList.add("open");
  byId("builderOverlay").setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  renderStep();
}

function closeBuilder() {
  byId("builderOverlay").classList.remove("open");
  byId("builderOverlay").setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function renderStepList() {
  byId("stepList").innerHTML = steps.map((name, index) => `
    <li class="${index === state.currentStep ? "active" : ""} ${index < state.currentStep ? "complete" : ""}">
      <span>${index < state.currentStep ? "✓" : String(index + 1).padStart(2, "0")}</span>${name}
    </li>`).join("");
  byId("stepLabel").textContent = `BƯỚC ${state.currentStep + 1} / ${steps.length}`;
  byId("progressFill").style.width = `${((state.currentStep + 1) / steps.length) * 100}%`;
  byId("backStep").disabled = state.currentStep === 0;
  byId("nextStep").textContent = state.currentStep === steps.length - 1 ? "Hoàn tất" : "Tiếp tục →";
}

function renderStep() {
  renderStepList();
  const renderers = [renderOccasionStep, renderMoodStep, renderStoryStep, renderMediaStep, renderSequenceStep, renderPreviewStep, renderExportStep];
  byId("builderContent").innerHTML = renderers[state.currentStep]();
  if (state.currentStep === 6 && state.gift.lastShareUrl) renderShareQr(state.gift.lastShareUrl);
  bindStepEvents();
  byId("builderMainScroll")?.scrollTo?.(0, 0);
}

function renderOccasionStep() {
  const selected = state.gift.category;
  const categoryTemplates = templates.filter((item) => item.category === selected);
  return `
    <div class="step-heading"><div class="eyebrow">BƯỚC 01 · CHỌN ĐIỂM BẮT ĐẦU</div><h1>Món quà này dành cho <em>dịp nào?</em></h1><p>Chọn dịp phù hợp nhất. Bạn có thể thay đổi mẫu quà ở bước sau.</p></div>
    <div class="choice-grid category-choice">${categories.map((item) => `
      <button class="choice-card ${item.id === selected ? "selected" : ""}" data-pick-category="${item.id}" type="button">
        <span class="choice-symbol">${item.symbol}</span><span class="choice-title">${item.title}</span><span class="choice-description">${item.subtitle}</span>
      </button>`).join("")}</div>
    <div class="form-divider"></div>
    <div class="field-grid two-columns">
      <label class="field"><span>Tên người nhận <i>*</i></span><input id="recipientName" maxlength="80" placeholder="Ví dụ: Minh Anh" value="${escapeHtml(state.gift.recipientName)}" /></label>
      <label class="field"><span>Tên người gửi</span><input id="senderName" maxlength="80" placeholder="Ví dụ: Người luôn thương bạn" value="${escapeHtml(state.gift.senderName)}" /></label>
      <label class="field"><span>Mối quan hệ</span><select id="relationship">${["Người yêu", "Vợ / chồng", "Người mình thích", "Cha mẹ", "Ông bà", "Anh chị em", "Bạn thân", "Gia đình", "Khác"].map((value) => `<option ${state.gift.relationship === value ? "selected" : ""}>${value}</option>`).join("")}</select></label>
      <label class="field"><span>Tiêu đề món quà</span><input id="giftTitle" maxlength="100" value="${escapeHtml(state.gift.title)}" placeholder="Một món quà dành riêng cho bạn" /></label>
    </div>
    <div class="template-picker"><div class="field-caption">CHỌN MẪU KHỞI ĐẦU</div><div class="template-grid">${categoryTemplates.map((item) => `
      <button type="button" class="template-card ${state.gift.template === item.id ? "selected" : ""}" data-template="${item.id}">
        <span class="template-art ${item.theme}"><i>${categoryById(item.category).symbol}</i><small>${item.tag}</small></span>
        <strong>${item.title}</strong><small>${item.type}</small><p>${item.description}</p>
      </button>`).join("")}</div></div>`;
}

function renderMoodStep() {
  return `
    <div class="step-heading"><div class="eyebrow">BƯỚC 02 · CHỌN CẢM XÚC</div><h1>Bạn muốn người nhận <em>cảm thấy thế nào?</em></h1><p>Phong cách sẽ định hình màu sắc, nhịp điệu và không khí của món quà.</p></div>
    <div class="mood-grid">${styles.map((item) => `
      <button type="button" class="mood-card ${state.gift.mood === item.id ? "selected" : ""}" data-mood="${item.id}">
        <span class="mood-swatch" style="--swatch:${item.swatch}"></span><strong>${item.name}</strong><small>${item.description}</small>
      </button>`).join("")}</div>
    <div class="field-grid two-columns mood-extra">
      <label class="field"><span>Lời mở đầu</span><textarea id="openingText" rows="3" maxlength="500" placeholder="Ví dụ: Có một điều mình đã muốn nói với bạn từ lâu…">${escapeHtml(state.gift.story.opening)}</textarea></label>
      <label class="field"><span>Một câu giới thiệu ngắn</span><textarea id="subtitleText" rows="3" maxlength="240" placeholder="Một vài dòng để người nhận biết món quà này dành cho họ.">${escapeHtml(state.gift.subtitle)}</textarea></label>
    </div>
    <div class="privacy-card"><span>♧</span><div><strong>Quyền riêng tư</strong><p>Ở bản thử nghiệm, dữ liệu được lưu trên thiết bị. Chế độ link riêng, bảo vệ mật khẩu và chia sẻ theo nhóm sẽ được bật khi kết nối backend.</p></div></div>`;
}

function renderStoryStep() {
  const category = categoryById(state.gift.category);
  return `
    <div class="step-heading"><div class="eyebrow">BƯỚC 03 · ĐIỀU CHỈ CÓ BẠN BIẾT</div><h1>Hãy kể một chút về <em>câu chuyện này.</em></h1><p>Không cần viết thật hay. Chỉ cần thật lòng. Bỏ qua câu hỏi nào không phù hợp.</p></div>
    <div class="story-prompt-list">${category.prompts.map((prompt, index) => `
      <label class="story-prompt"><span class="prompt-number">0${index + 1}</span><span class="prompt-body"><strong>${prompt.label}</strong><textarea data-story-key="${prompt.key}" rows="3" maxlength="1200" placeholder="${prompt.placeholder}">${escapeHtml(state.gift.story[prompt.key])}</textarea></span></label>`).join("")}</div>
    ${state.gift.template === "love-open-when" ? `<div class="special-fields"><div class="field-caption">BỘ THƯ “MỞ KHI…”</div>${state.gift.story.openWhenLetters.map((item, index) => `<label class="field"><span>${escapeHtml(item.label)}</span><textarea rows="2" data-open-when="${index}" placeholder="Viết một lời nhắn ngắn dành cho khoảnh khắc này…">${escapeHtml(item.message)}</textarea></label>`).join("")}</div>` : ""}
    ${state.gift.template === "christmas-tree" ? `<div class="special-fields"><div class="field-caption">LỜI CHÚC TRONG CÁC MÓN TRANG TRÍ</div>${state.gift.story.ornamentMessages.map((message, index) => `<label class="field"><span>Món trang trí ${index + 1}</span><input type="text" maxlength="180" data-ornament="${index}" value="${escapeHtml(message)}" placeholder="Một lời chúc nhỏ…" /></label>`).join("")}</div>` : ""}
    ${state.gift.template === "christmas-advent" ? `<label class="field special-fields"><span>Lời nhắn cho lịch 24 ngày</span><textarea id="adventMessages" rows="8" placeholder="Mỗi dòng là một lời nhắn. Có thể nhập tối đa 24 dòng.
Ví dụ:
Ngày 1 — Mong bạn có một ngày dịu dàng.
Ngày 2 — Cảm ơn vì đã luôn ở đây.">${escapeHtml(state.gift.story.adventMessages.join("\n"))}</textarea><small class="field-hint">Bản MVP nhận tối đa 24 lời nhắn; trải nghiệm khóa ngày mở sẽ được triển khai ở backend.</small></label>` : ""}
    <label class="field long-letter"><span>${category.id === "family" ? "Lá thư gửi người thân" : category.id === "christmas" ? "Lời nhắn Giáng sinh" : "Lá thư riêng"}</span><textarea id="letterText" rows="5" maxlength="4000" placeholder="Viết theo cách của bạn. Những câu giản dị thường là những câu được nhớ lâu nhất…">${escapeHtml(state.gift.story.letter)}</textarea></label>
    <label class="field final-message"><span>${category.finalLabel} <i>*</i></span><textarea id="finalMessage" rows="3" maxlength="1200" placeholder="${category.finalPlaceholder}">${escapeHtml(state.gift.story.finalMessage)}</textarea></label>`;
}

function renderMediaStep() {
  const imageItems = state.gift.media.filter((item) => item.kind === "image");
  const audioItems = state.gift.media.filter((item) => item.kind === "audio");
  const videoItems = state.gift.media.filter((item) => item.kind === "video");
  const embeds = state.gift.instagramEmbeds || [];
  const profileUrl = state.gift.instagramProfileUrl || "";
  return [
    '<div class="step-heading"><div class="eyebrow">BƯỚC 04 · THÊM KỶ NIỆM</div><h1>Hãy để người ấy <em>nhìn thấy, nghe thấy.</em></h1><p>Thêm hình ảnh và âm thanh của riêng bạn. Chỉ đưa vào quà tặng nội dung bạn có quyền sử dụng.</p></div>',
    '<div class="instagram-import-card"><div class="ig-heading"><div class="ig-logo">◎</div><div><strong>Kết nối nội dung Instagram</strong><small>Hồ sơ cá nhân hoặc link bài viết, album, Reel công khai</small></div><span class="ig-beta">OFFICIAL EMBED</span></div>',
    '<div class="ig-url-row"><input id="instagramUrl" type="url" placeholder="https://www.instagram.com/p/... hoặc /reel/..." value="' + escapeHtml(state.instagram.url || "") + '"/><button type="button" class="button button-dark" id="addInstagramLink">Kiểm tra & thêm →</button></div>',
    '<div class="ig-url-hint">Link bài viết/Reel công khai được nhúng qua Meta oEmbed. Link trang cá nhân chỉ lưu dưới dạng liên kết mở hồ sơ; Giftlove không đăng nhập, không lấy cookie và không quét hàng loạt ảnh.</div>',
    (profileUrl ? '<div class="media-file-row"><span>◎</span><div><strong>Liên kết hồ sơ Instagram</strong><small>' + escapeHtml(profileUrl) + '</small></div><a href="' + escapeHtml(profileUrl) + '" target="_blank" rel="noopener noreferrer">Mở</a><button type="button" data-remove-instagram-profile="1">Xóa</button></div>' : ''),
    '<div class="ig-embed-list">' + (embeds.map((item,index) => '<div class="media-file-row"><span>◎</span><div><strong>Bài viết Instagram ' + (index+1) + '</strong><small>' + escapeHtml(item.url) + '</small></div><a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">Xem</a><button type="button" data-remove-instagram="' + index + '">Xóa</button></div>').join("") || '<div class="empty-upload compact">Chưa thêm bài viết Instagram nào.</div>') + '</div></div>',
    '<div class="upload-card"><div class="upload-heading"><div><span class="upload-icon">▧</span><strong>Ảnh kỷ niệm</strong><small>JPG, PNG, WEBP · Tối đa 10 ảnh · 4 MB mỗi ảnh</small></div><label class="button button-outline" for="imageUpload">Chọn ảnh</label><input id="imageUpload" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden /></div>',
    '<div class="media-preview-grid">' + (imageItems.map((item) => '<div class="media-thumb"><img src="' + escapeHtml(item.dataUrl || "") + '" alt="' + escapeHtml(item.name) + '"/><button type="button" data-remove-media="' + item.id + '" aria-label="Xóa ảnh">×</button><small>' + escapeHtml(item.name) + '</small></div>').join("") || '<div class="empty-upload">Chưa có ảnh nào được thêm vào món quà.</div>') + '</div></div>',
    '<div class="upload-card"><div class="upload-heading"><div><span class="upload-icon">♫</span><strong>Lời nhắn bằng giọng nói</strong><small>MP3, M4A, WAV, OGG · Tối đa 12 MB</small></div><label class="button button-outline" for="audioUpload">Thêm âm thanh</label><input id="audioUpload" type="file" accept="audio/mpeg,audio/mp4,audio/x-m4a,audio/wav,audio/ogg,audio/webm" hidden /></div>',
    audioItems.map((item) => '<div class="media-file-row"><span>♫</span><div><strong>' + escapeHtml(item.name) + '</strong><small>' + formatBytes(item.size) + '</small></div><button type="button" data-remove-media="' + item.id + '">Xóa</button></div>').join("") || '<div class="empty-upload compact">Chưa có lời nhắn âm thanh.</div>',
    '</div><div class="upload-card"><div class="upload-heading"><div><span class="upload-icon">▷</span><strong>Video ngắn</strong><small>MP4, WEBM, MOV · Tối đa 15 MB</small></div><label class="button button-outline" for="videoUpload">Thêm video</label><input id="videoUpload" type="file" accept="video/mp4,video/webm,video/quicktime" hidden /></div>',
    videoItems.map((item) => '<div class="media-file-row"><span>▷</span><div><strong>' + escapeHtml(item.name) + '</strong><small>' + formatBytes(item.size) + '</small></div><button type="button" data-remove-media="' + item.id + '">Xóa</button></div>').join("") || '<div class="empty-upload compact">Chưa có video nào.</div>',
    '</div><p class="hint-note">Khi xuất bản, ảnh, âm thanh và video bạn tải lên được lưu trong kho media riêng của Giftlove. Bản nháp vẫn có thể lưu trên thiết bị.</p>'
  ].join("");
}

function renderSequenceStep() {
  const eligible = blockDefinitions.filter((block) => {
    if (block.id === "audio") return true;
    if (block.id === "video") return true;
    if (block.id === "memory") return state.gift.category === "love" || state.gift.category === "proposal";
    if (block.id === "openWhen") return state.gift.category === "love";
    if (block.id === "ornaments" || block.id === "advent") return state.gift.category === "christmas";
    if (block.id === "yearReview") return state.gift.category === "christmas" || state.gift.category === "family";
    return true;
  });
  const blocks = state.gift.blocks;
  return `
    <div class="step-heading"><div class="eyebrow">BƯỚC 05 · SẮP XẾP CÂU CHUYỆN</div><h1>Người nhận sẽ khám phá món quà <em>theo thứ tự nào?</em></h1><p>Bật những phần bạn muốn giữ. Dùng mũi tên để thay đổi trình tự.</p></div>
    <div class="sequence-list">${eligible.map((block) => {
      const index = blocks.indexOf(block.id);
      const active = index !== -1;
      return `<div class="sequence-item ${active ? "active" : "inactive"}" data-block-row="${block.id}">
        <button class="sequence-toggle" type="button" data-toggle-block="${block.id}" aria-pressed="${active}">${active ? "✓" : "+"}</button>
        <span class="sequence-icon">${block.icon}</span><div class="sequence-copy"><strong>${block.title}</strong><small>${block.detail}</small></div>
        <div class="sequence-order">${active ? String(index + 1).padStart(2, "0") : "—"}</div>
        <div class="sequence-arrows"><button type="button" data-move-block="${block.id}" data-direction="up" ${!active || index === 0 ? "disabled" : ""} aria-label="Di chuyển lên">↑</button><button type="button" data-move-block="${block.id}" data-direction="down" ${!active || index === blocks.length - 1 ? "disabled" : ""} aria-label="Di chuyển xuống">↓</button></div>
      </div>`;
    }).join("")}</div>
    <div class="privacy-card sequence-note"><span>✧</span><div><strong>Nhịp kể chuyện là của bạn</strong><p>Một trình tự dễ cảm nhận thường bắt đầu bằng lời chào, đi qua kỷ niệm và kết thúc bằng điều quan trọng nhất.</p></div></div>`;
}

function renderPreviewStep() {
  const gift = state.gift;
  const category = categoryById(gift.category);
  const media = gift.media;
  return `
    <div class="step-heading"><div class="eyebrow">BƯỚC 06 · XEM TRƯỚC</div><h1>Thử đặt mình vào vị trí <em>người nhận.</em></h1><p>Đây là bản xem trước nội dung hiện có. Hãy kiểm tra tên, câu chữ và các tệp đính kèm.</p></div>
    <div class="preview-device"><div class="device-top"><span></span><span></span><span></span></div><div class="recipient-preview" id="recipientPreview">
      <div class="recipient-top">MỘT MÓN QUÀ ĐƯỢC LÀM RIÊNG CHO</div><div class="recipient-seal">${category.symbol}</div>
      <h2>${escapeHtml(gift.recipientName || "Người thương")},<br /><em>điều này dành cho bạn.</em></h2>
      <p class="recipient-subtitle">${escapeHtml(gift.subtitle)}</p><div class="recipient-from">TỪ ${escapeHtml(gift.senderName || "MỘT NGƯỜI THƯƠNG")}</div>
      <div class="recipient-blocks">${gift.blocks.map((blockId) => previewBlock(blockId, gift)).join("")}</div>
    </div></div>
    <div class="preview-checklist"><span>✓ Tên người nhận</span><span>${media.length ? `✓ ${media.length} tệp đính kèm` : "○ Chưa thêm ảnh / âm thanh"}</span><span>${gift.blocks.length} phần nội dung</span></div>`;
}

function previewBlock(blockId, gift) {
  const definitions = { opening: "Lời mở đầu", story: "Câu chuyện của chúng mình", memory: "Một kỷ niệm", yearReview: "Nhìn lại một năm", openWhen: "Thư mở khi…", gallery: "Những khoảnh khắc", ornaments: "Cây thông lời chúc", advent: "24 ngày điều lành", letter: "Một lá thư", audio: "Lời nhắn âm thanh", video: "Một đoạn video", final: "Điều muốn gửi lại" };
  let text = "";
  const story = gift.story;
  if (blockId === "opening") text = story.opening;
  if (blockId === "story") text = [story.firstMeet, story.whatILove].filter(Boolean).join("\n\n");
  if (blockId === "memory") text = story.favoriteMemory;
  if (blockId === "yearReview") text = [story.firstMeet, story.favoriteMemory].filter(Boolean).join("\n\n");
  if (blockId === "letter") text = [story.letter, story.promise].filter(Boolean).join("\n\n") || story.whatILove;
  if (blockId === "final") text = story.finalMessage;
  if (blockId === "openWhen") text = (story.openWhenLetters || []).filter((item) => item.message).map((item) => `${item.label}: ${item.message}`).join("\n\n");
  if (blockId === "ornaments") text = (story.ornamentMessages || []).filter(Boolean).map((item, index) => `Món trang trí ${index + 1}: ${item}`).join("\n\n");
  if (blockId === "advent") text = (story.adventMessages || []).map((item, index) => `Ngày ${index + 1}: ${item}`).join("\n\n");
  const relevant = gift.media.filter((item) => blockId === "gallery" ? item.kind === "image" : item.kind === blockId);
  if (!text && !relevant.length && !["opening", "final"].includes(blockId)) return "";
  return `<section class="recipient-section"><h3>${definitions[blockId] ?? "Một điều riêng"}</h3>${text ? `<p>${escapeHtml(text).replace(/\n/g, "<br />")}</p>` : ""}${blockId === "gallery" && relevant.length ? `<div class="recipient-gallery">${relevant.map((item) => `<img src="${item.dataUrl}" alt="${escapeHtml(item.name)}" />`).join("")}</div>` : ""}${blockId === "audio" && relevant.length ? `<div class="recipient-media-note">♫ ${escapeHtml(relevant[0].name)}</div>` : ""}${blockId === "video" && relevant.length ? `<div class="recipient-media-note">▷ ${escapeHtml(relevant[0].name)}</div>` : ""}</section>`;
}

function renderExportStep() {
  const lastShareUrl = state.gift.lastShareUrl || "";
  return [
    '<div class="step-heading"><div class="eyebrow">BƯỚC 07 · XUẤT BẢN VÀ CHIA SẺ</div><h1>Món quà của bạn đã sẵn sàng <em>để gửi đi.</em></h1><p>Xuất bản để tạo một đường link riêng và mã QR. Người nhận mở quà bằng trình duyệt, không cần tài khoản Giftlove.</p></div>',
    '<div class="publish-summary"><div class="summary-art">' + categoryById(state.gift.category).symbol + '</div><div><span class="eyebrow">MÓN QUÀ CỦA BẠN</span><h3>' + escapeHtml(state.gift.title) + '</h3><p>Gửi đến ' + escapeHtml(state.gift.recipientName) + ' · ' + state.gift.blocks.length + ' phần · ' + state.gift.media.length + ' tệp đính kèm</p></div></div>',
    '<button type="button" class="button button-primary full-width" id="publishGift">Xuất bản và tạo link + QR ↗</button>',
    '<div class="publish-state"><span class="state-dot"></span><div><strong>Lưu trữ trực tuyến Giftlove</strong><p>Nội dung xuất bản được lưu thành phiên bản riêng. Quyền chỉnh sửa và quyền xem của người nhận sử dụng hai mã bảo mật khác nhau.</p></div></div>',
    '<div id="giftSharePanel" ' + (lastShareUrl ? '' : 'hidden') + ' style="margin:20px 0;padding:20px;border:1px solid #e8e0d5;border-radius:18px;background:#fff"><strong>Đường link gửi người nhận</strong>',
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><input id="giftShareUrl" readonly value="' + escapeHtml(lastShareUrl) + '" style="flex:1;min-width:200px;padding:12px;border:1px solid #ddd;border-radius:10px"/><button type="button" class="button button-outline" id="copyGiftLink">Sao chép link</button></div>',
    '<div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div id="giftQrCode" style="width:192px;height:192px;padding:8px;background:#fff;border:1px solid #eee;border-radius:12px"></div><div><strong>Mã QR món quà</strong><p class="hint-note">Người nhận quét mã bằng camera điện thoại để mở quà.</p><button type="button" class="button button-outline" id="downloadGiftQr">Tải ảnh QR</button></div></div></div>',
    '<div class="export-options"><button type="button" class="export-option primary-option" id="exportHtml"><span class="export-icon">↗</span><strong>Xuất trang quà HTML</strong><small>Tạo một tệp độc lập có thể mở trong trình duyệt.</small><b>Tải tệp HTML →</b></button><button type="button" class="export-option" id="exportJson"><span class="export-icon">{ }</span><strong>Xuất dữ liệu JSON</strong><small>Lưu nội dung để nhập lại hoặc chuyển thiết bị.</small><b>Tải dữ liệu JSON →</b></button></div>',
    '<button type="button" class="button button-outline full-width share-file-button" id="shareGiftFile">Chia sẻ tệp quà qua ứng dụng trên thiết bị ↗</button>',
    '<button type="button" class="button button-outline full-width" id="saveAndFinish">Lưu bản nháp trên thiết bị</button>'
  ].join("");
}

function bindStepEvents() {
  document.querySelectorAll("[data-pick-category]").forEach((button) => button.addEventListener("click", () => {
    const category = button.dataset.pickCategory;
    state.gift.category = category;
    state.gift.template = templates.find((item) => item.category === category)?.id ?? state.gift.template;
    state.gift.blocks = [...categoryById(category).defaultBlocks];
    renderStep();
  }));
  document.querySelectorAll("[data-template]").forEach((button) => button.addEventListener("click", () => {
    state.gift.template = button.dataset.template;
    const selectedTemplate = templateById(state.gift.template);
    if (selectedTemplate.blocks) state.gift.blocks = [...selectedTemplate.blocks];
    renderStep();
  }));
  document.querySelectorAll("[data-mood]").forEach((button) => button.addEventListener("click", () => {
    state.gift.mood = button.dataset.mood;
    renderStep();
  }));
  byId("recipientName")?.addEventListener("input", (event) => { state.gift.recipientName = event.target.value; });
  byId("senderName")?.addEventListener("input", (event) => { state.gift.senderName = event.target.value; });
  byId("relationship")?.addEventListener("change", (event) => { state.gift.relationship = event.target.value; });
  byId("giftTitle")?.addEventListener("input", (event) => { state.gift.title = event.target.value; });
  byId("openingText")?.addEventListener("input", (event) => { state.gift.story.opening = event.target.value; });
  byId("subtitleText")?.addEventListener("input", (event) => { state.gift.subtitle = event.target.value; });
  document.querySelectorAll("[data-story-key]").forEach((textarea) => textarea.addEventListener("input", () => { state.gift.story[textarea.dataset.storyKey] = textarea.value; }));
  byId("letterText")?.addEventListener("input", (event) => { state.gift.story.letter = event.target.value; });
  byId("finalMessage")?.addEventListener("input", (event) => { state.gift.story.finalMessage = event.target.value; });
  document.querySelectorAll("[data-open-when]").forEach((textarea) => textarea.addEventListener("input", () => { state.gift.story.openWhenLetters[Number(textarea.dataset.openWhen)].message = textarea.value; }));
  document.querySelectorAll("[data-ornament]").forEach((input) => input.addEventListener("input", () => { state.gift.story.ornamentMessages[Number(input.dataset.ornament)] = input.value; }));
  byId("adventMessages")?.addEventListener("input", (event) => { state.gift.story.adventMessages = event.target.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean).slice(0, 24); });
  byId("addInstagramLink")?.addEventListener("click", addInstagramLink);
  document.querySelectorAll("[data-remove-instagram]").forEach((button) => button.addEventListener("click", () => {
    state.gift.instagramEmbeds = (state.gift.instagramEmbeds || []).filter((item, index) => index !== Number(button.dataset.removeInstagram));
    renderStep();
  }));
  document.querySelectorAll("[data-remove-instagram-profile]").forEach((button) => button.addEventListener("click", () => {
    state.gift.instagramProfileUrl = "";
    renderStep();
  }));
  byId("publishGift")?.addEventListener("click", publishGift);
  byId("copyGiftLink")?.addEventListener("click", copyGiftLink);
  byId("downloadGiftQr")?.addEventListener("click", downloadGiftQr);
  byId("imageUpload")?.addEventListener("change", (event) => handleFiles(event.target.files, "image"));
  byId("audioUpload")?.addEventListener("change", (event) => handleFiles(event.target.files, "audio"));
  byId("videoUpload")?.addEventListener("change", (event) => handleFiles(event.target.files, "video"));
  document.querySelectorAll("[data-remove-media]").forEach((button) => button.addEventListener("click", () => {
    state.gift.media = state.gift.media.filter((item) => item.id !== button.dataset.removeMedia);
    renderStep();
  }));
  document.querySelectorAll("[data-toggle-block]").forEach((button) => button.addEventListener("click", () => {
    const id = button.dataset.toggleBlock;
    if (state.gift.blocks.includes(id)) state.gift.blocks = state.gift.blocks.filter((item) => item !== id);
    else state.gift.blocks.push(id);
    renderStep();
  }));
  document.querySelectorAll("[data-move-block]").forEach((button) => button.addEventListener("click", () => {
    const from = state.gift.blocks.indexOf(button.dataset.moveBlock);
    const to = from + (button.dataset.direction === "up" ? -1 : 1);
    if (from < 0 || to < 0 || to >= state.gift.blocks.length) return;
    const [block] = state.gift.blocks.splice(from, 1);
    state.gift.blocks.splice(to, 0, block);
    renderStep();
  }));
  byId("exportHtml")?.addEventListener("click", exportHtml);
  byId("exportJson")?.addEventListener("click", exportJson);
  byId("shareGiftFile")?.addEventListener("click", shareGiftFile);
  byId("saveAndFinish")?.addEventListener("click", async () => { await persistDraft(); showToast("Đã lưu bản nháp trên thiết bị."); });
}

async function handleFiles(fileList, kind) {
  const files = Array.from(fileList ?? []);
  if (!files.length) return;
  const rules = { image: { max: 4 * 1024 * 1024, count: 10 }, audio: { max: 12 * 1024 * 1024, count: 1 }, video: { max: 15 * 1024 * 1024, count: 1 } };
  const rule = rules[kind];
  const existing = state.gift.media.filter((item) => item.kind === kind).length;
  if (existing + files.length > rule.count) { showToast(`Bạn chỉ có thể thêm ${rule.count} ${kind === "image" ? "ảnh" : kind === "audio" ? "tệp âm thanh" : "video"}.`); return; }
  for (const file of files) {
    if (file.size > rule.max) { showToast(`${file.name} vượt quá dung lượng cho phép.`); continue; }
    if (kind === "image" && !file.type.startsWith("image/")) continue;
    if (kind === "audio" && !file.type.startsWith("audio/")) continue;
    if (kind === "video" && !file.type.startsWith("video/")) continue;
    try {
      const dataUrl = kind === "image" ? await compressImage(file) : await readFileAsDataUrl(file);
      state.gift.media.push({ id: makeId(), kind, name: file.name, size: file.size, type: file.type, dataUrl });
    } catch (error) { showToast(error.message || "Không đọc được tệp."); }
  }
  renderStep();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Không đọc được ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

async function compressImage(file) {
  const source = await readFileAsDataUrl(file);
  const image = new Image();
  image.src = source;
  await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error("Ảnh không hợp lệ.")); });
  const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.84);
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function validateStep() {
  if (state.currentStep === 0 && !state.gift.recipientName.trim()) {
    showToast("Bạn hãy nhập tên người nhận trước nhé.");
    byId("recipientName")?.focus();
    return false;
  }
  if (state.currentStep === 2 && !state.gift.story.finalMessage.trim()) {
    showToast("Hãy viết lời nhắn cuối cùng cho người nhận.");
    byId("finalMessage")?.focus();
    return false;
  }
  if (state.currentStep === 4 && !state.gift.blocks.length) {
    showToast("Hãy giữ lại ít nhất một phần trong câu chuyện.");
    return false;
  }
  return true;
}

async function persistDraft() {
  state.gift.updatedAt = new Date().toISOString();
  try {
    await saveDraft(state.gift);
    await updateDraftCount();
    return true;
  } catch (error) {
    showToast(error.message || "Không lưu được bản nháp.");
    return false;
  }
}

async function updateDraftCount() {
  try { byId("draftCount").textContent = String((await listDrafts()).length); }
  catch { byId("draftCount").textContent = "0"; }
}

async function goNext() {
  if (!validateStep()) return;
  if (state.currentStep < steps.length - 1) {
    state.currentStep += 1;
    renderStep();
    if (state.currentStep === 5) await persistDraft();
    return;
  }
  await persistDraft();
  showToast("Bạn đã hoàn tất bản quà thử nghiệm. Hãy xuất trang HTML để gửi đi.");
}

async function apiRequest(path, options = {}) {
  const response = await fetch(API_BASE + path, {
    ...options,
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || "Không thể kết nối dịch vụ Giftlove.");
  return data;
}

async function addInstagramLink() {
  const value = byId("instagramUrl")?.value.trim() || "";
  const parsed = parseInstagramUrl(value);
  if (!parsed) {
    showToast("URL Instagram không hợp lệ. Hãy dán link profile, bài viết hoặc Reel.");
    byId("instagramUrl")?.focus();
    return;
  }
  state.instagram.url = value;
  if (parsed.type === "profile") {
    state.gift.instagramProfileUrl = "https://www.instagram.com/" + parsed.username + "/";
    renderStep();
    showToast("Đã thêm liên kết hồ sơ Instagram. Muốn nhúng ảnh/video cụ thể, hãy dùng link bài viết hoặc Reel công khai.");
    return;
  }
  const button = byId("addInstagramLink");
  if (button) { button.disabled = true; button.textContent = "Đang kiểm tra…"; }
  try {
    const result = await apiRequest("/api/instagram/oembed?url=" + encodeURIComponent(value));
    state.gift.instagramEmbeds ||= [];
    if (!state.gift.instagramEmbeds.some((item) => item.url === result.url)) state.gift.instagramEmbeds.push({ url: result.url, provider: "Instagram" });
    renderStep();
    showToast("Đã xác minh bài viết Instagram công khai và thêm vào món quà.");
  } catch (error) {
    showToast(error.message || "Instagram không thể cung cấp nội dung nhúng.");
    if (button) { button.disabled = false; button.textContent = "Kiểm tra & thêm →"; }
  }
}

function renderShareQr(url) {
  const target = byId("giftQrCode");
  if (!target) return;
  target.innerHTML = "";
  if (typeof QRCode === "undefined") { target.textContent = "Không tải được bộ tạo QR. Link bên cạnh vẫn dùng được."; return; }
  new QRCode(target, { text: url, width: 176, height: 176, correctLevel: QRCode.CorrectLevel.M });
}

async function publishGift() {
  if (!state.gift.recipientName?.trim()) {
    showToast("Hãy nhập tên người nhận trước khi xuất bản.");
    state.currentStep = 0;
    renderStep();
    return;
  }
  const button = byId("publishGift");
  if (button) { button.disabled = true; button.textContent = "Đang tải nội dung lên…"; }
  try {
    let access = state.gift.cloudAccess;
    if (!access?.giftId || !access?.editToken) {
      access = await apiRequest("/api/gifts", { method: "POST", body: JSON.stringify({ title: state.gift.title, category: state.gift.category }) });
      state.gift.cloudAccess = { giftId: access.giftId, editToken: access.editToken };
    }
    for (const item of state.gift.media || []) {
      if (item.assetId || !item.dataUrl) continue;
      const comma = item.dataUrl.indexOf(",");
      if (comma < 0) throw new Error("Không đọc được tệp " + item.name + ".");
      const uploaded = await apiRequest("/api/gifts/" + access.giftId + "/assets", {
        method: "POST",
        body: JSON.stringify({
          editToken: access.editToken,
          fileName: item.name,
          mimeType: item.type || item.dataUrl.slice(5, item.dataUrl.indexOf(";")),
          dataBase64: item.dataUrl.slice(comma + 1)
        })
      });
      item.assetId = uploaded.assetId;
    }
    const remoteGift = structuredClone(state.gift);
    delete remoteGift.cloudAccess;
    delete remoteGift.lastShareUrl;
    remoteGift.media = (remoteGift.media || []).map((item) => { const copy = { ...item }; delete copy.dataUrl; return copy; });
    await apiRequest("/api/gifts/" + access.giftId, { method: "PUT", body: JSON.stringify({ editToken: access.editToken, gift: remoteGift }) });
    const published = await apiRequest("/api/gifts/" + access.giftId + "/publish", { method: "POST", body: JSON.stringify({ editToken: access.editToken }) });
    state.gift.lastShareUrl = location.origin + "/?gift=" + encodeURIComponent(published.shareToken);
    await persistDraft();
    renderStep();
    showToast("Đã xuất bản món quà. Link và mã QR đã sẵn sàng.");
  } catch (error) {
    showToast(error.message || "Xuất bản thất bại. Bản nháp vẫn được giữ trên thiết bị.");
    if (button) { button.disabled = false; button.textContent = "Thử xuất bản lại ↗"; }
  }
}

async function copyGiftLink() {
  const value = byId("giftShareUrl")?.value || state.gift.lastShareUrl || "";
  if (!value) return;
  try { await navigator.clipboard.writeText(value); showToast("Đã sao chép link món quà."); }
  catch { byId("giftShareUrl")?.select(); showToast("Hãy sao chép đường link đang được chọn."); }
}

function downloadGiftQr() {
  const target = byId("giftQrCode");
  const image = target?.querySelector("img");
  const canvas = target?.querySelector("canvas");
  const source = image?.src || canvas?.toDataURL("image/png");
  if (!source) { showToast("QR chưa sẵn sàng."); return; }
  const anchor = document.createElement("a");
  anchor.href = source; anchor.download = "giftlove-qr.png"; anchor.click();
}

async function openSharedGift() {
  const shareToken = new URLSearchParams(location.search).get("gift");
  if (!shareToken) return false;
  document.body.innerHTML = '<main style="max-width:560px;margin:12vh auto;padding:24px;text-align:center;font-family:Arial,sans-serif"><h1>Đang mở món quà…</h1><p>Giftlove đang tải trải nghiệm dành riêng cho bạn.</p></main>';
  try {
    const result = await apiRequest("/api/public/" + encodeURIComponent(shareToken));
    const html = createGiftHtml(result.gift);
    document.open(); document.write(html); document.close();
  } catch (error) {
    document.body.innerHTML = '<main style="max-width:560px;margin:12vh auto;padding:24px;text-align:center;font-family:Arial,sans-serif"><h1>Không mở được món quà</h1><p>' + escapeHtml(error.message) + '</p><p>Liên kết có thể đã bị thu hồi hoặc không còn tồn tại.</p><a href="/">Trở về Giftlove</a></main>';
  }
  return true;
}

function exportHtml() {
  if (!state.gift.recipientName.trim()) { showToast("Thiếu tên người nhận."); return; }
  const html = createGiftHtml(state.gift);
  const filename = `giftlove-${slugify(state.gift.recipientName)}.html`;
  downloadFile(filename, html);
  showToast("Đã tạo trang quà HTML độc lập.");
}

async function shareGiftFile() {
  if (!state.gift.recipientName.trim()) { showToast("Thiếu tên người nhận."); return; }
  const filename = `giftlove-${slugify(state.gift.recipientName)}.html`;
  const html = createGiftHtml(state.gift);
  const file = new File([html], filename, { type: "text/html" });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: state.gift.title, text: "Một món quà được làm riêng cho bạn.", files: [file] });
      showToast("Đã mở bảng chia sẻ của thiết bị.");
    } catch (error) {
      if (error.name !== "AbortError") showToast("Không thể chia sẻ tệp trên thiết bị này.");
    }
    return;
  }
  downloadFile(filename, html);
  showToast("Thiết bị chưa hỗ trợ chia sẻ tệp trực tiếp. Đã tải tệp HTML để bạn gửi thủ công.");
}

function exportJson() {
  const data = JSON.stringify(state.gift, null, 2);
  downloadFile(`giftlove-${slugify(state.gift.recipientName || "ban-nhap")}.json`, data, "application/json;charset=utf-8");
  showToast("Đã xuất dữ liệu JSON.");
}

function slugify(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mon-qua";
}

async function openDrafts() {
  byId("draftsModal").classList.add("open");
  byId("draftsModal").setAttribute("aria-hidden", "false");
  await renderDraftList();
}

async function renderDraftList() {
  const list = byId("draftList");
  try {
    const drafts = await listDrafts();
    byId("draftCount").textContent = String(drafts.length);
    list.innerHTML = drafts.length ? drafts.map((draft) => `
      <div class="draft-item"><div class="draft-symbol">${categoryById(draft.category).symbol}</div><div class="draft-copy"><strong>${escapeHtml(draft.title || "Món quà chưa đặt tên")}</strong><small>Gửi đến ${escapeHtml(draft.recipientName || "chưa chọn người nhận")} · ${new Date(draft.savedAt).toLocaleString("vi-VN")}</small></div><button type="button" class="draft-open" data-open-draft="${draft.id}">Mở</button><button type="button" class="draft-delete" data-delete-draft="${draft.id}" aria-label="Xóa bản nháp">×</button></div>`).join("") : `<div class="empty-drafts"><span>✧</span><strong>Chưa có bản nháp nào</strong><p>Bắt đầu tạo món quà đầu tiên của bạn.</p></div>`;
    list.querySelectorAll("[data-open-draft]").forEach((button) => button.addEventListener("click", async () => {
      const draft = drafts.find((item) => item.id === button.dataset.openDraft);
      if (!draft) return;
      state.gift = structuredClone(draft);
      state.currentStep = 0;
      closeDrafts();
      byId("builderOverlay").classList.add("open");
      byId("builderOverlay").setAttribute("aria-hidden", "false");
      document.body.classList.add("no-scroll");
      renderStep();
      showToast("Đã mở bản nháp.");
    }));
    list.querySelectorAll("[data-delete-draft]").forEach((button) => button.addEventListener("click", async () => {
      await deleteDraft(button.dataset.deleteDraft);
      await renderDraftList();
      showToast("Đã xóa bản nháp.");
    }));
  } catch (error) {
    list.innerHTML = `<div class="empty-drafts"><strong>Không thể đọc bản nháp</strong><p>${escapeHtml(error.message)}</p></div>`;
  }
}

function closeDrafts() {
  byId("draftsModal").classList.remove("open");
  byId("draftsModal").setAttribute("aria-hidden", "true");
}

async function importDraft(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const allowedBlockIds = new Set(blockDefinitions.map((block) => block.id));
    const allowedCategories = new Set(categories.map((category) => category.id));
    if (!parsed || typeof parsed !== "object" || !allowedCategories.has(parsed.category) || !parsed.story || !Array.isArray(parsed.blocks)) {
      throw new Error("Tệp không đúng định dạng bản nháp Giftlove.");
    }
    if (parsed.blocks.some((blockId) => !allowedBlockIds.has(blockId))) {
      throw new Error("Bản nháp chứa phần nội dung không được hỗ trợ.");
    }
    parsed.media = Array.isArray(parsed.media) ? parsed.media : [];
    const mediaPatterns = {
      image: /^data:image\/(?:jpeg|png|webp);base64,/i,
      audio: /^data:audio\/[a-z0-9.+-]+;base64,/i,
      video: /^data:video\/[a-z0-9.+-]+;base64,/i
    };
    if (parsed.media.length > 12 || parsed.media.some((item) => !item || !mediaPatterns[item.kind]?.test(item.dataUrl || ""))) {
      throw new Error("Tệp bản nháp có media không hợp lệ hoặc vượt giới hạn.");
    }
    parsed.story.openWhenLetters = Array.isArray(parsed.story.openWhenLetters) ? parsed.story.openWhenLetters : [
      { label: "Mở khi bạn nhớ mình", message: "" },
      { label: "Mở khi bạn mệt mỏi", message: "" },
      { label: "Mở khi bạn cần một lời động viên", message: "" }
    ];
    parsed.story.ornamentMessages = Array.isArray(parsed.story.ornamentMessages) ? parsed.story.ornamentMessages : ["", "", "", ""];
    parsed.story.adventMessages = Array.isArray(parsed.story.adventMessages) ? parsed.story.adventMessages : [];
    parsed.id = makeId();
    await saveDraft(parsed);
    await updateDraftCount();
    await renderDraftList();
    showToast("Đã nhập bản nháp.");
  } catch (error) { showToast(error.message || "Không thể nhập tệp JSON."); }
}

function bindGlobalEvents() {
  ["startHero", "startFromHeader", "startClosing"].forEach((id) => byId(id).addEventListener("click", () => openBuilder()));
  byId("collectionGrid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (button) openBuilder(button.dataset.category);
  });
  byId("closeBuilder").addEventListener("click", closeBuilder);
  byId("backStep").addEventListener("click", () => { if (state.currentStep > 0) { state.currentStep -= 1; renderStep(); } });
  byId("nextStep").addEventListener("click", goNext);
  byId("saveDraft").addEventListener("click", async () => { if (await persistDraft()) showToast("Đã lưu bản nháp trên thiết bị."); });
  byId("openDrafts").addEventListener("click", openDrafts);
  byId("closeDrafts").addEventListener("click", closeDrafts);
  byId("draftsModal").addEventListener("click", (event) => { if (event.target === byId("draftsModal")) closeDrafts(); });
  byId("importDraftFile").addEventListener("change", (event) => importDraft(event.target.files?.[0]));
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") { closeBuilder(); closeDrafts(); } });
}

const sharedGiftRoute = new URLSearchParams(location.search).has("gift");
if (!sharedGiftRoute) {
  renderCollections();
  bindGlobalEvents();
  updateDraftCount();
} else {
  openSharedGift();
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(() => {}));
}
