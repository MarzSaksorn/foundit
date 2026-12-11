/* FoundIt Board prototype
 * Static data + client-side interactions only. No backend is connected.
 */

(() => {
  "use strict";

  const NOW = new Date("2026-12-05T12:00:00+07:00");
  const DAY = 86400000;

  const CATEGORIES = [
    { value: "school", th: "อุปกรณ์โรงเรียน", en: "School supplies" },
    { value: "electronics", th: "อิเล็กทรอนิกส์", en: "Electronics" },
    { value: "clothing", th: "เสื้อผ้า", en: "Clothing" },
    { value: "valuables", th: "ของมีค่า", en: "Valuables" },
    { value: "personal", th: "ของใช้ส่วนตัว", en: "Personal items" },
    { value: "other", th: "อื่น ๆ", en: "Other" },
  ];

  let LOCATIONS = [
    { id: "cafeteria", th: "โรงอาหาร", en: "Cafeteria", active: true },
    { id: "library", th: "ห้องสมุด", en: "Library", active: true },
    { id: "building2", th: "อาคารเรียน 2", en: "Building 2", active: true },
    { id: "art", th: "ห้องศิลปะ", en: "Art room", active: true },
    { id: "room32", th: "ห้องเรียน 3/2", en: "Classroom 3/2", active: true },
    { id: "gym", th: "โรงยิม", en: "Gymnasium", active: false },
  ];

  const TYPE = {
    found: { th: "พบสิ่งของ", en: "Found item", cls: "badge-found" },
    missing: { th: "สิ่งของสูญหาย", en: "Missing item", cls: "badge-missing" },
  };

  const STATUS = {
    open: { th: "เปิดอยู่", en: "Open" },
    pending: { th: "รอตรวจสอบ", en: "In review" },
    closed: { th: "ปิดแล้ว", en: "Closed" },
    rejected: { th: "ถูกปฏิเสธ", en: "Rejected" },
  };

  const I18N = {
    th: {
      "a11y.skip": "ข้ามไปที่เนื้อหา",
      "school.meta": "โรงเรียนพิชัย · ภาคเรียนที่ 2/2569",
      "nav.main": "ทั่วไป",
      "nav.staff": "สำหรับคุณครู",
      "nav.board": "บอร์ดรายงานสิ่งของ",
      "nav.my": "รายงานของฉัน",
      "nav.history": "ประวัติรายการ",
      "nav.moderation": "การอนุมัติรายการ",
      "nav.settings": "ตั้งค่าโรงเรียน",
      "theme.darkMode": "โหมดมืด",
      "nav.boardShort": "บอร์ด",
      "nav.modShort": "ตรวจสอบ",
      "nav.historyShort": "ประวัติ",
      "nav.account": "บัญชี",
      "role.student": "นักเรียน · ม.5/2",
      "role.studentShort": "นักเรียน",
      "role.member": "สมาชิก",
      "role.teacher": "คุณครู",
      "role.admin": "ผู้ดูแล",
      "board.title": "บอร์ดรายงานสิ่งของ",
      "board.subtitle": "ตามหาของที่หาย หรือส่งของที่เก็บได้ให้กลับถึงเจ้าของ",
      "board.count": "รายการบนบอร์ด",
      "board.pagination": "แสดงรายการทั้งหมดในหน้านี้",
      "my.title": "รายงานของฉัน",
      "my.subtitle": "ติดตามสถานะของทุกสิ่งที่คุณแจ้งไว้ในโรงเรียน",
      "my.emptyTitle": "คุณยังไม่มีรายงาน",
      "my.emptyBody": "เริ่มจากรายงานชิ้นแรกเมื่อคุณพบหรือทำของหาย",
      "mod.title": "การอนุมัติรายการ",
      "mod.subtitle": "ตรวจรายการใหม่ก่อนแสดงบนบอร์ดของโรงเรียน",
      "mod.queue": "คิวรอตรวจสอบ",
      "mod.hint": "รายการใหม่จะแสดงก่อนตามลำดับเวลา",
      "mod.emptyTitle": "คิวว่างแล้ว",
      "mod.emptyBody": "ไม่มีรายการที่รอการอนุมัติในขณะนี้",
      "mod.approve": "อนุมัติ",
      "mod.reject": "ปฏิเสธ",
      "mod.reporter": "ผู้แจ้ง",
      "history.pageTitle": "ประวัติรายการ",
      "history.subtitle": "บันทึกความเคลื่อนไหวของการรายงานและการคืนของ",
      "history.title": "ความเคลื่อนไหวล่าสุด",
      "history.note": "บันทึกโดยระบบ ไม่สามารถแก้ไขได้",
      "settings.title": "ตั้งค่าโรงเรียน",
      "settings.subtitle": "จัดการสถานที่และสิทธิ์การเข้าถึงของสมาชิก",
      "settings.locations": "สถานที่ของโรงเรียน",
      "settings.locationsHint": "ใช้เป็นตัวเลือกในแบบฟอร์มและตัวกรอง",
      "settings.addLocation": "เพิ่ม",
      "settings.newLocation": "ชื่อสถานที่ใหม่",
      "settings.roleLabel": "สิทธิ์ของสมาชิก",
      "settings.roleChanged": "อัปเดตสิทธิ์ตัวอย่างแล้ว",
      "reject.title": "ยืนยันการปฏิเสธ",
      "reject.message": "ต้องการปฏิเสธรายการ “{title}” ใช่หรือไม่ รายการจะถูกนำออกจากคิวตรวจสอบ",
      "settings.members": "สมาชิกในโรงเรียน",
      "settings.membersHint": "การเปลี่ยนบทบาทเป็นเพียงตัวอย่างในหน้านี้ ไม่มีการเชื่อมต่อการกำหนดสิทธิ์ฝั่งเซิร์ฟเวอร์",
      "settings.invite": "เชิญสมาชิก",
      "settings.active": "ใช้งาน",
      "settings.retired": "ปิดใช้งาน",
      "settings.retire": "ปิดใช้งาน",
      "settings.restore": "เปิดใช้งาน",
      "action.found": "พบสิ่งของ",
      "action.missing": "สิ่งของสูญหาย",
      "action.cancel": "ยกเลิก",
      "action.close": "ปิด",
      "filter.open": "ตัวกรอง",
      "filter.title": "ตัวกรอง",
      "filter.hint": "เลือกแล้วผลลัพธ์อัปเดตทันที",
      "filter.show": "ดูผลลัพธ์",
      "filter.clear": "ล้างตัวกรองทั้งหมด",
      "filter.reset": "ล้างทั้งหมด",
      "filter.type": "ประเภทรายงาน",
      "filter.category": "ชนิดสิ่งของ",
      "filter.location": "สถานที่",
      "filter.time": "เวลา",
      "filter.status": "สถานะ",
      "opt.all": "ทั้งหมด",
      "time.yesterday": "เมื่อวาน",
      "time.3days": "3 วันล่าสุด",
      "time.week": "สัปดาห์นี้",
      "time.older": "เก่ากว่า 7 วัน",
      "sort.newest": "ล่าสุดก่อน",
      "sort.oldest": "เก่าสุดก่อน",
      "empty.title": "ไม่พบรายการที่ตรงกับตัวกรอง",
      "empty.body": "ลองล้างตัวกรองหรือใช้คำค้นที่สั้นลง แล้วตรวจสอบอีกครั้ง",
      "status.open": "เปิดอยู่",
      "status.pending": "รอตรวจสอบ",
      "status.closed": "ปิดแล้ว",
      "status.returned": "คืนแล้ว",
      "status.rejected": "ถูกปฏิเสธ",
      "claim.pendingBadge": "คำขอรับคืนรอตรวจสอบ",
      "composer.handinOptional": "สถานที่จัดเก็บ (ไม่บังคับ)",
      "composer.noHandin": "ไม่ระบุ",
      "detail.location": "สถานที่",
      "detail.date": "วันที่",
      "detail.reporter": "ผู้แจ้ง",
      "detail.category": "หมวดหมู่",
      "detail.history": "ประวัติสถานะ",
      "detail.claim": "ขอรับคืน",
      "detail.claimed": "ส่งคำขอแล้ว",
      "detail.id": "รหัสรายการ",
      "claim.title": "ขอรับคืนสิ่งของ",
      "claim.privacy": "ข้อมูลนี้เห็นได้เฉพาะคุณและคุณครูผู้ตรวจสอบเท่านั้น จะไม่แสดงบนบอร์ด",
      "claim.label": "รายละเอียดที่ช่วยยืนยันความเป็นเจ้าของ",
      "claim.placeholder": "เช่น ลักษณะเฉพาะ รอยขีดข่วน สติกเกอร์ หรือของที่อยู่ข้างใน",
      "claim.error": "กรุณากรอกรายละเอียดอย่างน้อย 10 ตัวอักษร",
      "claim.submit": "ส่งคำขอรับคืน",
      "claim.pendingNotice": "คำขอรับคืนรอตรวจสอบ คุณครูจะตรวจสอบและติดต่อกลับผ่านการแจ้งเตือน",
      "notif.title": "การแจ้งเตือน",
      "notif.markRead": "อ่านทั้งหมด",
      "notif.one": "รายการ “เคสหูฟังไร้สายสีดำ” ได้รับการอนุมัติแล้ว",
      "notif.two": "คำขอรับคืนของคุณอยู่ระหว่างตรวจสอบ",
      "composer.foundTitle": "แจ้งพบของ",
      "composer.missingTitle": "แจ้งของหาย",
      "composer.sub": "รายการจะแสดงบนบอร์ดหลังคุณครูอนุมัติ",
      "composer.item": "ชื่อสิ่งของ",
      "composer.itemPh": "เช่น ขวดน้ำสแตนเลสสีน้ำเงิน",
      "composer.category": "ชนิดสิ่งของ",
      "composer.locationFound": "สถานที่พบ",
      "composer.locationLost": "สถานที่ที่ทำหาย",
      "composer.dateFound": "วันที่พบ",
      "composer.dateLost": "วันที่ทำหาย",
      "composer.handin": "สถานที่จัดเก็บ",
      "report.handin": "สถานที่ส่งมอบ",
      "report.handinEmpty": "ไม่ระบุ",
      "composer.desc": "รายละเอียด",
      "composer.descPh": "อธิบายลักษณะ สี ยี่ห้อ หรือจุดสังเกต เพื่อให้เจ้าของตรวจสอบได้ง่าย",
      "composer.photo": "รูปภาพ",
      "composer.optional": "(ไม่บังคับ)",
      "composer.photoCta": "แนบรูปภาพ",
      "composer.photoHint": "JPEG, PNG หรือ WebP · ไม่เกิน 8 MB",
      "composer.publish": "เผยแพร่รายการ",
      "composer.errTitle": "กรุณากรอกชื่อสิ่งของ",
      "composer.errDesc": "กรุณากรอกรายละเอียดอย่างน้อย 10 ตัวอักษร",
      "toast.approved": "อนุมัติรายการแล้ว",
      "toast.rejected": "ปฏิเสธรายการแล้ว",
      "toast.claim": "ส่งคำขอรับคืนแล้ว",
      "toast.report": "ส่งรายการแล้ว · รอการอนุมัติ",
      "toast.location": "เพิ่มสถานที่แล้ว",
      "toast.invite": "ส่งคำเชิญแล้ว",
      "toast.removed": "ปิดใช้งานสถานที่แล้ว",
      "toast.restored": "เปิดใช้งานสถานที่แล้ว",
      "toast.signedOut": "โหมดต้นแบบ: ยังไม่ได้เชื่อมต่อระบบออกจากบัญชี",
      "event.submitted": "ส่งรายการเข้าระบบ",
      "event.pending": "เข้าคิวรอตรวจสอบ",
      "event.open": "อนุมัติและเผยแพร่บนบอร์ด",
      "event.closed": "บันทึกการคืนของ",
      "event.claimed": "มีคำขอรับคืนใหม่",
      "event.rejected": "ปฏิเสธรายการ",
    },
    en: {
      "a11y.skip": "Skip to content",
      "school.meta": "Phichai School · Term 2/2026",
      "nav.main": "General",
      "nav.staff": "For teachers",
      "nav.board": "Item board",
      "nav.my": "My reports",
      "nav.history": "Activity history",
      "nav.moderation": "Moderation",
      "nav.settings": "School settings",
      "theme.darkMode": "Dark mode",
      "nav.boardShort": "Board",
      "nav.modShort": "Review",
      "nav.historyShort": "History",
      "nav.account": "Account",
      "role.student": "Student · Grade 11/2",
      "role.studentShort": "Student",
      "role.member": "Member",
      "role.teacher": "Teacher",
      "role.admin": "Admin",
      "board.title": "Lost & found board",
      "board.subtitle": "Find what went missing, or return what you picked up.",
      "board.count": "reports on the board",
      "board.pagination": "Showing all reports on this page",
      "my.title": "My reports",
      "my.subtitle": "Track everything you have reported at school.",
      "my.emptyTitle": "No reports yet",
      "my.emptyBody": "Start with your first report when you find or lose something.",
      "mod.title": "Moderation",
      "mod.subtitle": "Review new reports before they appear on the school board.",
      "mod.queue": "Review queue",
      "mod.hint": "Newest submissions are shown first",
      "mod.emptyTitle": "Queue is clear",
      "mod.emptyBody": "Nothing is waiting for review right now.",
      "mod.approve": "Approve",
      "mod.reject": "Reject",
      "mod.reporter": "Reported by",
      "history.pageTitle": "Activity history",
      "history.subtitle": "A record of reports, decisions, and returns.",
      "history.title": "Recent activity",
      "history.note": "System-recorded and read-only",
      "settings.title": "School settings",
      "settings.subtitle": "Manage school locations and member access.",
      "settings.locations": "School locations",
      "settings.locationsHint": "Used in report forms and filters",
      "settings.addLocation": "Add",
      "settings.newLocation": "New location name",
      "settings.roleLabel": "Member role",
      "settings.roleChanged": "Demo role updated",
      "reject.title": "Confirm rejection",
      "reject.message": "Reject “{title}”? This report will be removed from the review queue.",
      "settings.members": "School members",
      "settings.membersHint": "Role changes are demo-only local page state; no backend authorization is connected.",
      "settings.invite": "Invite member",
      "settings.active": "Active",
      "settings.retired": "Retired",
      "settings.retire": "Retire",
      "settings.restore": "Restore",
      "action.found": "Report found",
      "action.missing": "Report missing",
      "action.cancel": "Cancel",
      "action.close": "Close",
      "filter.open": "Filters",
      "filter.title": "Filters",
      "filter.hint": "Results update as you choose",
      "filter.show": "Show results",
      "filter.clear": "Clear all filters",
      "filter.reset": "Clear all",
      "filter.type": "Report type",
      "filter.category": "Item type",
      "filter.location": "Location",
      "filter.time": "Time",
      "filter.status": "Status",
      "opt.all": "All",
      "time.yesterday": "Yesterday",
      "time.3days": "Last 3 days",
      "time.week": "This week",
      "time.older": "Older than 7 days",
      "sort.newest": "Newest first",
      "sort.oldest": "Oldest first",
      "empty.title": "No reports match these filters",
      "empty.body": "Try clearing the filters or using a shorter search term.",
      "status.open": "Open",
      "status.pending": "In review",
      "status.closed": "Closed",
      "status.returned": "Returned",
      "status.rejected": "Rejected",
      "claim.pendingBadge": "Return request pending",
      "composer.handinOptional": "Hand-in location (optional)",
      "composer.noHandin": "Not specified",
      "detail.location": "Location",
      "detail.date": "Date",
      "detail.reporter": "Reported by",
      "detail.category": "Category",
      "detail.history": "Status history",
      "detail.claim": "Request return",
      "detail.claimed": "Request sent",
      "detail.id": "Report ID",
      "claim.title": "Request this item",
      "claim.privacy": "Only you and the reviewing teacher can see this. It is never shown on the board.",
      "claim.label": "Details that prove this is yours",
      "claim.placeholder": "For example: scratches, stickers, or what is inside",
      "claim.error": "Please enter at least 10 characters",
      "claim.submit": "Send request",
      "claim.pendingNotice": "Return request pending. A teacher will review it and notify you.",
      "notif.title": "Notifications",
      "notif.markRead": "Mark all read",
      "notif.one": "“Black wireless earbuds case” was approved",
      "notif.two": "Your return request is being reviewed",
      "composer.foundTitle": "Report a found item",
      "composer.missingTitle": "Report a missing item",
      "composer.sub": "It appears on the board after teacher approval.",
      "composer.item": "Item name",
      "composer.itemPh": "e.g. Blue stainless steel water bottle",
      "composer.category": "Item type",
      "composer.locationFound": "Where you found it",
      "composer.locationLost": "Where you lost it",
      "composer.dateFound": "Date found",
      "composer.dateLost": "Date lost",
      "composer.handin": "Hand-in location",
      "report.handin": "Hand-in location",
      "report.handinEmpty": "Not specified",
      "composer.desc": "Description",
      "composer.descPh": "Describe colour, brand, or anything that helps the owner recognise it.",
      "composer.photo": "Photo",
      "composer.optional": "(optional)",
      "composer.photoCta": "Attach a photo",
      "composer.photoHint": "JPEG, PNG, or WebP · up to 8 MB",
      "composer.publish": "Publish report",
      "composer.errTitle": "Please enter the item name",
      "composer.errDesc": "Please enter at least 10 characters",
      "toast.approved": "Report approved",
      "toast.rejected": "Report rejected",
      "toast.claim": "Return request sent",
      "toast.report": "Report submitted · awaiting review",
      "toast.location": "Location added",
      "toast.invite": "Invitation sent",
      "toast.removed": "Location retired",
      "toast.restored": "Location restored",
      "toast.signedOut": "Prototype only: sign-out is not connected",
      "event.submitted": "Report submitted",
      "event.pending": "Entered the review queue",
      "event.open": "Approved and published",
      "event.closed": "Return recorded",
      "event.claimed": "New return request",
      "event.rejected": "Report rejected",
    },
  };

  const state = {
    view: "board",
    q: "",
    filters: { type: "all", category: "all", location: "all", time: "all", status: "all" },
    sort: "newest",
    lang: "th",
    composerType: "found",
    activeReportId: null,
    claimReportId: null,
    photoUrl: null,
  };

  const t = (key) => I18N[state.lang][key] ?? I18N.th[key] ?? key;
  const catLabel = (value) => {
    const item = CATEGORIES.find((c) => c.value === value);
    return item ? item[state.lang] : value;
  };
  const locLabel = (id) => {
    const item = LOCATIONS.find((l) => l.id === id);
    return item ? item[state.lang] : id;
  };
  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const fmtDate = (iso) => {
    const locale = state.lang === "th" ? "th-TH" : "en-GB";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Bangkok",
    }).format(new Date(iso));
  };

  const fmtTime = (iso) => {
    const locale = state.lang === "th" ? "th-TH" : "en-GB";
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Bangkok",
    }).format(new Date(iso));
  };

  const icon = (name, cls = "size-4") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  let reports = [
    {
      id: "RPT-1042",
      type: "found",
      title: { th: "ขวดน้ำสแตนเลสสีน้ำเงิน", en: "Blue stainless water bottle" },
      category: "school",
      location: "cafeteria",
      date: "2026-12-04",
      status: "open",
      mine: false,
      reporter: { th: "ปวีณา ส.", en: "Paweena S." },
      desc: {
        th: "พบขวดน้ำสแตนเลสสีน้ำเงิน ฝาแบบห่วง มีรอยสติกเกอร์ที่ก้นขวด วางอยู่บนโต๊ะยาวใกล้ประตูโรงอาหาร",
        en: "Blue stainless steel bottle with a loop cap and a sticker mark on the base. Left on the long table near the cafeteria door.",
      },
      img: "assets/item-bottle.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-12-04T10:12:00+07:00", by: "ปวีณา ส." },
      ],
    },
    {
      id: "RPT-1041",
      type: "missing",
      title: { th: "ร่มสีแดงพับได้", en: "Red folding umbrella" },
      category: "personal",
      location: "library",
      date: "2026-12-03",
      status: "open",
      mine: false,
      reporter: { th: "ณัฐพงษ์ ว.", en: "Nattapong W." },
      desc: {
        th: "ร่มพับได้สีแดง ด้ามสีดำ มีริบบิ้นสีขาวผูกที่ห่วง สงสัยลืมไว้ที่โต๊ะอ่านหนังสือชั้น 2 ช่วงบ่าย",
        en: "Red folding umbrella with a black handle and a white ribbon on the loop. Probably left at a second-floor reading table in the afternoon.",
      },
      img: "assets/item-umbrella.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-12-03T16:40:00+07:00", by: "ณัฐพงษ์ ว." },
      ],
    },
    {
      id: "RPT-1040",
      type: "found",
      title: { th: "เคสหูฟังไร้สายสีดำ", en: "Black wireless earbuds case" },
      category: "electronics",
      location: "building2",
      date: "2026-12-02",
      status: "open",
      mine: false,
      reporter: { th: "ธนวัฒน์ พ.", en: "Thanawat P." },
      desc: {
        th: "เจอเคสหูฟังสีดำที่หน้าห้อง 2/4 มีรอยขีดที่มุมขวา ยังไม่ได้เปิดตรวจสอบภายใน",
        en: "Black earbuds case found outside room 2/4. A scratch on the right corner; contents not opened.",
      },
      img: "assets/item-earbuds.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-12-02T11:05:00+07:00", by: "ธนวัฒน์ พ." },
      ],
    },
    {
      id: "RPT-1039",
      type: "missing",
      title: { th: "สายคล้องบัตรนักเรียนสีน้ำเงิน", en: "Blue student lanyard" },
      category: "school",
      location: "cafeteria",
      date: "2026-12-01",
      status: "open",
      mine: false,
      reporter: { th: "อภิญญา ท.", en: "Apinya T." },
      desc: {
        th: "สายคล้องบัตรสีน้ำเงินพร้อมคลิปเงิน มีบัตรนักเรียนของ ม.4/1 อยู่ด้วย หายหลังพักกลางวัน",
        en: "Royal-blue lanyard with a silver clip and a Grade 10/1 student card attached. Missing after lunch.",
      },
      img: "assets/item-lanyard.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-12-01T13:22:00+07:00", by: "อภิญญา ท." },
      ],
    },
    {
      id: "RPT-1038",
      type: "found",
      title: { th: "กระเป๋าดินสอผ้าใบสีเบจ", en: "Beige canvas pencil case" },
      category: "school",
      location: "art",
      date: "2026-11-30",
      status: "pending",
      mine: true,
      reporter: { th: "ศิรินทร์ ก.", en: "Sirin K." },
      desc: {
        th: "กระเป๋าดินสอผ้าใบสีเบจ ซิปสีน้ำตาล มีดินสอสีและยางลบอยู่ข้างใน พบหลังคาบศิลปะ",
        en: "Beige canvas pencil case with a brown zipper, coloured pencils and an eraser inside. Found after art class.",
      },
      img: "assets/item-pencilcase.jpg",
      claim: null,
      events: [
        { status: "pending", at: "2026-11-30T15:48:00+07:00", by: "ศิรินทร์ ก." },
      ],
    },
    {
      id: "RPT-1037",
      type: "found",
      title: { th: "เครื่องคิดเลขวิทยาศาสตร์", en: "Scientific calculator" },
      category: "electronics",
      location: "room32",
      date: "2026-11-29",
      status: "closed",
      closeReason: "returned",
      mine: false,
      reporter: { th: "กิตติศักดิ์ จ.", en: "Kittisak J." },
      desc: {
        th: "เครื่องคิดเลขสีเทาเข้ม เห็นชื่อเจ้าของเขียนไว้ที่ฝาหลัง ได้คืนให้เจ้าของแล้วเมื่อวันที่ 30 พ.ย.",
        en: "Dark grey calculator with the owner's name written on the back. Returned to its owner on 30 Nov.",
      },
      img: "assets/item-calculator.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-11-29T09:30:00+07:00", by: "กิตติศักดิ์ จ." },
        { status: "closed", at: "2026-11-30T14:10:00+07:00", by: "อรทัย ว." },
      ],
    },
    {
      id: "RPT-1036",
      type: "missing",
      title: { th: "สมุดบันทึกปกแข็งสีครีม", en: "Cream hardcover notebook" },
      category: "school",
      location: "library",
      date: "2026-11-28",
      status: "pending",
      mine: true,
      reporter: { th: "ศิรินทร์ ก.", en: "Sirin K." },
      desc: {
        th: "สมุดปกแข็งสีครีมขนาด A5 มีหนังยางรัด ปกในเขียนชื่อและตารางเรียนไว้ ลืมไว้ที่โต๊ะมุมหน้าต่าง",
        en: "Cream A5 hardcover notebook with an elastic band. My name and timetable are inside the cover; left at the window table.",
      },
      img: "assets/item-notebook.jpg",
      claim: null,
      events: [
        { status: "pending", at: "2026-11-28T17:02:00+07:00", by: "ศิรินทร์ ก." },
      ],
    },
    {
      id: "RPT-1035",
      type: "found",
      title: { th: "กล่องข้าวสีเขียวอ่อน", en: "Pale green lunch box" },
      category: "personal",
      location: "cafeteria",
      date: "2026-11-15",
      status: "closed",
      mine: false,
      reporter: { th: "ชลิตา ม.", en: "Chalita M." },
      desc: {
        th: "กล่องข้าวสี่เหลี่ยมสีเขียวอ่อน ฝาล็อกสี่ด้าน พบที่โต๊ะโรงอาหารและส่งเข้าจุดรับของหาย",
        en: "Pale green rectangular lunch box with four clips. Found on a cafeteria table and left at the lost-and-found desk.",
      },
      img: "assets/item-lunchbox.jpg",
      claim: null,
      events: [
        { status: "open", at: "2026-11-15T12:15:00+07:00", by: "ชลิตา ม." },
        { status: "closed", at: "2026-11-16T08:40:00+07:00", by: "อรทัย ว." },
      ],
    },
  ];

  const MEMBERS = [
    { id: "sirin", initials: "กม", name: "ศิรินทร์ กมลดี", email: "sirin@school.ac.th", role: "member", tone: "bg-primary/10 text-primary" },
    { id: "orathai", initials: "อร", name: "อรทัย วัฒนา", email: "orathai@school.ac.th", role: "teacher", tone: "bg-destructive/10 text-destructive" },
    { id: "thanakorn", initials: "ธน", name: "ธนกร ศรีสุข", email: "thanakorn@school.ac.th", role: "admin", tone: "bg-muted text-muted-foreground" },
  ];
  let pendingRejectId = null;

  /* ---------- Filters ---------- */

  function filterDefs() {
    return [
      {
        key: "type",
        labelKey: "filter.type",
        options: [
          { value: "all", label: t("opt.all") },
          { value: "found", label: t("action.found") },
          { value: "missing", label: t("action.missing") },
        ],
      },
      {
        key: "category",
        labelKey: "filter.category",
        options: [
          { value: "all", label: t("opt.all") },
          ...CATEGORIES.map((c) => ({ value: c.value, label: c[state.lang] })),
        ],
      },
      {
        key: "location",
        labelKey: "filter.location",
        options: [
          { value: "all", label: t("opt.all") },
          ...LOCATIONS.filter((l) => l.active).map((l) => ({ value: l.id, label: l[state.lang] })),
        ],
      },
      {
        key: "time",
        labelKey: "filter.time",
        options: [
          { value: "all", label: t("opt.all") },
          { value: "yesterday", label: t("time.yesterday") },
          { value: "3days", label: t("time.3days") },
          { value: "week", label: t("time.week") },
          { value: "older", label: t("time.older") },
        ],
      },
      {
        key: "status",
        labelKey: "filter.status",
        options: [
          { value: "all", label: t("opt.all") },
          { value: "open", label: t("status.open") },
          { value: "pending", label: t("status.pending") },
          { value: "closed", label: t("status.closed") },
        ],
      },
    ];
  }

  const optionLabel = (key, value) => {
    const def = filterDefs().find((f) => f.key === key);
    return def?.options.find((o) => o.value === value)?.label ?? t("opt.all");
  };

  const activeFilterCount = () =>
    Object.entries(state.filters).filter(([, value]) => value !== "all").length + (state.q ? 1 : 0);

  function timeMatch(dateISO) {
    const days = Math.floor((NOW - new Date(`${dateISO}T12:00:00+07:00`)) / DAY);
    switch (state.filters.time) {
      case "yesterday":
        return days === 1;
      case "3days":
        return days >= 0 && days <= 3;
      case "week":
        return days >= 0 && days <= 7;
      case "older":
        return days > 7;
      default:
        return true;
    }
  }

  function visibleReports({ mineOnly = false, includePending = true } = {}) {
    const q = state.q.trim().toLowerCase();
    return reports
      .filter((r) => (mineOnly ? r.mine : true))
      .filter((r) => (includePending ? true : r.status === "open"))
      .filter((r) => state.filters.type === "all" || r.type === state.filters.type)
      .filter((r) => state.filters.category === "all" || r.category === state.filters.category)
      .filter((r) => state.filters.location === "all" || r.location === state.filters.location)
      .filter((r) => state.filters.status === "all" || r.status === state.filters.status)
      .filter((r) => timeMatch(r.date))
      .filter((r) => {
        if (!q) return true;
        const haystack = [
          r.title.th,
          r.title.en,
          r.desc.th,
          r.desc.en,
          locLabel(r.location),
          catLabel(r.category),
          r.id,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const diff = new Date(b.date) - new Date(a.date);
        return state.sort === "newest" ? diff : -diff;
      });
  }

  /* ---------- Rendering ---------- */

  function statusBadge(report) {
    if (report.status === "rejected") return `<span class="badge badge-neutral">${t("status.rejected")}</span>`;
    if (report.status === "pending") {
      return `<span class="badge badge-neutral">${icon("clock", "size-3")}${t("status.pending")}</span>`;
    }
    if (report.status === "closed") {
      return `<span class="badge badge-lime">${icon("check", "size-3")}${t(report.closeReason === "returned" ? "status.returned" : "status.closed")}</span>`;
    }
    if (report.claim && report.claim.status === "pending") {
      return `<span class="badge badge-lime">${t("claim.pendingBadge")}</span>`;
    }
    return "";
  }

  function cardHTML(report) {
    const type = TYPE[report.type];
    const badge = statusBadge(report);
    const handin = report.handinLocation !== undefined
      ? `<p data-report-handin="${esc(report.handinLocation)}" class="text-[12px] text-muted-foreground">${esc(t("report.handin"))}: ${esc(report.handinLocation || t("report.handinEmpty"))}</p>`
      : "";
    return `
      <a class="report-card group animate-fade-in" href="#report/${esc(report.id)}" data-report="${esc(report.id)}"
         aria-label="${esc(report.title[state.lang])} · ${esc(type[state.lang])} · ${esc(locLabel(report.location))}">
        <div class="thumb">
          <img class="thumb-img" src="${esc(report.img)}" alt="${esc(report.title[state.lang])}" loading="lazy" />
          <span class="badge ${type.cls} absolute left-3 top-3">${esc(type[state.lang])}</span>
          ${badge ? `<span class="absolute right-3 top-3">${badge}</span>` : ""}
        </div>
        <div class="flex flex-1 flex-col gap-3 p-4">
          <div class="flex items-start justify-between gap-3">
            <h3 class="min-w-0 text-[15px] font-semibold leading-snug text-foreground">${esc(report.title[state.lang])}</h3>
            <span class="badge badge-neutral shrink-0">${esc(catLabel(report.category))}</span>
          </div>
          ${handin}
          <div class="mt-auto flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
            <span class="inline-flex min-w-0 items-center gap-1.5">
              ${icon("pin", "size-[15px] shrink-0")}
              <span class="truncate">${esc(locLabel(report.location))}</span>
            </span>
            <time class="shrink-0" datetime="${esc(report.date)}">${esc(fmtDate(report.date))}</time>
          </div>
        </div>
      </a>`;
  }

  function renderBoard() {
    const list = visibleReports();
    const grid = document.getElementById("board-grid");
    const empty = document.getElementById("board-empty");
    grid.innerHTML = list.map(cardHTML).join("");
    grid.classList.toggle("hidden", list.length === 0);
    empty.classList.toggle("hidden", list.length !== 0);
    document.getElementById("result-count").textContent = String(list.length);
    document.getElementById("nav-board-count").textContent = String(reports.filter((r) => r.status === "open").length);
    document.getElementById("nav-pending-count").textContent = String(reports.filter((r) => r.status === "pending").length);
    document.getElementById("clear-filters").classList.toggle("hidden", activeFilterCount() === 0);
    document.getElementById("mobile-filter-count").textContent = String(activeFilterCount());
    document.getElementById("search-clear").classList.toggle("hidden", !state.q);
    document.getElementById("search-clear").classList.toggle("flex", Boolean(state.q));
    renderDesktopFilters();
    renderMobileFilters();
  }

  function renderDesktopFilters() {
    const bar = document.getElementById("filter-bar");
    bar.innerHTML = defsToHTML();
  }

  function defsToHTML() {
    return filterDefs()
      .map((def) => {
        const value = state.filters[def.key];
        const active = value !== "all";
        const label = active ? optionLabel(def.key, value) : t(def.labelKey);
        return `
          <div class="relative" data-dropdown="${def.key}">
            <button class="filter-trigger" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t(def.labelKey))}">
              <span class="truncate">${esc(label)}</span>
              ${icon("chevron", "size-4 shrink-0 text-muted-foreground")}
            </button>
            <div class="menu" role="listbox" aria-label="${esc(t(def.labelKey))}">
              ${def.options
                .map(
                  (opt) => `
                <button type="button" class="menu-item" role="option" aria-selected="${opt.value === value}" data-value="${esc(opt.value)}">
                  <span>${esc(opt.label)}</span>
                  ${icon("check", "menu-check")}
                </button>`
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");
  }

  function renderMobileFilters() {
    const wrap = document.getElementById("filter-groups");
    wrap.innerHTML = filterDefs()
      .map(
        (def) => `
        <section class="mb-1 rounded-lg p-1">
          <h3 class="px-2 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">${esc(t(def.labelKey))}</h3>
          <div role="radiogroup" aria-label="${esc(t(def.labelKey))}" data-filter-group="${def.key}">
            ${def.options
              .map(
                (opt) => `
              <button type="button" class="radio-row" role="radio" aria-checked="${state.filters[def.key] === opt.value}" data-value="${esc(opt.value)}">
                <span>${esc(opt.label)}</span>
                <span class="radio-dot" aria-hidden="true"></span>
              </button>`
              )
              .join("")}
          </div>
        </section>`
      )
      .join("");
  }

  function renderMyReports() {
    const list = reports.filter((r) => r.mine);
    const grid = document.getElementById("my-grid");
    grid.innerHTML = list.map(cardHTML).join("");
    document.getElementById("my-empty").classList.toggle("hidden", list.length !== 0);
    document.getElementById("my-open-count").textContent = String(list.filter((r) => r.status === "open").length);
    document.getElementById("my-pending-count").textContent = String(list.filter((r) => r.status === "pending").length);
    document.getElementById("my-closed-count").textContent = String(list.filter((r) => r.status === "closed").length);
  }

  function renderModeration() {
    const queue = reports.filter((r) => r.status === "pending");
    document.getElementById("mod-count").textContent = String(queue.length);
    document.getElementById("moderation-list").innerHTML = queue
      .map(
        (r) => `
        <article class="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
          <a href="#report/${esc(r.id)}" data-report="${esc(r.id)}" class="flex min-w-0 flex-1 items-center gap-3">
            <img src="${esc(r.img)}" alt="" class="size-16 shrink-0 rounded-md object-cover sm:size-20" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="badge ${TYPE[r.type].cls}">${esc(TYPE[r.type][state.lang])}</span>
                <span class="text-[11px] text-muted-foreground">${esc(r.id)}</span>
              </div>
              <h3 class="mt-1.5 truncate text-[14px] font-semibold">${esc(r.title[state.lang])}</h3>
              <p class="mt-0.5 truncate text-[12px] text-muted-foreground">
                ${esc(t("mod.reporter"))}: ${esc(r.reporter[state.lang])} · ${esc(locLabel(r.location))} · ${esc(fmtDate(r.date))}
              </p>
            </div>
          </a>
          <div class="flex shrink-0 gap-2">
            <button class="btn btn-sm btn-outline flex-1 sm:flex-none" data-reject="${esc(r.id)}">
              ${icon("x", "size-4")}
              ${esc(t("mod.reject"))}
            </button>
            <button class="btn btn-sm btn-primary flex-1 sm:flex-none" data-approve="${esc(r.id)}">
              ${icon("check", "size-4")}
              ${esc(t("mod.approve"))}
            </button>
          </div>
        </article>`
      )
      .join("");
    document.getElementById("moderation-empty").classList.toggle("hidden", queue.length !== 0);
    document.getElementById("moderation-list").classList.toggle("hidden", queue.length === 0);
  }

  function renderHistory() {
    const entries = reports
      .flatMap((r) => r.events.map((e) => ({ ...e, report: r })))
      .sort((a, b) => new Date(b.at) - new Date(a.at));
    document.getElementById("history-list").innerHTML = entries
      .map((entry) => {
        const tone = entry.status === "open" ? "bg-primary/10 text-primary" : entry.status === "closed" ? "bg-lime/30 text-primary" : "bg-muted text-muted-foreground";
        return `
        <li class="flex items-start gap-3 px-4 py-3.5">
          <span class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${tone}">
            ${icon(entry.status === "closed" ? "circle-check" : entry.status === "open" ? "check" : "clock")}
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[13px] font-medium">${esc(t(`event.${entry.status}`))}</p>
            <p class="mt-0.5 truncate text-[12px] text-muted-foreground">${esc(entry.report.title[state.lang])} · ${esc(entry.by)}</p>
          </div>
          <time class="shrink-0 text-[11.5px] text-muted-foreground">${esc(fmtTime(entry.at))}</time>
        </li>`;
      })
      .join("");
  }

  function renderSettings() {
    document.getElementById("location-count").textContent = String(LOCATIONS.length);
    document.getElementById("location-list").innerHTML = LOCATIONS.map(
      (loc) => `
      <li class="flex items-center gap-3 px-4 py-2.5">
        <span class="flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">${icon("pin")}</span>
        <span class="min-w-0 flex-1 truncate text-[13px] font-medium">${esc(loc[state.lang])}</span>
        <span class="badge ${loc.active ? "badge-outline" : "badge-neutral"}">${esc(loc.active ? t("settings.active") : t("settings.retired"))}</span>
        <button class="text-[11.5px] font-medium text-muted-foreground hover:text-foreground hover:underline" data-toggle-location="${esc(loc.id)}">
          ${esc(loc.active ? t("settings.retire") : t("settings.restore"))}
        </button>
      </li>`
    ).join("");
    document.getElementById("member-list").innerHTML = MEMBERS.map((member) => `
      <li class="flex items-center gap-3 px-4 py-3">
        <span class="flex size-9 items-center justify-center rounded-full ${member.tone} text-[12px] font-bold">${esc(member.initials)}</span>
        <div class="min-w-0 flex-1"><p class="truncate text-[13px] font-medium">${esc(member.name)}</p><p class="truncate text-[11.5px] text-muted-foreground">${esc(member.email)}</p></div>
        <label class="max-w-[7rem] text-[11px] leading-tight text-muted-foreground" for="member-role-${esc(member.id)}">${esc(t("settings.roleLabel"))}: ${esc(member.name)}</label>
        <select class="select-native h-9 w-[130px] text-[12px]" id="member-role-${esc(member.id)}" data-member-role="${esc(member.id)}" aria-label="${esc(t("settings.roleLabel"))}: ${esc(member.name)}">
          <option value="member" ${member.role === "member" ? "selected" : ""}>${esc(t("role.member"))}</option>
          <option value="teacher" ${member.role === "teacher" ? "selected" : ""}>${esc(t("role.teacher"))}</option>
          <option value="admin" ${member.role === "admin" ? "selected" : ""}>${esc(t("role.admin"))}</option>
        </select>
      </li>`).join("");
  }

  function renderAll() {
    renderBoard();
    renderMyReports();
    renderModeration();
    renderHistory();
    renderSettings();
  }

  /* ---------- View switching ---------- */

  const VIEW_META = {
    board: { title: "board.title", sub: "board.subtitle" },
    "my-reports": { title: "my.title", sub: "my.subtitle" },
    moderation: { title: "mod.title", sub: "mod.subtitle" },
    history: { title: "history.pageTitle", sub: "history.subtitle" },
    settings: { title: "settings.title", sub: "settings.subtitle" },
  };

  function setView(view) {
    state.view = view;
    document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
    document.getElementById(`view-${view}`)?.classList.remove("hidden");
    document.querySelectorAll("[data-view]").forEach((el) => {
      if (el.dataset.view === view) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
    const meta = VIEW_META[view];
    document.getElementById("page-title").dataset.i18n = meta.title;
    document.getElementById("page-title").textContent = t(meta.title);
    document.getElementById("page-subtitle").dataset.i18n = meta.sub;
    document.getElementById("page-subtitle").textContent = t(meta.sub);
    document.title = `FoundIt — ${t(meta.title)}`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------- Language ---------- */

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (I18N[state.lang][key]) el.textContent = t(key);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.lang));
    });
    const search = document.getElementById("search");
    search.placeholder = state.lang === "th" ? "ค้นหารายการ" : "Search reports";
    search.setAttribute("aria-label", search.placeholder);
    document.getElementById("claim-text").placeholder = t("claim.placeholder");
    document.getElementById("new-location").placeholder = state.lang === "th" ? "ชื่อสถานที่ใหม่" : "New location name";
    document.getElementById("new-location").setAttribute("aria-label", document.getElementById("new-location").placeholder);
    document.getElementById("c-title").placeholder = t("composer.itemPh");
    document.getElementById("c-desc").placeholder = t("composer.descPh");
    document.getElementById("sort-button").querySelector("[data-i18n]").textContent = t(
      state.sort === "newest" ? "sort.newest" : "sort.oldest"
    );
    renderAll();
  }

  /* ---------- Toasts ---------- */

  function toast(message, tone = "success") {
    const host = document.getElementById("toasts");
    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    const toneCls = tone === "success" ? "bg-primary/10 text-primary" : tone === "error" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground";
    el.innerHTML = `
      <span class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${toneCls}">
        ${icon(tone === "success" ? "circle-check" : tone === "error" ? "alert" : "bell")}
      </span>
      <p class="flex-1 text-[13px] font-medium leading-snug">${esc(message)}</p>
      <button class="inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted" aria-label="${esc(t("action.close"))}">
        ${icon("x", "size-3.5")}
      </button>`;
    el.querySelector("button").addEventListener("click", () => el.remove());
    host.appendChild(el);
    window.setTimeout(() => {
      el.style.transition = "opacity .2s ease, transform .2s ease";
      el.style.opacity = "0";
      el.style.transform = "translateY(6px)";
      window.setTimeout(() => el.remove(), 220);
    }, 4200);
  }

  /* ---------- Report detail + claim ---------- */

  function openReport(id) {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    state.activeReportId = id;
    const type = TYPE[report.type];
    document.getElementById("rd-photo").src = report.img;
    document.getElementById("rd-photo").alt = report.title[state.lang];
    document.getElementById("rd-type").textContent = type[state.lang];
    document.getElementById("rd-type").className = `badge ${type.cls}`;
    const status = document.getElementById("rd-status");
    status.className = `badge ${report.status === "closed" ? "badge-lime" : "badge-neutral"}`;
    status.textContent = report.status === "closed" ? t(report.closeReason === "returned" ? "status.returned" : "status.closed") : report.status === "pending" ? t("status.pending") : report.status === "rejected" ? t("status.rejected") : "";
    status.classList.toggle("hidden", report.status === "open");
    document.getElementById("rd-title").textContent = report.title[state.lang];
    document.getElementById("rd-meta").textContent = `${report.reporter[state.lang]} · ${t("detail.date")} ${fmtDate(report.date)}`;
    document.getElementById("rd-category").textContent = catLabel(report.category);
    document.getElementById("rd-category-2").textContent = catLabel(report.category);
    document.getElementById("rd-desc").textContent = report.desc[state.lang];
    document.getElementById("rd-location").innerHTML = `${icon("pin", "size-3.5 text-muted-foreground")}${esc(locLabel(report.location))}`;
    document.getElementById("rd-date").textContent = fmtDate(report.date);
    document.getElementById("rd-reporter").textContent = report.reporter[state.lang];
    document.getElementById("rd-id").textContent = `${t("detail.id")} ${report.id}`;
    document.getElementById("rd-history").innerHTML = report.events
      .map(
        (event) => `
        <li class="flex gap-2.5">
          <span class="mt-1 size-1.5 shrink-0 rounded-full bg-primary"></span>
          <span class="min-w-0">
            <span class="block text-[12.5px] font-medium">${esc(t(`event.${event.status}`))}</span>
            <span class="block text-[11.5px] text-muted-foreground">${esc(event.by)} · ${esc(fmtTime(event.at))}</span>
          </span>
        </li>`
      )
      .join("");

    const alertBox = document.getElementById("rd-claim-alert");
    const claimBtn = document.getElementById("rd-claim-btn");
    const claimed = report.claim && report.claim.status === "pending";
    alertBox.classList.toggle("hidden", !claimed);
    alertBox.classList.toggle("flex", Boolean(claimed));
    claimBtn.disabled = claimed || report.type !== "found" || report.status !== "open";
    claimBtn.querySelector("[data-i18n]").textContent = claimed ? t("detail.claimed") : t("detail.claim");

    const dialog = document.getElementById("report-dialog");
    if (!dialog.open) dialog.showModal();
  }

  function openClaim() {
    const report = reports.find((r) => r.id === state.activeReportId);
    if (!report) return;
    state.claimReportId = report.id;
    document.getElementById("claim-sub").textContent = `${report.title[state.lang]} · ${report.id}`;
    const field = document.getElementById("claim-text");
    field.value = "";
    field.closest("[data-invalid]").dataset.invalid = "false";
    field.setAttribute("aria-invalid", "false");
    document.getElementById("claim-dialog").showModal();
    window.setTimeout(() => field.focus(), 60);
  }

  function submitClaim(event) {
    event.preventDefault();
    const field = document.getElementById("claim-text");
    const value = field.value.trim();
    if (value.length < 10) {
      field.closest("[data-invalid]").dataset.invalid = "true";
      field.setAttribute("aria-invalid", "true");
      field.focus();
      return;
    }
    const report = reports.find((r) => r.id === state.claimReportId);
    if (!report) return;
    report.claim = { status: "pending", text: value };
    report.events.push({ status: "claimed", at: new Date().toISOString(), by: "ศิรินทร์ ก." });
    document.getElementById("claim-dialog").close();
    document.getElementById("report-dialog").close();
    renderAll();
    toast(t("toast.claim"));
    openReport(report.id);
  }

  /* ---------- Composer ---------- */

  function fillSelect(select, options, selected) {
    select.innerHTML = options
      .map((opt) => `<option value="${esc(opt.value)}" ${opt.value === selected ? "selected" : ""}>${esc(opt.label)}</option>`)
      .join("");
  }

  function openComposer(type) {
    state.composerType = type;
    const isFound = type === "found";
    const dialog = document.getElementById("composer-dialog");
    document.getElementById("composer-title").textContent = t(isFound ? "composer.foundTitle" : "composer.missingTitle");
    document.getElementById("composer-sub").textContent = t("composer.sub");
    const badge = document.getElementById("composer-icon");
    badge.className = `mt-0.5 flex size-9 items-center justify-center rounded-md ${isFound ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`;
    badge.innerHTML = icon(isFound ? "check" : "plus", "size-[18px]");
    document.getElementById("c-location-label").textContent = t(isFound ? "composer.locationFound" : "composer.locationLost");
    document.getElementById("c-date-label").textContent = t(isFound ? "composer.dateFound" : "composer.dateLost");
    document.getElementById("c-handin-field").classList.toggle("hidden", !isFound);
    const submit = document.getElementById("composer-submit");
    submit.className = `btn ${isFound ? "btn-primary" : "btn-destructive"}`;
    submit.textContent = t("composer.publish");

    const form = document.getElementById("composer-form");
    form.reset();
    ["c-title", "c-desc"].forEach((id) => {
      const input = document.getElementById(id);
      input.closest("[data-invalid]").dataset.invalid = "false";
      input.setAttribute("aria-invalid", "false");
    });
    resetPhoto();
    fillSelect(document.getElementById("c-category"), CATEGORIES.map((c) => ({ value: c.value, label: c[state.lang] })), "school");
    fillSelect(
      document.getElementById("c-location"),
      LOCATIONS.filter((l) => l.active).map((l) => ({ value: l.id, label: l[state.lang] })),
      "cafeteria"
    );
    fillSelect(
      document.getElementById("c-handin"),
      [
        { value: "", label: t("composer.noHandin") },
        { value: "office", label: state.lang === "th" ? "ห้องธุรการ" : "Front office" },
        ...LOCATIONS.filter((l) => l.active).map((l) => ({ value: l.id, label: l[state.lang] })),
      ],
      ""
    );
    document.getElementById("c-date").value = "2026-12-05";
    document.getElementById("c-date").max = "2026-12-05";
    dialog.showModal();
    window.setTimeout(() => document.getElementById("c-title").focus(), 60);
  }

  function resetPhoto() {
    if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
    state.photoUrl = null;
    document.getElementById("c-photo").value = "";
    document.getElementById("photo-preview").classList.add("hidden");
    document.getElementById("photo-preview").classList.remove("flex");
  }

  function submitComposer(event) {
    event.preventDefault();
    const title = document.getElementById("c-title");
    const desc = document.getElementById("c-desc");
    const titleInvalid = title.value.trim().length === 0;
    const descInvalid = desc.value.trim().length < 10;
    title.closest("[data-invalid]").dataset.invalid = String(titleInvalid);
    title.setAttribute("aria-invalid", String(titleInvalid));
    desc.closest("[data-invalid]").dataset.invalid = String(descInvalid);
    desc.setAttribute("aria-invalid", String(descInvalid));
    if (titleInvalid) return title.focus();
    if (descInvalid) return desc.focus();

    const type = state.composerType;
    const location = document.getElementById("c-location").value;
    reports.unshift({
      id: `RPT-${1043 + reports.length}`,
      type,
      title: { th: title.value.trim(), en: title.value.trim() },
      category: document.getElementById("c-category").value,
      location,
      ...(type === "found" ? { handinLocation: document.getElementById("c-handin").value } : {}),
      date: document.getElementById("c-date").value || "2026-12-05",
      status: "pending",
      mine: true,
      reporter: { th: "ศิรินทร์ ก.", en: "Sirin K." },
      desc: { th: desc.value.trim(), en: desc.value.trim() },
      img: state.photoUrl || (type === "found" ? "assets/item-pencilcase.jpg" : "assets/item-notebook.jpg"),
      claim: null,
      events: [{ status: "pending", at: new Date().toISOString(), by: "ศิรินทร์ ก." }],
    });
    state.photoUrl = null; // keep the blob URL alive for the new card
    document.getElementById("composer-dialog").close();
    resetPhoto();
    renderAll();
    toast(t("toast.report"));
    setView("board");
  }

  /* ---------- Moderation ---------- */

  function decide(id, approve) {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    if (approve) {
      report.status = "open";
      report.events.push({ status: "open", at: new Date().toISOString(), by: "อรทัย ว." });
      toast(`${t("toast.approved")} · ${report.title[state.lang]}`);
    } else {
      report.status = "rejected";
      report.events.push({ status: "rejected", at: new Date().toISOString(), by: "อรทัย ว." });
      toast(`${t("toast.rejected")} · ${report.title[state.lang]}`, "error");
    }
    renderAll();
  }

  function requestReject(id) {
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    pendingRejectId = id;
    document.getElementById("reject-message").textContent = t("reject.message").replace("{title}", report.title[state.lang]);
    document.getElementById("reject-dialog").showModal();
  }

  /* ---------- Wiring ---------- */

  function closeMenus(except) {
    document.querySelectorAll("[data-dropdown]").forEach((wrap) => {
      if (wrap === except) return;
      wrap.querySelector(".menu").dataset.open = "false";
      wrap.querySelector(".filter-trigger").setAttribute("aria-expanded", "false");
    });
  }

  function wire() {
    // Navigation
    document.querySelectorAll("[data-view]").forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        setView(link.dataset.view);
      });
    });

    // Language
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.lang;
        applyLanguage();
      });
    });

    // Persistent light/dark theme
    const themeToggle = document.getElementById("theme-toggle");
    const setTheme = (theme) => {
      const isDark = theme === "dark";
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      themeToggle.setAttribute("aria-checked", String(isDark));
      try {
        localStorage.setItem("foundit:theme", isDark ? "dark" : "light");
      } catch (error) {}
    };
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    themeToggle.addEventListener("click", () => {
      setTheme(themeToggle.getAttribute("aria-checked") === "true" ? "light" : "dark");
    });

    // Sidebar collapse
    const sidebar = document.getElementById("sidebar");
    const collapsed = document.documentElement.dataset.sidebar === "collapsed";
    sidebar.dataset.collapsed = String(collapsed);
    document.getElementById("sidebar-toggle").setAttribute("aria-expanded", String(!collapsed));
    document.getElementById("brand-toggle").setAttribute("aria-expanded", String(!collapsed));
    const toggleSidebar = (next) => {
      sidebar.dataset.collapsed = String(next);
      document.getElementById("sidebar-toggle").setAttribute("aria-expanded", String(!next));
      document.getElementById("brand-toggle").setAttribute("aria-expanded", String(!next));
      try {
        localStorage.setItem("foundit:sidebar", next ? "collapsed" : "expanded");
      } catch (error) {}
    };
    document.getElementById("sidebar-toggle").addEventListener("click", () => {
      toggleSidebar(sidebar.dataset.collapsed !== "true");
    });
    document.getElementById("brand-toggle").addEventListener("click", () => {
      toggleSidebar(sidebar.dataset.collapsed !== "true");
    });

    // Search
    const search = document.getElementById("search");
    let debounce;
    search.addEventListener("input", () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => {
        state.q = search.value.trim();
        renderBoard();
      }, 120);
    });
    document.getElementById("search-clear").addEventListener("click", () => {
      search.value = "";
      state.q = "";
      renderBoard();
      search.focus();
    });

    // Desktop filter dropdowns (delegated)
    document.getElementById("filter-bar").addEventListener("click", (event) => {
      const trigger = event.target.closest(".filter-trigger");
      const wrap = event.target.closest("[data-dropdown]");
      if (!wrap) return;
      const menu = wrap.querySelector(".menu");
      if (trigger) {
        const open = menu.dataset.open === "true";
        closeMenus();
        menu.dataset.open = String(!open);
        trigger.setAttribute("aria-expanded", String(!open));
        if (!open) menu.querySelector(".menu-item")?.focus();
        return;
      }
      const option = event.target.closest(".menu-item");
      if (option) {
        state.filters[wrap.dataset.dropdown] = option.dataset.value;
        closeMenus();
        renderBoard();
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-dropdown]")) closeMenus();
      if (!event.target.closest("#notifications") && !event.target.closest("#bell-button")) closeNotifications();
      if (!event.target.closest("#tweaks-panel") && !event.target.closest("#tweaks-toggle")) closeTweaks();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenus();
      const menu = document.activeElement?.closest(".menu");
      if (menu && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
        event.preventDefault();
        const items = [...menu.querySelectorAll(".menu-item")];
        const index = items.indexOf(document.activeElement);
        const next = event.key === "ArrowDown" ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
        items[next]?.focus();
      }
    });

    // Mobile filter sheet
    document.getElementById("open-filters").addEventListener("click", () => {
      document.getElementById("filter-sheet").showModal();
    });
    document.getElementById("filter-groups").addEventListener("click", (event) => {
      const row = event.target.closest(".radio-row");
      if (!row) return;
      const group = row.closest("[data-filter-group]");
      state.filters[group.dataset.filterGroup] = row.dataset.value;
      renderBoard();
      renderMobileFilters();
    });
    document.getElementById("filter-reset").addEventListener("click", () => {
      resetFilters();
      renderMobileFilters();
    });

    document.getElementById("clear-filters").addEventListener("click", resetFilters);
    document.getElementById("empty-clear").addEventListener("click", resetFilters);

    document.getElementById("sort-button").addEventListener("click", () => {
      state.sort = state.sort === "newest" ? "oldest" : "newest";
      document.getElementById("sort-button").querySelector("[data-i18n]").textContent = t(
        state.sort === "newest" ? "sort.newest" : "sort.oldest"
      );
      renderBoard();
    });

    // Cards and moderation actions (delegated)
    document.addEventListener("click", (event) => {
      const card = event.target.closest("[data-report]");
      if (card) {
        event.preventDefault();
        openReport(card.dataset.report);
        return;
      }
      const approve = event.target.closest("[data-approve]");
      if (approve) return decide(approve.dataset.approve, true);
      const reject = event.target.closest("[data-reject]");
      if (reject) return requestReject(reject.dataset.reject);
      const compose = event.target.closest("[data-compose]");
      if (compose) openComposer(compose.dataset.compose);
    });

    // Dialogs
    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => btn.closest("dialog")?.close());
    });
    document.querySelectorAll("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
    });

    document.getElementById("rd-claim-btn").addEventListener("click", openClaim);
    document.getElementById("claim-form").addEventListener("submit", submitClaim);
    document.getElementById("composer-form").addEventListener("submit", submitComposer);

    // Photo picker
    document.getElementById("c-photo").addEventListener("change", (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (state.photoUrl) URL.revokeObjectURL(state.photoUrl);
      state.photoUrl = URL.createObjectURL(file);
      document.getElementById("photo-preview-img").src = state.photoUrl;
      document.getElementById("photo-name").textContent = file.name;
      document.getElementById("photo-preview").classList.remove("hidden");
      document.getElementById("photo-preview").classList.add("flex");
    });
    document.getElementById("photo-remove").addEventListener("click", resetPhoto);

    // Notifications
    document.getElementById("bell-button").addEventListener("click", () => {
      const panel = document.getElementById("notifications");
      const open = panel.classList.contains("hidden");
      panel.classList.toggle("hidden", !open);
      document.getElementById("bell-button").setAttribute("aria-expanded", String(open));
    });
    document.getElementById("mark-read").addEventListener("click", () => {
      document.getElementById("bell-dot").classList.add("hidden");
      toast(state.lang === "th" ? "ทำเครื่องหมายว่าอ่านแล้ว" : "Marked all as read", "info");
    });

    // Settings
    document.getElementById("add-location-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = document.getElementById("new-location");
      const name = input.value.trim();
      if (!name) return input.focus();
      LOCATIONS.push({ id: `loc-${Date.now()}`, th: name, en: name, active: true });
      input.value = "";
      renderAll();
      toast(t("toast.location"));
    });
    document.getElementById("location-list").addEventListener("click", (event) => {
      const btn = event.target.closest("[data-toggle-location]");
      if (!btn) return;
      const loc = LOCATIONS.find((l) => l.id === btn.dataset.toggleLocation);
      loc.active = !loc.active;
      renderAll();
      toast(t(loc.active ? "toast.restored" : "toast.removed"));
    });
    document.getElementById("invite-button").addEventListener("click", () => toast(t("toast.invite"), "info"));
    document.getElementById("member-list").addEventListener("change", (event) => {
      const select = event.target.closest("[data-member-role]");
      if (!select) return;
      const member = MEMBERS.find((item) => item.id === select.dataset.memberRole);
      if (!member) return;
      member.role = select.value;
      toast(t("settings.roleChanged"), "info");
    });
    document.getElementById("reject-cancel").addEventListener("click", () => {
      pendingRejectId = null;
      document.getElementById("reject-dialog").close();
    });
    document.getElementById("reject-confirm").addEventListener("click", () => {
      if (!pendingRejectId) return;
      const id = pendingRejectId;
      pendingRejectId = null;
      document.getElementById("reject-dialog").close();
      decide(id, false);
    });
    document.getElementById("sign-out").addEventListener("click", () => toast(t("toast.signedOut"), "info"));
    // Tweaks
    document.getElementById("tweaks-toggle").addEventListener("click", () => {
      const panel = document.getElementById("tweaks-panel");
      const open = panel.classList.contains("hidden");
      panel.classList.toggle("hidden", !open);
      document.getElementById("tweaks-toggle").setAttribute("aria-expanded", String(open));
    });
    document.getElementById("tweak-photo").addEventListener("change", (event) => {
      document.body.dataset.photo = event.target.value;
    });
    document.getElementById("tweak-density").addEventListener("change", (event) => {
      document.body.dataset.density = event.target.value;
    });

    // Deep links
    window.addEventListener("hashchange", () => {
      const match = window.location.hash.match(/^#report\/(.+)$/);
      if (match) openReport(decodeURIComponent(match[1]));
    });
  }

  function resetFilters() {
    state.filters = { type: "all", category: "all", location: "all", time: "all", status: "all" };
    state.q = "";
    document.getElementById("search").value = "";
    renderBoard();
  }

  function closeNotifications() {
    document.getElementById("notifications").classList.add("hidden");
    document.getElementById("bell-button").setAttribute("aria-expanded", "false");
  }

  function closeTweaks() {
    document.getElementById("tweaks-panel").classList.add("hidden");
    document.getElementById("tweaks-toggle").setAttribute("aria-expanded", "false");
  }

  // Boot
  applyLanguage();
  setView("board");
  wire();
  const deepLink = window.location.hash.match(/^#report\/(.+)$/);
  if (deepLink) openReport(decodeURIComponent(deepLink[1]));
})();
