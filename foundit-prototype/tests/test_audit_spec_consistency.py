from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[2]
PRD = (ROOT / "docs/product-spec/01-product-requirements.md").read_text()
FEATURES = (ROOT / "docs/product-spec/02-features-and-mvps.md").read_text()
DESIGN = (ROOT / "docs/product-spec/03-design-system.md").read_text()


class AuditSpecConsistencyTests(unittest.TestCase):
    def test_found_hand_in_location_is_optional_and_may_be_blank(self):
        creation = PRD.split("### 6.4 Report creation", 1)[1].split("### 6.5", 1)[0].lower()
        self.assertIn("hand-in/storage place (optional; may be left blank)", creation)
        self.assertIn("may be left blank", creation)

    def test_role_selection_is_mvp1_and_not_new_mvp2_work(self):
        adm01 = FEATURES.split("| ADM-01", 1)[1].split("\n", 1)[0]
        self.assertIn("P0", adm01)
        self.assertIn("ADM-01", FEATURES.split("**MVP 1 —", 1)[1].split("**MVP 2 —", 1)[0])
        mvp2 = FEATURES.split("**MVP 2 —", 1)[1].split("**Later candidates**", 1)[0]
        mvp2_scope = mvp2.split("role selection is already delivered", 1)[0]
        self.assertNotIn("explicit role selection", mvp2_scope.lower())
        self.assertIn("invitation", mvp2.lower())
        self.assertIn("activation", mvp2.lower())
        prd_mvp2 = PRD.split("### MVP 2 —", 1)[1].split("###", 1)[0].lower()
        member_management = next(line for line in prd_mvp2.splitlines() if line.startswith("- admin member management"))
        self.assertNotIn("with explicit role selection", member_management)
        self.assertIn("invitation", prd_mvp2)
        self.assertIn("activation", prd_mvp2)

    def test_member_access_hint_is_local_demo_state_in_both_languages(self):
        app = (ROOT / "foundit-prototype/app.js").read_text()
        self.assertIn('"settings.membersHint": "การเปลี่ยนบทบาทเป็นเพียงตัวอย่างในหน้านี้ ไม่มีการเชื่อมต่อการกำหนดสิทธิ์ฝั่งเซิร์ฟเวอร์"', app)
        self.assertIn('"settings.membersHint": "Role changes are demo-only local page state; no backend authorization is connected."', app)
        self.assertNotIn("สิทธิ์ถูกตรวจสอบที่ฐานข้อมูล", app)
        self.assertNotIn("Access is enforced in the database", app)

    def test_type_status_close_reason_and_claim_state_are_separate(self):
        for concept in ("report type", "workflow status", "close reason", "claim status"):
            self.assertIn(concept, FEATURES.lower())
        self.assertIn("closed", FEATURES.lower())
        self.assertIn("returned", FEATURES.lower())
        self.assertIn("close reason explicitly says the item was returned", FEATURES.lower())
        self.assertIn("return request pending", FEATURES.lower())

    def test_moderation_has_explicit_accessible_labels_and_feedback(self):
        mod01 = FEATURES.split("| MOD-01", 1)[1].split("\n", 1)[0]
        mod02 = FEATURES.split("| MOD-02", 1)[1].split("\n", 1)[0]
        self.assertIn("accessible name", mod01.lower() + mod02.lower())
        self.assertIn("approve", mod02.lower())
        self.assertIn("reject", mod02.lower())
        self.assertIn("confirmation step before applying a rejection", mod02.lower())
        self.assertIn("feedback", mod02.lower())
        self.assertIn("confirmation", DESIGN.lower())
        self.assertIn("feedback", DESIGN.lower())


if __name__ == "__main__":
    unittest.main()
