import re

from privacy import EMAIL, PHONE

HEADINGS = {
    "Education": r"education|academic",
    "Skills": r"skills|technologies|tech stack",
    "Projects": r"projects?",
    "Experience or internships": r"experience|internships?|work history|employment",
}
ACTION_VERBS = {
    "built", "developed", "designed", "implemented", "created", "led", "managed", "improved",
    "reduced", "increased", "optimized", "optimised", "analyzed", "analysed", "deployed",
    "automated", "integrated", "trained", "tested", "launched", "collaborated", "engineered",
    "delivered", "wrote", "achieved", "organized", "organised", "presented", "researched",
    "migrated", "configured",
}
BULLET = re.compile(r"^\s*(?:[•●▪◦■►▶\-*]|\d+[.)])\s+")
PRIVATE_USE = re.compile(r"[\ue000-\uf8ff]")


def _item(check, status, message):
    return {"check": check, "status": status, "message": message}


def ats_check(text, meta=None):
    meta = meta or {}
    items = []
    low = text.lower()
    words = len(text.split())
    pages = meta.get("pages")
    ext = meta.get("ext", "")

    # 1. Readable text (scanned PDFs have almost none)
    chars = len(text.strip())
    per_page = chars / pages if pages else chars
    if per_page < 300:
        items.append(_item("Readable text", "fail",
            "Very little text could be read. If this is a scanned image, export a text-based PDF, because ATS software cannot read images."))
    else:
        items.append(_item("Readable text", "pass", "Text was extracted cleanly."))

    # 2. Length
    if pages and pages > 2:
        items.append(_item("Length", "warn", f"{pages} pages. Freshers should usually keep to 1 or 2."))
    elif words < 150:
        items.append(_item("Length", "warn", f"Only about {words} words. Add projects, skills and achievements."))
    elif words > 900:
        items.append(_item("Length", "warn", f"About {words} words is long. Trim to the most relevant points."))
    else:
        items.append(_item("Length", "pass", f"About {words} words, which is a good length."))

    # 3. Contact details (checked on the original text, before the privacy guard)
    has_email, has_phone = bool(EMAIL.search(text)), bool(PHONE.search(text))
    if not has_email:
        items.append(_item("Contact details", "fail", "No email address found. Recruiters need one."))
    elif not has_phone:
        items.append(_item("Contact details", "warn", "Email found, but no phone number."))
    else:
        items.append(_item("Contact details", "pass", "Email and phone number found."))

    # 4. Profile links
    if re.search(r"linkedin|github", low):
        items.append(_item("Profile links", "pass", "LinkedIn or GitHub link found."))
    else:
        items.append(_item("Profile links", "warn", "Add your GitHub and LinkedIn links."))

    # 5. Standard section headings
    heads = [l.strip().lower() for l in text.splitlines() if 0 < len(l.strip()) <= 40]
    missing = [name for name, pat in HEADINGS.items() if not any(re.search(pat, h) for h in heads)]
    if missing:
        items.append(_item("Section headings", "warn",
            f"Could not find a heading for: {', '.join(missing)}. Use plain, standard headings so ATS can sort your content."))
    else:
        items.append(_item("Section headings", "pass", "Education, skills, projects and experience headings found."))

    # 6. Bullet quality
    bullets = [BULLET.sub("", l).strip() for l in text.splitlines() if BULLET.match(l)]
    if not bullets:
        items.append(_item("Bullet points", "warn", "No bullet points detected. Short bullets are easier for ATS and recruiters to scan."))
    else:
        def starts_with_verb(b):
            m = re.match(r"[A-Za-z]+", b)
            if not m:
                return False
            w = m.group(0).lower()
            return w in ACTION_VERBS or (w.endswith("ed") and len(w) > 3)

        verb_share = sum(starts_with_verb(b) for b in bullets) / len(bullets)
        num_share = sum(bool(re.search(r"\d", b)) for b in bullets) / len(bullets)

        if verb_share < 0.5:
            items.append(_item("Action verbs", "warn",
                f"Only {round(verb_share * 100)}% of bullets start with an action verb such as built, designed or improved."))
        else:
            items.append(_item("Action verbs", "pass", "Most bullets start with action verbs."))

        if num_share < 0.3:
            items.append(_item("Measurable results", "warn",
                f"Only {round(num_share * 100)}% of bullets include a number. Add metrics such as accuracy, users or time saved."))
        else:
            items.append(_item("Measurable results", "pass", "Many bullets include numbers."))

    # 7. Characters that parsers misread
    if PRIVATE_USE.search(text):
        items.append(_item("Special characters", "warn",
            "Icon-font symbols were found. They can appear as garbage to ATS, so use plain text for contact details."))

    # 8. Images and tables
    if meta.get("images"):
        items.append(_item("Images", "warn", f"{meta['images']} image(s) found. ATS ignores images, so keep key information as text."))
    if meta.get("tables"):
        items.append(_item("Tables", "warn", f"{meta['tables']} table(s) found. Some ATS read table cells out of order."))

    # 9. File type
    if ext == "txt":
        items.append(_item("File type", "warn", "Plain text has no structure. Upload a PDF or DOCX."))

    points = {"pass": 1, "warn": 0.5, "fail": 0}
    score = round(100 * sum(points[i["status"]] for i in items) / len(items))
    return {"score": score, "checks": items}