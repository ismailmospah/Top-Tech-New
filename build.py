#!/usr/bin/env python3
"""Builds public/index.html (Arabic, the main page) and public/en.html (English) from template.tpl.

Edit the copy or the project list here, then run:  python3 build.py
"""
import base64
import html
import json
import re
import time
from pathlib import Path

ROOT = Path(__file__).parent

# slug, seconds, vertical?, background, ink, (Arabic title, kind), (English title, kind)
PROJECTS = [
    ("modmen", 30, 0, "#D4320A", "#FFF3DC", ("مدمن شاورما", "إعلان افتتاح مطعم في الرياض"), ("Modmen Shawarma", "Restaurant launch ad, Riyadh")),
    ("nowcap", 56, 0, "#E6DEFF", "#24164A", ("nowcap.ai", "فيديو تعريفي لمنصة SaaS"), ("nowcap.ai", "SaaS explainer")),
    ("aqdar", 108, 0, "#F59AC0", "#3A0D25", ("أقدر", "تعريف بتطبيق للأمهات من ذوات الإعاقة"), ("Maternal Able", "Explainer for an app supporting mothers with disabilities")),
    ("orion", 70, 0, "#12201F", "#FFB53D", ("أورايون", "إعلان خدمات صيانة ومرافق في مدينتي"), ("Orion", "Facility services ad, Madinaty")),
    ("sobys", 32, 0, "#F7E0D5", "#3F4A22", ("So.byso", "حملة اليوم الوطني السعودي"), ("So.byso", "Saudi National Day campaign")),
    ("unilink", 62, 0, "#1B647F", "#EAF8FB", ("UniLink", "تعريف بمنصة جامعية"), ("UniLink", "University platform explainer")),
    ("treadmill", 90, 0, "#F2B33D", "#3A1C0C", ("الاحتمال الأفضل", "قصة قصيرة بالشخصيات"), ("The Better Option", "Character story")),
    ("luna", 42, 0, "#FBF6E3", "#8A1F86", ("LUNA", "فيديو لعلامة حلويات"), ("LUNA", "Brand film for a sweets maker")),
    ("solopro", 127, 0, "#26333B", "#7CE6F2", ("SoloPro", "تعريف بمنصة عمل حر"), ("SoloPro", "Freelance platform explainer")),
    ("awja", 37, 1, "#F3EAD6", "#B5371A", ("العوجا", "إعلان لعبة بالطول للسوشيال"), ("Al Awja", "Vertical game promo for social")),
    ("florial", 30, 0, "#CBC1F7", "#2B1457", ("Florial", "إعلان تنظيم حفلات"), ("Florial", "Event planner ad")),
    ("wafi", 63, 0, "#7FD0BD", "#0A3A42", ("وفي", "تعريف بخدمات موارد بشرية"), ("Wafi", "HR services explainer")),
]

# Films that only appear on the projects page: id, seconds, vertical, (ar), (en)
EXTRA = [
    ("toptech", 74, 0, ("توب تيك", "فيلم عن الاستوديو"), ("Top Tech", "The studio's own film")),
    ("national", 32, 0, ("توب تيك، اليوم الوطني", "فيديو موسمي للاستوديو"), ("Top Tech, National Day", "Seasonal film for the studio")),
    ("alfares", 67, 0, ("الفارس", "عرض تطبيق شركة شحن"), ("Alfares", "App demo for a freight company")),
    ("freight", 59, 0, ("الفارس، شحن دولي", "تعريف بخدمات الشحن"), ("Alfares Freight", "International shipping explainer")),
    ("alazema", 53, 0, ("ALAZEMA", "إعلان خضروات وفواكه"), ("ALAZEMA", "Fruit and vegetable ad")),
    ("ludo", 95, 0, ("Ludothèque", "تعريف بمركز فرنسية للأطفال"), ("Ludothèque", "Explainer for a children's French centre")),
    ("emtiaz", 34, 1, ("الامتياز للصيانة", "إعلان بالطول لخدمات منزلية"), ("Al Emtiaz", "Vertical ad for home maintenance")),
    ("feet", 114, 0, ("العناية بالقدم", "فيلم توعوي لمرضى السكري"), ("Foot care", "Awareness film for people with diabetes")),
    ("shakshouk", 9, 0, ("شكشوك", "تحريك لوجو مطعم"), ("Shakshouk", "Restaurant logo animation")),
    ("seen", 6, 0, ("SEEN Quartz", "تحريك لوجو"), ("SEEN Quartz", "Logo animation")),
]

# Order and filter group on the projects page; "big" tiles take two rows
WALL = [("toptech", "ad", 1), ("modmen", "ad", 0), ("nowcap", "explain", 0), ("awja", "ad", 0), ("aqdar", "explain", 1), ("national", "season", 0), ("treadmill", "story", 0), ("orion", "ad", 0),
        ("shakshouk", "logo", 0), ("florial", "ad", 0), ("unilink", "explain", 0), ("emtiaz", "ad", 0), ("sobys", "season", 0), ("luna", "ad", 1), ("solopro", "explain", 0), ("alfares", "explain", 0),
        ("ludo", "explain", 1), ("wafi", "explain", 0), ("alazema", "ad", 0), ("seen", "logo", 0), ("freight", "explain", 0), ("feet", "story", 0)]
GROUPS = [("all", "الكل", "All"), ("explain", "فيديو تعريفي", "Explainers"), ("ad", "إعلانات", "Ads"), ("story", "قصص وتوعية", "Stories and awareness"), ("season", "مناسبات", "Seasonal"), ("logo", "تحريك لوجو", "Logo animation")]

SERVICES = [
    ("explain", ("فيديو تعريفي", "نشرح خدمتك من المشكلة للحل، في دقيقة تقريبًا."), ("Explainer video", "Your service told from problem to solution, in about a minute.")),
    ("app", ("عرض تطبيق أو منصة", "شاشات منتجك وهي شغّالة، بحركة توضّح كل خطوة."), ("App and SaaS demo", "Your product's own screens, moving, so every step is clear.")),
    ("ad", ("إعلان وعروض", "فيديو قصير للسوشيال، بالعرض أو بالطول."), ("Ads and offers", "Short films for social, landscape or vertical.")),
    ("logo", ("تحريك لوجو", "علامتك تدخل المشهد بحركة تخصّها هي."), ("Logo animation", "Your mark enters the scene with a move of its own.")),
    ("character", ("قصة بشخصيات", "نصمّم شخصية ونكتب لها موقفًا يشبه موقف عميلك."), ("Character stories", "We design a character and write them into your customer's situation.")),
    ("season", ("مناسبات ومواسم", "اليوم الوطني، يوم التأسيس، رمضان، بفكرة تناسب علامتك."), ("Seasonal campaigns", "National Day, Founding Day, Ramadan, with an idea that fits your brand.")),
]

CLIENTS = [("modmen-shawarma", "Modmen Shawarma"), ("wafi", "Wafi"), ("watan-care", "Watan Care"), ("casca", "CASCA"), ("kaser", "Kaser"), ("solopro", "SoloPro"), ("maternal-able", "Maternal Able"), ("alfares", "Alfares"), ("loqma", "Loqma"), ("mb", "MB"), ("elyak", "Elyak"), ("jwaher", "Jwaher Jewels")]

# The WhatsApp messages from the previous site, word for word
QUOTES = [  # language, avatar, who, where, message, time
    ("ar", "س", "عميل", "الرياض", "الشغل دايماً قبل الموعد والجودة ثابتة. أحسن قرار خدناه السنة دي 🔥", "14:03"),
    ("ar", "م", "مدير تسويق", "الدمام", "أول مرة نشتغل مع Agency بترد في نفس اليوم وتسلّم قبل الديدلاين ✨", "13:31"),
    ("ar", "ف", "صاحب مشروع", "جدة", "فريق فاهم السوق بجد، والموشن جرافيك بتاعهم مستوى تاني 🎬", "19:54"),
    ("ar", "ع", "عميل", "السعودية", "Perfecto 🤩 عاااااش", "09:15"),
    ("en", "S", "Startup founder", "Riyadh", "From strategy to media buying — one team, zero headaches. Numbers speak for themselves 🎯", "10:08"),
    ("en", "B", "Brand manager", "Jeddah", "Our reels finally stopped getting skipped. Engagement doubled in two months 📈", "16:27"),
    ("en", "A", "Client", "GCC", "The brand reveal video got more shares than anything we ever posted 🚀", "20:46"),
    ("en", "M", "Client", "Riyadh", "Thank you so much — it was a pleasure working with you guys. Thanks a lot for your efforts and your kind support 🙏🩵", "11:42"),
]

# Raise this whenever a clip in assets/preview or assets/sound is cut again: browsers keep the old one for a month
MEDIA = 2

# First frame of the reel, already tinted, written into the page so the logo opens with a picture inside it
LENS = "data:image/webp;base64," + base64.b64encode((ROOT / "public/assets/img/lens.webp").read_bytes()).decode()

# Loudness of the voice-over in the Top Tech film, 0:29 to 0:34
WAVE = [0.21, 0.3, 0.27, 0.27, 0.27, 0.73, 0.89, 0.92, 0.85, 0.65, 0.57, 0.33, 0.76, 0.77, 0.56, 0.48, 0.79, 0.71, 0.32, 0.24, 0.28, 0.24, 0.25, 0.3, 0.39, 0.63, 0.79, 0.57, 0.37, 1.0, 0.61, 0.49, 0.7, 0.6, 0.67, 0.62, 0.31, 0.61, 0.75, 0.49, 0.78, 0.45, 0.4, 0.33, 0.56, 0.76, 0.83, 0.7, 0.76, 0.71, 0.36, 0.29, 0.28, 0.68, 0.51, 0.7, 0.75, 0.75, 0.69, 0.72, 0.77, 0.66, 0.57, 0.64, 0.56, 0.55, 0.58, 0.59, 0.7, 0.73, 0.64, 0.74, 0.72, 0.62, 0.39, 0.71, 0.59, 0.82, 0.91, 0.82, 0.72, 0.61, 0.61, 0.81, 0.8, 0.5, 0.61, 0.51, 0.28, 0.15]


def line(a, b="", stretch=True):
    """One headline line. In Arabic the kashida goes between a and b."""
    if stretch:
        return f'<span class="ln" data-a="{a}" data-b="{b}">{a}{b}</span>'
    return f'<span class="ln">{a}</span>'


def opts(name, items):
    return f'<select name="{name}" aria-label="{items[0]}">' + "".join(f"<option>{o}</option>" for o in items[1]) + "</select>"


def field(name, label):
    return f'<input name="{name}" aria-label="{label}" placeholder="{label}" autocomplete="{"name" if name == "name" else "organization"}">'


L = {
    "ar": dict(
        lang="ar", dir="rtl", home="/", projects_path="/projects", contact_path="/contact", other_lang="en", other_name="English", other_short="EN",
        title="توب تيك | استوديو موشن جرافيك في الرياض والقاهرة",
        description="توب تيك استوديو موشن جرافيك في الرياض والقاهرة. نكتب ونرسم ونحرّك فيديوهات تعريفية وإعلانات وقصصًا بالشخصيات لعلامات في السعودية والخليج ومصر.",
        brand="توب تيك", skip="تخطَّ إلى المحتوى", nav_label="أقسام الصفحة",
        nav_work="المشاريع", nav_services="ماذا نحرّك", nav_process="طريقة العمل", nav_who="من نحن", nav_art="الرسومات", cta="ابدأ مشروعك", all_projects="كل المشاريع", our_work="أعمالنا",
        h1_plain="غيّر طريقة عرض منتجك أو خدمتك",
        h1_lines=line("غيّر طـ", "ـريقة") + line("عـ", "ـرض") + line("منتجك أو خدمتـ", "ـك"),
        hero_sub="استوديو موشن جرافيك من الرياض والقاهرة.",
        sound_on="شغّل الصوت", sound_off="اكتم الصوت", showreel="شوريل توب تيك", watch_reel="شغّل الشوريل بالصوت", reel_caption="لقطات من شغلنا",
        who_a="من نحـ", who_b="ـن؟", who_h="من نحن؟",
        who_html=("توب تيك فريق عمل أونلاين متخصص في إنتاج فيديوهات الموشن جرافيك، من كونها مجرد ", "فكرة", " حتى نحوّلها إلى ", "فيديو", "."),
        who_goal="هدفنا مساعدة أصحاب الشركات على تحسين طريقة عرض خدماتهم أو منتجاتهم، لكي يظهروا لعملائهم بشكل أفضل.",
        about_html='سلّمنا أكثر من <mark>200 فيديو</mark> لأكثر من <mark>80 علامة</mark> في السعودية والخليج ومصر، ونرد على أي طلب خلال <mark>24 ساعة.</mark>',
        process_h="طريقة العمل؟",
        steps=[("الإسكريـ", "ـبت", "السيناريو", "أول شيء نجلس معك ونفهم منتجك أو خدمتك جيدًا، وماذا تريد تحقيقه باستخدام الفيديو، ثم نبدأ في كتابة الإسكريبت أو السيناريو."),
               ("الفويـ", "ـس", "التسجيل الصوتي", "بعد أخذ الموافقة على الإسكريبت نبدأ في تسجيله وتحويله إلى صوت حقيقي، ويتم التسجيل باستخدام أحدث الأجهزة."),
               ("الاستوري بـ", "ـورد", "الرسومات", "بعد أخذ الموافقة على الفويس نبدأ في تحويل الإسكريبت من كتابة إلى رسومات توضيحية، وتحويل هذه المشاهد إلى رسومات احترافية."),
               ("التحريـ", "ـك", "الفيديو النهائي", "بعد أخذ الموافقة على الاستوري بورد يتم تحويل هذه الرسومات من مجرد رسومات ثابتة إلى رسومات متحركة، لكي تكون جذابة للمستخدمين.")],
        work_h="من أعمالنا", play_full="شغّل الفيديو كامل",
        services_h="اضغط أي زر، وشاهد ما نحرّكه لك.",
        script_scene="المكتب، وبجانبه نبات", script_line="يمسك التابلت ويشرح، ثم يظهر بجانبه التقرير: 100% وثلاث نجوم.", script_note="من فيلم توب تيك",
        own_h="كل لقطة بدأت بالقلم", own_p="من الاستوري بورد المرسوم باليد إلى اللقطة النهائية، في فيلم توب تيك.",
        own_sa="شغّل النسخة السعودية", own_eg="النسخة المصرية", own_link="المشروع كامل على Behance",
        alt_strip="ستة مشاهد من فيلم توب تيك، كل مشهد مرسوم بالقلم ثم ملوّن ومتحرك", make_moho="تحريك الشخصية في Moho", make_ae="تجميع المشاهد في After Effects",
        credits=[("إخراج ورسم وتحريك", "محمد مصطفى منصور"), ("تعليق صوتي", "أحمد الكيلاني"), ("إنتاج", "توب تيك")],
        art_h="شخصيات من رسمنا", art_p="اسحبها وارمها مثلما تحب.",
        clients_h="علامات وثقت فينا", quotes_h="مباشرةً من محادثات عملائنا",
        contact_h="احكِ لنا عن الفيديو",
        brief="مرحبًا توب تيك، أنا {name} من {brand}. أحتاج {type} مدته {len}، ونشاطي في {market}.",
        f_name="اسمك", f_brand="اسم شركتك",
        o_type=("نوع الفيديو", ["فيديو تعريفي", "عرض تطبيق أو منصة", "إعلان", "تحريك لوجو", "قصة بشخصيات", "فيديو لمناسبة"]),
        o_len=("مدة الفيديو", ["30 ثانية", "أقل من 15 ثانية", "دقيقة", "أكثر من دقيقة", "لم أحدد بعد"]),
        o_market=("السوق", ["السعودية", "الخليج", "مصر"]),
        send="أكمل تفاصيل مشروعك", send_wa="أو أرسلها الآن على واتساب", send_note="نرد خلال 24 ساعة، من الأحد إلى الخميس.",
        foot_offices="الرياض، السعودية<br>القاهرة، مصر", to_top="العودة إلى الأعلى", close="إغلاق",
        alt_jump="شخصية توب تيك تقفز وتمد يدها بورقة الملك", alt_sit="شخصية توب تيك جالسة على كرسي خشبي", alt_face="وجه شخصية توب تيك", alt_plant="نبات من فيلم توب تيك", alt_laptop="شخصية تعمل على لابتوب", alt_folder="شخصية تمسك ملفًا أحمر", alt_phone="يد تمسك هاتفًا عليه حساب توب تيك", alt_talk="شخصية فيلم توب تيك تتكلم وتحرك يديها", alt_tablet="شخصية فيلم توب تيك تشرح وفي يدها تابلت",
        pj_title="مشاريعنا | توب تيك", pj_description="أفلام موشن جرافيك من توب تيك: فيديوهات تعريفية وإعلانات وقصص وتحريك لوجو لعلامات في السعودية والخليج ومصر.",
        pj_h="مشاريعنا", pj_h_line=line("مشـ", "ـاريعنا"), pj_filter="نوع الفيديو", pj_end="المشروع القادم مشروعك؟",
        ct_title="ابدأ مشروعك | توب تيك", ct_description="احكِ لنا عن الفيديو الذي تحتاجه، ونرد عليك خلال 24 ساعة.",
        ct_h="ابدأ مشروعك", ct_h_line=line("ابدأ مشـ", "ـروعك"), ct_sub="احكِ لنا عن الفيديو الذي تحتاجه، ونرد عليك خلال 24 ساعة بالخطوة التالية.",
        ct_type="ماذا نحرّك لك؟", ct_len="مدة الفيديو", ct_market="أين يقع مشروعك؟", ct_budget="الميزانية التقريبية", ct_name="الاسم", ct_brand="اسم العلامة أو الشركة", optional="(اختياري)", ct_phone="رقم الواتساب",
        ct_msg="نبذة عن المشروع", ct_msg_ph="ما الهدف من الفيديو؟ ومتى تريد البدء؟", err_name="اكتب اسمك.", err_phone="اكتب رقم واتساب صحيح مع رمز الدولة.", err_msg="اكتب نبذة قصيرة عن مشروعك.",
        ct_send="أرسل المشروع", ct_wa="أو أرسله على واتساب", ct_fail="لم يصل الطلب. حاول مرة أخرى، أو أرسله على واتساب.", ct_done="وصلنا مشروعك!", ct_done_p="سيتواصل معك فريقنا على واتساب خلال 24 ساعة.",
        ct_direct="تواصل مباشر", ct_wa_sa="واتساب السعودية", ct_wa_eg="واتساب مصر", ct_mail="البريد الإلكتروني", ct_hours="الأحد إلى الخميس، 9 صباحًا إلى 6 مساءً",
        lens=["أقل من 15 ثانية", "30 ثانية", "دقيقة", "أكثر من دقيقة", "لم أحدد بعد"], markets=["السعودية والخليج", "مصر"],
        budgets=["مثال: 10,000 ريال", "مثال: 40,000 جنيه"],
        say=dict(hi="مرحبًا توب تيك، أريد بدء مشروع.", name="الاسم", brand="العلامة", phone="واتساب", type="نوع الفيديو", len="المدة", market="السوق", budget="الميزانية", message="نبذة", none="غير محدد", busy="جارٍ الإرسال…"),
        font_async=' media="print" onload="this.media=\'all\'"',
        font_preload='<link rel="preload" as="font" type="font/ttf" href="/assets/fonts/Elgharib-Bold.ttf" crossorigin>',
    ),
    "en": dict(
        lang="en", dir="ltr", home="/en", projects_path="/en/projects", contact_path="/en/contact", other_lang="ar", other_name="العربية", other_short="ع",
        title="Top Tech | Motion graphics studio in Riyadh and Cairo",
        description="Top Tech is a motion graphics studio in Riyadh and Cairo. We write, draw and animate explainers, ads and character stories for brands in Saudi Arabia, the GCC and Egypt.",
        brand="Top Tech", skip="Skip to content", nav_label="Page sections",
        nav_work="Projects", nav_services="What we animate", nav_process="How we work", nav_who="Who we are", nav_art="Illustration", cta="Start your project", all_projects="All projects", our_work="Our work",
        h1_plain="Change the way you present your product",
        h1_lines=line("Change the way", stretch=False) + line("you present", stretch=False) + line("your product", stretch=False),
        hero_sub="A motion graphics studio in Riyadh and Cairo.",
        sound_on="Sound on", sound_off="Mute", showreel="Top Tech showreel", watch_reel="Play the reel with sound", reel_caption="Shots from our films",
        who_a="Who we are", who_b="", who_h="Who we are",
        who_html=("Top Tech is an online team that specialises in motion graphics videos, from a bare ", "idea", " until it becomes a ", "film", "."),
        who_goal="Our goal is to help business owners present their services and products better, so their customers see them at their best.",
        about_html='We have delivered more than <mark>200 videos</mark> for over <mark>80 brands</mark> across Saudi Arabia, the GCC and Egypt, and we answer every brief within <mark>24 hours.</mark>',
        process_h="How we work",
        steps=[("Script", "", "The written scenario", "First we sit with you to understand your product or service and what you want the video to achieve. Then we write the script."),
               ("Voice-over", "", "The recording", "Once you approve the script, we record it with a real voice, using up-to-date equipment."),
               ("Storyboard", "", "The drawings", "Once you approve the voice, we turn the script from words into sketches, and the sketches into finished illustrations."),
               ("Animation", "", "The final film", "Once you approve the storyboard, we take the drawings from still to moving, so they hold your audience.")],
        work_h="Selected work", play_full="Play the full film",
        services_h="Press a key to see what we animate.",
        script_scene="The office, a plant beside him", script_line="He holds the tablet and explains. The report pops up beside him: 100% and three stars.", script_note="From the Top Tech film",
        own_h="Every shot started in pencil", own_p="From the hand-drawn storyboard to the finished frame, in the Top Tech film.",
        own_sa="Play the Saudi version", own_eg="Egyptian version", own_link="Full project on Behance",
        alt_strip="Six scenes from the Top Tech film, each one a pencil drawing that turns into finished animation", make_moho="Character animation in Moho", make_ae="Scenes put together in After Effects",
        credits=[("Direction, illustration, animation", "Mohamed Mostafa Mansour"), ("Voice-over", "Ahmed El Kelany"), ("Production", "Top Tech")],
        art_h="Characters we drew", art_p="Drag them, throw them around.",
        clients_h="Brands that trust us", quotes_h="Straight from our clients' chats",
        contact_h="Tell us about your video",
        brief="Hi Top Tech, I'm {name} from {brand}. I need {type}, {len} long, for my business in {market}.",
        f_name="your name", f_brand="your company",
        o_type=("Video type", ["an explainer video", "an app or SaaS demo", "an ad", "a logo animation", "a character story", "a seasonal video"]),
        o_len=("Video length", ["30 seconds", "under 15 seconds", "one minute", "over a minute", "I'm not sure how"]),
        o_market=("Market", ["Saudi Arabia", "the GCC", "Egypt"]),
        send="Continue with the details", send_wa="or send it on WhatsApp now", send_note="We reply within 24 hours, Sunday to Thursday.",
        foot_offices="Riyadh, Saudi Arabia<br>Cairo, Egypt", to_top="Back to top", close="Close",
        alt_jump="The Top Tech character leaping and holding out a king of hearts", alt_sit="The Top Tech character sitting on a wooden stool", alt_face="Face of the Top Tech character", alt_plant="A plant from the Top Tech film", alt_laptop="A character working on a laptop", alt_folder="A character holding a red folder", alt_phone="A hand holding a phone with the Top Tech account", alt_talk="The Top Tech film character talking with his hands", alt_tablet="The Top Tech film character presenting with a tablet",
        pj_title="Projects | Top Tech", pj_description="Motion graphics films by Top Tech: explainers, ads, stories and logo animation for brands in Saudi Arabia, the GCC and Egypt.",
        pj_h="Projects", pj_h_line=line("Projects", stretch=False), pj_filter="Type of film", pj_end="Is the next one yours?",
        ct_title="Start your project | Top Tech", ct_description="Tell us about the video you need and we'll reply within 24 hours.",
        ct_h="Start your project", ct_h_line=line("Start your project", stretch=False), ct_sub="Tell us about the video you need. We'll reply within 24 hours with the next step.",
        ct_type="What should we animate?", ct_len="Video length", ct_market="Where is your business?", ct_budget="Rough budget", ct_name="Name", ct_brand="Brand or company", optional="(optional)", ct_phone="WhatsApp number",
        ct_msg="About the project", ct_msg_ph="What is the video for, and when do you want to start?", err_name="Enter your name.", err_phone="Enter a valid WhatsApp number with the country code.", err_msg="Write a line or two about your project.",
        ct_send="Send your project", ct_wa="or send it on WhatsApp", ct_fail="Your project didn't go through. Try again, or send it on WhatsApp.", ct_done="We've got your project!", ct_done_p="Our team will message you on WhatsApp within 24 hours.",
        ct_direct="Contact us directly", ct_wa_sa="WhatsApp, Saudi Arabia", ct_wa_eg="WhatsApp, Egypt", ct_mail="Email", ct_hours="Sunday to Thursday, 9am to 6pm",
        lens=["Under 15 seconds", "30 seconds", "One minute", "Over a minute", "Not sure yet"], markets=["Saudi Arabia and GCC", "Egypt"],
        budgets=["For example: 10,000 SAR", "For example: 40,000 EGP"],
        say=dict(hi="Hi Top Tech, I'd like to start a project.", name="Name", brand="Brand", phone="WhatsApp", type="Video type", len="Length", market="Market", budget="Budget", message="About", none="Not specified", busy="Sending…"),
        font_preload="", font_async="",
    ),
}


def chips(name, items, kind="radio", checked=None):
    return "".join(f'<label class="chip"><input type="{kind}" name="{name}" value="{i}"{" checked" if i == checked else ""}><span>{t}</span></label>' for i, t in enumerate(items))


def tiles(lang, films):
    out = []
    for fid, group, big in WALL:
        f = films[fid]
        cls = "tile" + (" big" if big else "") + (" tall" if f["v"] else "")
        mins = f"{f['dur'] // 60}:{f['dur'] % 60:02d}"
        src = "toptech-saudi" if fid == "toptech" else fid
        out.append(f'<li class="{cls}" data-g="{group}"><button type="button" data-film="{src}" data-title="{f["title"]}"><span class="tile-v"><img src="/assets/poster/{fid}.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="/assets/preview/{fid}.mp4" tabindex="-1"></video><i dir="ltr">{mins}</i></span><b>{f["title"]}</b><span>{f["kind"]}</span></button></li>')
    return "".join(out)


def build(lang):
    ar = lang == "ar"
    n = 0 if ar else 1
    c = dict(L[lang])
    c["v"] = str(int(time.time()))
    word = lambda a, b: f'<span class="kash" data-a="{a}" data-b="{b}">{a}{b}</span>'
    plain = lambda a, b: a.rstrip("ـ") + b.lstrip("ـ")
    c["who_word"] = word(c.pop("who_a"), c.pop("who_b"))
    w = c.pop("who_html")
    c["who_html"] = (f'{w[0]}<span class="nb">{w[1]}<span class="inl inl-pen"><img src="/assets/img/sk-team.webp" alt="" loading="lazy"></span></span>{w[2]}<span class="nb">{w[3]}'
                     f'<span class="inl"><video class="lazyv" muted loop playsinline preload="none" poster="/assets/poster/f-team.jpg" data-src="/assets/preview/f-team.mp4" tabindex="-1"></video></span>{w[4]}</span>')
    steps = c.pop("steps")
    c["steps_html"] = "".join(f'<li><h3 aria-label="{plain(a, b)}">{word(a, b)}</h3><p><b>{l}</b>{t}</p></li>' for a, b, l, t in steps)
    c["nums_html"] = "".join(f'<button type="button" aria-label="{i}. {plain(a, b)}"><svg aria-hidden="true"><use href="#play"/></svg><b>{i}</b></button>' for i, (a, b, *_) in enumerate(steps, 1))
    c["credits_html"] = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in c.pop("credits"))
    c["logos_html"] = "".join(f'<li><img src="/assets/clients/{s}.webp" alt="{t}" loading="lazy" width="200" height="200"></li>' for s, t in CLIENTS)
    c["quotes_html"] = "".join(
        f'<li class="chat" lang="{ql}" dir="{"rtl" if ql == "ar" else "ltr"}"><p class="chat-who"><i aria-hidden="true">{av}</i><span><b>{who}</b> · {"واتساب" if ql == "ar" else "WhatsApp"} · {where}</span></p><blockquote>{html.escape(q)}</blockquote><p class="chat-t" dir="ltr">{at}<svg viewBox="0 0 18 11" aria-hidden="true"><path d="m1 6 3.4 3.6L12 1.4M8.2 9l.8.6 7.6-8.2"/></svg></p></li>'
        for ql, av, who, where, q, at in sorted(QUOTES, key=lambda x: x[0] != lang))
    brief = c.pop("brief")
    c["brief_html"] = '<p class="brief-text">' + brief.format(
        name=field("name", c.pop("f_name")), brand=field("brand", c.pop("f_brand")),
        type=opts("type", c.pop("o_type")), len=opts("len", c.pop("o_len")), market=opts("market", c.pop("o_market"))) + "</p>"

    services = [dict(id=s[0], title=s[1 + n][0], text=s[1 + n][1]) for s in SERVICES]
    films = {p[0]: dict(dur=p[1], v=p[2], title=p[5 + n][0], kind=p[5 + n][1]) for p in PROJECTS}
    films |= {p[0]: dict(dur=p[1], v=p[2], title=p[3 + n][0], kind=p[3 + n][1]) for p in EXTRA}
    c["tiles_html"] = tiles(lang, films)
    c["filters_html"] = "".join(
        f'<button class="chip-b" type="button" data-g="{g}" aria-pressed="{"true" if g == "all" else "false"}">{(a, e)[n]} <small>{len(WALL) if g == "all" else sum(w[1] == g for w in WALL)}</small></button>' for g, a, e in GROUPS)
    c["picks_html"] = "".join(
        f'<label class="pick"><input type="checkbox" name="type" value="{i}"><span class="pick-v"><img src="/assets/poster/k-{s["id"]}.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="/assets/preview/k-{s["id"]}.mp4" tabindex="-1"></video></span><span>{s["title"]}</span></label>' for i, s in enumerate(services))
    lens, markets, budgets, say = c.pop("lens"), c.pop("markets"), c.pop("budgets"), c.pop("say")
    c["lens_html"], c["markets_html"] = chips("len", lens), chips("market", markets, checked=0)

    data = {
        "home": {"lang": lang, "brief": brief, "wave": WAVE, "contact": c["contact_path"], "services": services,
                 "projects": [dict(id=p[0], dur=p[1], v=p[2], bg=p[3], ink=p[4], title=p[5 + n][0], kind=p[5 + n][1]) for p in PROJECTS]},
        "projects": {"lang": lang},
        "contact": {"lang": lang, "ids": [s["id"] for s in services], "types": [s["title"] for s in services], "lens": lens, "markets": markets, "budgets": budgets, "say": say},
    }
    titles = {"home": (c["title"], c["description"]), "projects": (c["pj_title"], c["pj_description"]), "contact": (c["ct_title"], c["ct_description"])}
    themes = {"home": "#452C7B", "projects": "#E4DDF2", "contact": "#F9B527"}
    layout = (ROOT / "templates/layout.tpl").read_text("utf8")
    fill = lambda text, v: re.sub(r"\{\{(\w+)\}\}", lambda m: v[m.group(1)], text)
    for page in ("home", "projects", "contact"):
        tail = "" if page == "home" else "/" + page
        p = dict(c, page=page, lens_img=LENS, media_v=str(MEDIA), script="site.js" if page == "home" else "pages.js", theme=themes[page], ar_path=tail or "/", en_path="/en" + tail)
        p["title"], p["description"] = titles[page]
        p["path"], p["other_path"] = (p["ar_path"], p["en_path"]) if ar else (p["en_path"], p["ar_path"])
        p["data_json"] = json.dumps(data[page], ensure_ascii=False).replace("</", "<\\/")
        p["main"] = fill((ROOT / f"templates/{page}.tpl").read_text("utf8"), p)
        name = ("" if ar else "en/") + page + ".html" if page != "home" else ("index.html" if ar else "en.html")
        out = ROOT / "public" / name
        out.parent.mkdir(exist_ok=True)
        out.write_text(re.sub(r"(/assets/preview/[\w-]+\.mp4)", rf"\1?v={MEDIA}", fill(layout, p)), "utf8")
        print("built", name)


for lang in L:
    build(lang)
